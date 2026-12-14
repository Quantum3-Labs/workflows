# Brain workflow

**Owns:** every knowledge base the agents read from: Claude Code memory
(`MEMORY.md` index + topic files), `docs/solutions/` learnings, gstack
`learnings.jsonl`, gbrain, repo knowledge dirs (`kb/`, `docs/`), and workspace
KBs (Notion, Google Drive).
**Inputs:** "clean up memory", "index this KB", "why can't the agent find X",
a new source to ingest, or a scheduled health check.
**Outputs:** a health report, a lean index, fixed or removed entries, a
retrieval test result.
**Hands off to:** every other workflow. Their retrieval step (protocols.md
section 7) depends on this one.
**Agents:** `@zk-steward` (atomic notes, links), `@context-manager` (what loads
when), `@docs-architect` (repo knowledge dirs), `@vector-database-engineer`
(only if semantic search is actually needed), `@caveman:cavecrew-investigator`
(broad sweeps).

| Mode | Use when | Phases |
|---|---|---|
| audit | health check, "memory is a mess" | 1, 2, 7 |
| index | agent can't find things, index too big | 1, 2, 3, 4, 7 |
| ingest | add a new source (repo, Notion space, Drive folder) | 1, 5, 7 |
| prune | stale, wrong, or duplicate entries | 1, 6, 7 |

## Hard rules for this workflow

- **Back up before any rewrite.** Copy the file or directory to a dated backup
  in the job tmp dir, or rely on `/caveman-compress`'s `FILE.original.md`.
  Deleting a knowledge entry is destructive: list what goes and confirm first.
- **Compression never changes facts.** After any compress or rewrite, diff the
  numbers, dates, URLs, names, paths, and code spans against the backup. Any
  change to one of those is a bug. Restore and redo.
- **One fact per file** in memory dirs, with frontmatter (`name`,
  `description`, `metadata.type`). The index holds pointers only, never the
  fact itself.
- **Fix or delete wrong entries.** A memory proven wrong is deleted or
  corrected. Do not leave it in place with a caveat.
- **Index what exists.** Never add an index line for a file that is not there,
  and never leave a file unreachable from the index.

## Retrieval stack (cheapest first)

Pick the lowest layer that answers the question. Add a layer only when a
retrieval test (phase 7) fails at the current one.

| Layer | What | Cost | Use for |
|---|---|---|---|
| L0 index | `MEMORY.md`, always loaded by the harness | paid every session | pointers + one-line hooks only |
| L1 hubs | `hub_<topic>.md` files that list many topic files | read on demand | a topic with many entries |
| L2 topic files | one fact per file, frontmatter first | read on demand | the fact itself |
| grep over frontmatter | `name`, `description`, `tags`, `applies_when` in first 30 lines | near zero | known-term lookups |
| gbrain | semantic + code-graph search (`gbrain search`, `code-def`, `code-refs`; MCP `mcp__gbrain__search`, `query`, `get_page`) | embedding API calls at sync (Voyage or OpenAI) | "what did we decide about X" when words differ |
| workspace MCPs | Notion `notion-search`, Drive `search_files` | per call | docs that live outside the repo |

Grep-first search rule (from EveryInc/compound-engineering, learnings-researcher agent):
grep frontmatter, read only the first 30 lines of each hit, narrow the query if
more than 25 hits, widen it if fewer than 3, then fully read only the relevant
files.

## Phase 1: Inventory

For each KB in scope, record in the ledger:
- path or MCP location, file count, total bytes (`wc -c`), largest files
- **L0 health:** index line count and bytes. If the harness printed a
  truncation warning for the index this session, quote it; that is proof
  entries past the cut are invisible.
- orphans (files not reachable from the index or a hub)
- dangling pointers (index or `[[link]]` targets that do not exist)
- files missing frontmatter
- duplicate topics (same subject, different dates)
- gbrain state: installed? (`command -v gbrain`), MCP registered?, last sync
  (`/sync-gbrain` status line "Last sync", read from
  `~/.gstack/.gbrain-sync-state.json`)

