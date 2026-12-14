export const meta = {
  name: 'disk-cleanup',
  description: 'Survey this VM for dangling processes and deletable artifacts; delete only items the user approved via args.apply',
  whenToUse: 'Disk filling up on a dev VM. Run with no args to survey; rerun with {apply:[ids], candidates:[...]} to delete approved items.',
  phases: [
    { title: 'Survey', detail: '3 read-only sweeps: caches/jobs, processes, docker+tmp+system' },
    { title: 'Verify', detail: 'one skeptic per candidate tries to prove it is NOT safe' },
    { title: 'Apply', detail: 'delete only approved ids, log every path removed' },
  ],
}

// Process name patterns that must never be killed. Add your own long-running
// services here (demo servers, bots, tunnels).
const PROTECTED = (args && Array.isArray(args.protected)) ? args.protected : []

// Hard rules every agent gets. Lessons learned the hard way: never widen scope,
// never rm a secrets/keys dir, never touch other users' data, never rm SQLite -wal files.
const RULES = `
Rules (non-negotiable):
- READ-ONLY unless this prompt says APPLY. No rm, kill, prune, docker rm in survey/verify.
- Never propose: .secrets/, *.key, *.pem, keystores, wallets, .env, SQLite -wal/-shm, git repos' .git, ~/.claude/projects, memory dirs, other users' homes, /var/lib/docker internals directly.
- Never propose disk resize. Never propose killing claude bg-spare / claude daemon / systemd / docker containers / caddy / tailscale / any process matching PROTECTED below.
- A candidate is "rebuildable" only if regenerable by a standard command (cargo build, pnpm i, terraform init, docker pull). Say the command.
- Skip anything a live process has open (check: sudo lsof +D <path>, /proc/*/cwd).
- Skip the job dir of the current session ($CLAUDE_JOB_DIR) and any job dir a live process cwd sits inside.
- Sizes from du -sh, not guesses. Ages from stat mtime.
- PROTECTED process patterns: ${PROTECTED.length ? PROTECTED.join(', ') : '(none set)'}`

const CANDIDATES = {
  type: 'object',
  properties: {
    candidates: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: ['path', 'process', 'command'] },
          target: { type: 'string', description: 'absolute path, pid, or exact shell command (e.g. pnpm store prune)' },
          size_gb: { type: 'number' },
          last_used: { type: 'string' },
          why_safe: { type: 'string' },
          rebuild: { type: 'string', description: 'command to regenerate, or "none"' },
          risk: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['kind', 'target', 'size_gb', 'why_safe', 'risk'],
      },
    },
    notes: { type: 'string' },
  },
  required: ['candidates'],
}

const VERDICT = {
  type: 'object',
  properties: {
    safe: { type: 'boolean' },
    evidence: { type: 'string', description: 'commands run + key output' },
    exclude_subpaths: { type: 'array', items: { type: 'string' } },
  },
  required: ['safe', 'evidence'],
}

const APPLY_RESULT = {
  type: 'object',
  properties: {
    done: { type: 'array', items: { type: 'object', properties: { id: { type: 'number' }, target: { type: 'string' }, ok: { type: 'boolean' }, detail: { type: 'string' } }, required: ['id', 'ok'] } },
    df_before: { type: 'string' },
    df_after: { type: 'string' },
    log_file: { type: 'string' },
  },
  required: ['done', 'df_before', 'df_after'],
}

// ---------- APPLY mode ----------
if (args && Array.isArray(args.apply) && Array.isArray(args.candidates)) {
  phase('Apply')
  const approved = args.apply.map(id => ({ id, ...args.candidates[id] })).filter(c => c.target)
  if (approved.length !== args.apply.length) log(`WARN: ${args.apply.length - approved.length} ids had no matching candidate, skipped`)
  const res = await agent(
    `APPLY mode. Delete/kill ONLY these user-approved items, nothing else:\n${JSON.stringify(approved, null, 2)}\n${RULES}
Steps: 1) record df -h /. 2) per item, re-check no live process has it open; if open, SKIP and report. 3) For paths: write the exact path list to $CLAUDE_JOB_DIR/tmp/cleanup-applied.txt BEFORE rm -rf --. Honor exclude_subpaths. For docker: save 'docker volume ls -qf dangling=true' to that log first. 4) record df -h / after. Report each item ok/skip with reason.`,
    { phase: 'Apply', schema: APPLY_RESULT, label: 'apply' },
  )
  return res
}

