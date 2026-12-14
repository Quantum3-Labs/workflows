# superflow protocols

Every workflow follows these. If a workflow file and this file disagree, this
file wins.

## 1. Truth Protocol (never make anything up)

1. **Every factual claim carries a source.** Allowed sources, in order of
   trust:
   - a live read from a system of record (MCP call, `gh`, `aws`, test output)
   - a file in the repo or memory, cited as `path:line`
   - a web page fetched this session, cited as URL + access date
   - the user, quoted
2. **Unsourced claims:** write `UNVERIFIED: <claim>` and say what would
   verify it. Never fill a gap with a plausible guess.
3. **No invented numbers.** Prices, star counts, market sizes, dates, rates,
   headcounts, and benchmarks come from a source or are written as
   "unknown". Never multiply a guessed rate by a guessed quantity.
4. **Subagent reports can be wrong.** Treat every subagent report as a claim, not a
   fact. Before a number or a name from an agent reaches the user or a
   document, spot-check it against the source (at minimum: every number that
   drives a decision).
5. **Re-read live sources.** Memory and docs reflect when they were written. If a
   memory names a file, flag, price, or date that a decision depends on,
   re-read the live source first.
6. **Say "I don't know"** when no source answers the question.

## 2. Writing gate

Any prose a human will read (spec, memo, email, deck copy, policy text, PR
body, investor update, grant answer) passes through `/no-ai-slop` before it
ships:

1. Draft.
2. Run `/no-ai-slop` in edit mode on the draft. It must preserve meaning and
   never add claims.
3. Run its `eval.md` checks. Fix and re-run until clean.
4. If the user's repo has its own style guide (for example
   `WRITING_STYLE.md`), apply it too. Where they conflict, the stricter rule
   wins.

Code, commit messages, and structured data (YAML, JSON, tables of facts) are
exempt, but PR descriptions are not.

## 3. Agentic estimates (never human estimates)

Never estimate in human-hours, days, or weeks for work an agent does. Estimate
in agent units:

```
Agentic estimate:
  phases: <n>
  agent spawns: ~<n> (<n> parallel batches)
  gates needing human approval: <n>
  human blockers (calendar-bound, not compressible): <list>
```

