# Engineering workflow

**Owns:** planning, building, reviewing, and shipping code.
**Inputs:** an approved spec (or bounded request), `DESIGN.md` and chosen
variant if UI.
**Outputs:** `06-plan.md`, tested commits, review receipts, PR, deploy.
**Hands off to:** Compliance (if controls changed), Design phase 6 (visual QA),
Learn.
**Division heads:** `@head-of-engineering-software`,
`@head-of-engineering-infrastructure`, `@head-of-engineering-security`,
`@head-of-engineering-data-ai`

| Tier | Phases |
|---|---|
| spike | 3 (probe only, no TDD), 6 |
| bounded | 1, 3 (inline), 4, 5, 6 |
| architectural | 1, 2, 3, 4, 5, 6 |

## Retrieval for this workflow

- **Learnings:** `docs/solutions/**` and `learnings.jsonl` first. Check past
  bugs in this module before planning.
- **Code:** grep, LSP, or `@caveman:cavecrew-investigator` for broad sweeps (caveman output keeps main context small).
- **GitHub MCP / `gh`:** open issues, PR history, CI runs for the module.
- **Library docs:** fetch the current docs page; never code against a
  remembered API. For Claude/Anthropic SDK work, load `/claude-api`.
- **Chain data** (on-chain work): Dune MCP or the chain's RPC to confirm
  addresses, program IDs, and state. Cite the query or tx.

## Phase 1: Plan

Write `06-plan.md`. Format adapted from superpowers writing-plans:

- **Header:** Goal, Architecture, Stack, Spec path, **Global Constraints**
  (copied word for word from the spec), **Review Focus** (top failure modes,
  max 5, each owned by a test in a named task).
- **Tasks:** smallest unit with its own test cycle. Each lists Files
  (create / modify with line ranges / test), Interfaces (exact signatures in and
  out), and steps: write failing test, run and see FAIL, implement, run and see
  PASS, commit.
- Signatures, not bodies.
- **Assign an implementer per task:** `@typescript-pro`, `@rust-pro`,
  `@python-pro`, `@golang-pro`, `@engineering-solidity-smart-contract-engineer`,
  `@frontend-design-engineer`, etc. Name the skills each loads, e.g.
  `/solana-dev`, `/vercel-react-best-practices`, `/db-migration`.

## Phase 2: Plan review

- **Run:** `/autoplan` (CEO, design, eng, DX reviews), or `/plan-eng-review`
  alone for bounded work.
- **Same message, parallel:**
  - money, keys, on-chain: `@blockchain-security-auditor` + `@threat-modeling-expert`
  - auth, PII, audit evidence: `@security-auditor`
  - data layer: `@database-architect`
  - infra: `@cloud-architect` (load your own deployment skill, if you have one)
- **Gate:** plan approved, specialist criticals folded in, human picked
  execution mode (subagent-driven or inline).

## Phase 3: Build

Work in an isolated worktree, never on the default branch. Run baseline tests
first; if they fail before you touch anything, report and ask.

**Subagent-driven (default for architectural):**
- One fresh implementer per task, **sequential**. Implementers never spawn
  subagents.
- Brief: task text, Global Constraints, the spec section, BASE commit. Not the
  session history.
- After each task, **one reviewer returns two verdicts**: spec compliance and
  code quality. Missing either verdict means rejected. Reviewer:
  `@code-reviewer`, or `@blockchain-security-auditor` for contract code. Give it
  the diff from the recorded BASE, never `HEAD~1`.
- **Fix loop breaker:** max 5 rounds per task (superpowers default). Rounds 1-3 resume the same
  implementer; rounds 4-5 use a fresh implementer on the strongest model.
  Re-review covers only the fix. Minor findings go in the ledger.
- Ledger: `Task N: complete (commit, review receipt)`.

**Inline (bounded):** same TDD gate per task, one fresh reviewer over the whole
branch at the end.

**Evidence per task, chosen before coding:** existing failing test, new failing
test, characterization test, or a no-test exception logged as a Ruling. The new
test must fail for the expected reason before the fix.

- **Gate:** all tasks complete, full suite run fresh, output read.

## Phase 4: Review and QA

One message where possible:
1. `/review` (SQL safety, LLM trust boundaries, conditional side effects).
2. Risk-picked persona batch: `@code-reviewer` always; `@security-auditor` or
   `@blockchain-security-auditor` for money/keys/auth; `@performance-engineer`
   for hot paths; `@accessibility-expert` for UI.
3. `/cso` if security-sensitive.
4. `/qa` (fix mode) or `/qa-only` (report mode) for web UI.

Internal review receipts use `/caveman-review` format (one line: location,
problem, fix). Fix Critical now, Important before ship, log Minor. Push back on wrong findings
with reasons.

- **Gate:** a real receipt (tool output) for each review that ran.

## Phase 5: Ship

1. `/ship` (tests, diff review, version bump, PR). PR body goes through
   `/no-ai-slop`.
2. **Stop and ask** before merge or deploy.
3. `/land-and-deploy`, then `/canary`.
4. `/document-release`.

- **Gate:** deployed and canary clean, or PR open and handed to the human.

## Phase 6: Learn

Protocols section 11. Commit the learning in the same PR so it ships with the
fix. Weekly: `/retro`, feed its top finding back as a knowledge-track learning.