Use `@caveman:cavecrew-investigator` for the sweep; keep only the table.

- **Gate:** inventory table complete with numbers from commands, not guesses.

## Phase 2: Diagnose

Rank problems by retrieval damage:
1. entries past the L0 truncation point (invisible every session)
2. dangling pointers and orphans
3. duplicates and contradictions (two files, two answers)
4. stale entries that name files, flags, prices, or dates (re-verify against
   the live source per the Truth Protocol)
5. oversized files and index lines

Cap "do now" at 5. Report with an agentic estimate.

## Phase 3: Restructure the index

1. **Shrink L0 to pointers.** One line per entry: `- [Title](file.md) — hook`,
   hook under 200 chars. Move detail into the topic file.
2. **Hub-ify dense topics.** When one project or domain has many entries, move
   their lines into `hub_<topic>.md` and leave one L0 line pointing to the hub.
   Follow any hub pattern the KB already uses.
3. **Order L0 by use:** active projects and feedback rules first, archives
   last. Truncation cuts the tail, so the tail holds what matters least.
4. **Fix links:** repair or remove dangling pointers; add orphans to the index
   or a hub, or delete them if they are obsolete (confirm first).
5. **Merge duplicates** into the newer file; keep the older file's still-true
   facts; delete the older file after confirmation.

- **Gate:** no truncation warning on the next load (or L0 size below the last
  observed cut point), zero dangling pointers, zero orphans.

## Phase 4: Compress machine-read files

Files only agents read (memory topic files, internal ledgers, agent
instruction files) can be compressed with `/caveman-compress`. It writes a
`FILE.original.md` backup.

- Do not compress: human-facing docs, policies, contracts, quotes, anything a
  person signs or an auditor reads. Those go through `/no-ai-slop` instead.
- After each file: run the fact diff from the hard rules. Record bytes before
  and after in the ledger.
- Run `/caveman-stats` at the end to report real session token numbers.

## Phase 5: Ingest a new source

1. Decide the layer: does it need semantic search, or is grep over frontmatter
   enough? Default to the file layers. Add gbrain only when a phase 7 test
   fails on grep.
2. **Repo code and gstack memory:** `/setup-gbrain` (if not installed), then
   `/sync-gbrain`. Semantic search needs an embedding key (`VOYAGE_API_KEY`
   preferred, else `OPENAI_API_KEY`), which the user supplies. Without one,
   pages import structurally, symbol queries still work, and `gbrain search`
   falls back to BM25.
   `/sync-gbrain` only writes its CLAUDE.md search guidance after a
   write-then-search round trip succeeds.
3. **Notion / Drive:** do not copy whole spaces into memory. Write one pointer
   file per durable source: what it is, the URL or file ID, what questions it
   answers, last-verified date.
4. **Learnings:** new `docs/solutions/` entries follow protocols.md section 11.
   Log them with `/learn` too.

- **Gate:** the new source answers a phase 7 test question.

## Phase 6: Prune

1. List candidates: stale (fact changed at the source), wrong (user corrected
   it), superseded (a newer entry covers it), expired (dated event long past
   with no ongoing use).
2. Re-verify each against its live source before touching it.
3. Show the list; confirm; then delete or correct. Update the index in the
   same step.
4. `/learn` prune for gstack learnings.

## Phase 7: Retrieval test

Write 5 questions the KB must answer (from recent real asks where possible).
For each, run the retrieval stack from the bottom and record: which layer
answered, which file, and how many files were read to get there. A question
that needs a full-directory read, or that returns a wrong or stale answer,
fails.

- **Gate:** 5 of 5 answered correctly from the cheapest layer that can. Record
  failures as the next run's diagnosis.

## Learn

Protocols section 11, category `patterns`. Record what caused the mess (e.g. a
workflow that appends long index lines) so the next run fixes the source.