- Human blockers are things only a person or an outside party can do:
  interviews, signatures, approvals, auditor windows, KYC, bank or legal
  turnaround. List them. Give a duration only if a source states it (e.g. a
  vendor's quoted lead time), cited.
- If agent output (yours or a subagent's) contains a human-paced estimate
  ("3 days for an engineer"), convert it before it reaches the user.

## 4. Tiers

| Tier | When | Rigor |
|---|---|---|
| spike | answer one question with a throwaway probe | no spec, no TDD, still cite sources |
| bounded | clear scope inside an existing product or doc | chat approval, no spec file |
| architectural | new product, market, system, or anything touching money, keys, auth, PII, or audit evidence | every phase, written spec, all gates |

When in doubt, pick the heavier tier. Tiers only get heavier mid-run.

## 5. rteam spawn template

Every rteam spawn prompt uses this shape. The contract lines are verbatim and
mandatory.

```
Contract: (1) be honest/objective, never sugarcoat; (2) no guessing —
web-verify before answering; (3) always keep memories.

Load these skills first (Skill tool): /<skill-a>, /<skill-b>
Sources to read before answering: <files, MCP tools, URLs>
Task: <one bounded job>
Lens: <the angle only you cover>            # for parallel ideation
Output: <format, word cap>, caveman-terse (section 12). Cite a source for
every factual claim; mark anything unsourced as UNVERIFIED. No human-hour
estimates.
Do not write outside: <path>
```

Rules:
- Independent jobs go in **one message, parallel spawns**.
- Ideation agents get the same brief and **never see each other's output**.
- Implementation agents run **one at a time** (they collide on files).
- Use a division head (`@head-of-<division>`) when you do not know which
  specialist fits; spawn the specialist directly when you do.
- If an agent type is not installed, say so and fall back to
  the general-purpose agent with the same brief. Do not pretend the specialist ran.

## 6. MCP availability check

MCPs differ per machine and per session. Before a workflow relies on one:

1. Check it is loaded (ToolSearch for the tool name, e.g.
   `select:mcp__claude_ai_Mobbin__search_flows`).
2. If it is missing or needs auth, tell the user in one line
   ("Mobbin MCP not connected; skipping references, results will be weaker")
   and log a Ruling. Never simulate its output.
3. Writes through an MCP (Drata updates, Figma writes, GitHub comments, Drive
   uploads, email) are outward-facing. Confirm with the user first unless they
   already authorized that exact action.

## 7. Retrieval order (RAG)

Before generating, retrieve. Cheapest and most trusted first:

1. **Run learnings:** grep frontmatter in `docs/solutions/**/*.md` (title, tags,
   module, problem_type, applies_when), then read only the hits.
2. **gstack learnings:** `~/.gstack/projects/$SLUG/learnings.jsonl`.
3. **User memory:** the loaded memory index, then the specific memory files it
   points to. Check the mistakes log (if the user keeps one) for past errors
   in this area.
4. **Repo docs and code:** grep, or spawn
   `@caveman:cavecrew-investigator` for broad sweeps; keep only conclusions.
5. **Workspace MCPs:** Notion (`notion-search`, `notion-fetch`,
   `notion-query-meeting-notes`), Google Drive (`search_files`,
   `read_file_content`), GitHub (`search_code`, `issue_read`,
   `pull_request_read`).
6. **Domain MCPs:** named per workflow (Figma, Mobbin, Drata, Dune).
7. **Web:** WebSearch/WebFetch or `/web-search-plus`, cite URL + date.

Put a 3-5 line "What we already know (sources)" block at the top of the
ledger before any generation.

## 8. Ledger and handoff

`docs/superflow/<slug>/LEDGER.md`, first line fixed so resume finds it:

```markdown
# superflow ledger: <slug>
workflows: product -> design -> engineering
tier: architectural
current: design, phase 2 of 6
## What we already know (sources)
- ...
## Gates
- [x] product 1 Frame: 2026-09-30, riskiest assumption agreed (01-frame.md)
- [ ] design 2 References
## Rulings
- Ruling: <what> | why: <why> | cost if wrong: <cost>
## Handoffs
### product -> design
artifacts: 04-spec.md, 03-validation.md
decisions locked: <list>
open questions: <list>
constraints for next workflow: <list, copied verbatim from spec>
```

A Ruling is how you skip or change anything. Skips need a Ruling.

## 9. Iron laws (all workflows)

1. No phase starts until the previous gate passed and the ledger says so.
2. No production code without a failing test first (engineering).
3. No completion claim without fresh evidence: run the command, read the
   output and exit code, then claim.
4. AI never plays the customer, the auditor, or the investor. Real people
   validate.
5. One question per message to the human, multiple choice when possible,
   recommended option first.
6. Stop and ask only for: destructive actions, security-sensitive actions,
   outward-facing side effects (push, merge, deploy, send, publish, MCP
   writes), or a plan so broken every path is a guess. Otherwise decide, log a
   Ruling, continue.
7. Two failed fixes means stop patching. Name the wrong assumption, then
   `/investigate`.

## 10. House defaults

These thresholds are superflow defaults, not benchmarks. Change them per run
with a Ruling.

| Default | Value | Origin |
|---|---|---|
| design references per flow | 5-10 screens | house default |
| validation interviews | 5+ | house default |
| red-team rounds | max 3 | house default |
| fix rounds per build task | max 5 | obra/superpowers subagent-driven-development |
| Review Focus items in a plan | max 5 | obra/superpowers writing-plans |
| "do now" list length | max 5 | house default |
| memory index hook length | under 200 chars | Claude Code memory truncation warning seen 2026-09-30 |
| frontmatter grep: narrow / widen | >25 hits / <3 hits | EveryInc/compound-engineering learnings-researcher |
| brain retrieval test questions | 5 | house default |
| research hypotheses | 3+ incl. null/contrarian | house default, after Heuer ACH |
| research lenses per run | 4-6 | house default |
| load-bearing claim evidence bar | 2 independent sources or 1 primary | house default |

## 11. Learn (final phase of every run)

Adapted from compound-engineering `ce-compound`. Capture one learning per
solved problem, and only if it passes the counterfactual test: *if this doc
disappeared, would someone repeat the mistake or redo real investigation?* If
not, write nothing and log that.

Write to `docs/solutions/<category>/<slug>.md`. Reuse existing category dirs.
Defaults: `build-errors`, `test-failures`, `runtime-errors`, `security`,
`design`, `product`, `compliance`, `finance`, `strategy`, `patterns`.

```yaml
---
title: <one line>
date: YYYY-MM-DD
category: <dir>
module: <area>
problem_type: bug | knowledge
component: <file, service, flow, doc, or vendor>
severity: low | medium | high | critical
tags: [..]
sources: [<path:line or URL>]
symptoms: [..]          # bug track, 1-5
root_cause: <one line>  # bug track
applies_when: <one line># knowledge track
---
```

Body, bug track: Problem / Symptoms / What Didn't Work / Solution / Why This
Works / Prevention. Knowledge track: Context / Guidance / Why This Matters /
When to Apply / Examples.

Update a stale doc instead of adding a near-duplicate. Also log it with
`/learn`. Always record killed ideas and rejected vendors so the next run does
not re-propose them. If the user corrected you during the run,
also append it to the user's mistakes log, if they keep one.

## 12. Caveman (token budget)

Use the caveman skills for text only agents read. Use `/no-ai-slop` for text
people read. Never both on the same text.

| Text | Rule | Tool |
|---|---|---|
| spawn prompts, subagent replies, ledger notes, internal handoffs | caveman full: drop articles, filler, hedging; keep technical terms, numbers, paths, and code exact | `/caveman` |
| locate code, map a directory, "where is X used" | delegate instead of reading inline | `@caveman:cavecrew-investigator` |
| 1-2 file mechanical edit | delegate | `@caveman:cavecrew-builder` |
| diff review receipt (internal) | one line per finding: location, problem, fix | `@caveman:cavecrew-reviewer` or `/caveman-review` |
| commit messages | Conventional Commits, short subject, body only for the why | `/caveman-commit` |
| memory and agent-instruction files | compress, keep backup, diff facts after (brain workflow phase 4) | `/caveman-compress` |
| end of a long run | report real token numbers from the session log | `/caveman-stats` |

Always write normal prose for: anything a person reads as a deliverable,
security warnings, confirmations before destructive or outward actions, and
steps where dropping words makes the order ambiguous.