// ---------- SURVEY mode ----------
phase('Survey')
const SWEEPS = [
  { key: 'caches', prompt: `Sweep build caches and Claude job scratch dirs. Check: ~/.claude/jobs/*/tmp (Rust target dirs with CACHEDIR.TAG, node_modules, .terraform, .next), cargo target dirs under ~, ~/.local/share/pnpm (propose "pnpm store prune" as one command), ~/.cache/*, ~/.npm, ~/.gradle. Read each job's state.json status + timeline.jsonl mtime. Report items >= 0.3G.` },
  { key: 'procs', prompt: `Sweep for dangling processes and deleted-but-open files. ps by rss+etime, ss -ltnp listeners with cwd. Flag dev servers/test servers whose parent Claude session (CLAUDE_PID / CLAUDE_JOB_DIR in /proc/<pid>/environ) is gone or whose job dir is idle > 3 days. sudo lsof +L1 for deleted-open files > 50MB (report holder pids). kind=process, size_gb = RAM GB.` },
  { key: 'system', prompt: `Sweep system-level space: df -h /, du -xh --max-depth=1 / (sudo), docker system df (dangling volumes: list names; unused images; build cache), /tmp top-level entries older than 7 days owned by this user, journalctl --disk-usage, /var/lib/snapd/cache, apt cache, old kernels not running. Also report gap between df used and du total.` },
]
const sweeps = await parallel(SWEEPS.map(s => () =>
  agent(`${s.prompt}\n${RULES}`, { phase: 'Survey', schema: CANDIDATES, label: `survey:${s.key}` })))

const seen = new Set()
const all = sweeps.filter(Boolean).flatMap(r => r.candidates).filter(c => {
  const k = `${c.kind}:${c.target}`
  if (seen.has(k)) return false
  seen.add(k)
  return true
})
log(`${all.length} unique candidates from ${sweeps.filter(Boolean).length}/3 sweeps`)
if (!all.length) return { candidates: [], notes: sweeps.filter(Boolean).map(s => s.notes) }

// Skeptic only on medium/high risk + anything >= 1G; low-risk small items pass through, logged.
phase('Verify')
const needsCheck = c => c.risk !== 'low' || c.size_gb >= 1
const skipped = all.filter(c => !needsCheck(c)).length
if (skipped) log(`${skipped} low-risk items < 1G not adversarially verified`)

const verified = await parallel(all.map((c, i) => () => needsCheck(c)
  ? agent(`Try to prove this cleanup candidate is NOT safe to remove. Default safe=false if any doubt.\n${JSON.stringify(c)}\nCheck: open handles (sudo lsof +D / fuser), live process cwd/environ referencing it, recent mtime (< 24h), contains secrets/keys/db files/uncommitted git work, owned by another user.\n${RULES}`,
      { phase: 'Verify', schema: VERDICT, label: `verify:${i}` }).then(v => ({ ...c, verdict: v }))
  : Promise.resolve({ ...c, verdict: { safe: true, evidence: 'low-risk, not verified' } })))

const candidates = verified.filter(Boolean).sort((a, b) => b.size_gb - a.size_gb)
return {
  safe: candidates.filter(c => c.verdict?.safe).map((c, i) => ({ id: candidates.indexOf(c), ...c })),
  rejected: candidates.filter(c => !c.verdict?.safe).map(c => ({ target: c.target, why: c.verdict?.evidence })),
  candidates,
  how_to_apply: 'Rerun disk-cleanup with args {apply:[ids], candidates:<this.candidates>}',
}
