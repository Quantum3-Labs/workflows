# Product workflow

**Owns:** what to build, for whom, and why now.
**Inputs:** an idea, a problem, customer feedback, or a feature request.
**Outputs:** `01-frame.md`, `02-options.md`, `03-validation.md`, `04-spec.md`.
**Hands off to:** Design (UI work), Engineering (no UI), Finance (pricing),
Founder (strategic bet).
**Division head:** `@head-of-product-project-support`

| Tier | Phases |
|---|---|
| spike | 1, 5 |
| bounded | 4, 5 |
| architectural | 1, 2, 3, 4, 5 |

## Retrieval for this workflow

Run the retrieval order in `protocols.md`, plus:
- **Notion:** `notion-search` / `notion-query-meeting-notes` for past customer
  calls and product decisions.
- **Google Drive:** `search_files` for prior research, decks, PRDs.
- **GitHub:** `search_issues` for user-reported problems in the product repo.
- **Dune** (on-chain products): `searchTables`, `createAndExecuteQuery` for real
  usage of the competitor or category. Cite the query ID.
- **Mobbin:** `search_flows` to see how shipped apps solve the same job.
- **Killed ideas:** grep `docs/solutions/product/` so you do not re-propose them.

## Phase 1: Frame

- **Run:** `/office-hours` (startup mode for a product bet, builder mode for a
  side project or hackathon).
- **Artifact:** `01-frame.md`: problem, who has it, what they use today (with
  sources), the single riskiest assumption in one sentence.
- **Gate:** the human agreed with the riskiest assumption.

## Phase 2: Diverge, then converge

**Diverge.** One message, parallel spawns, same brief (the frame file), no
shared output. Each returns 3 options with reasoning written out, sources cited.

| Lens | Agent | Load skills |
|---|---|---|
| user job | `@design-ux-researcher` | `/jobs-to-be-done` |
| market and trend | `@product-trend-researcher` | `/competitive-landscape` (crypto only) |
| business model | `@startup-analyst` | `/blue-ocean-strategy` |
| domain builder | `@blockchain-developer` or `@ai-engineer` or `@payment-integration` | `/defillama-research` (crypto) |
| why it fails | `@testing-reality-checker` | none |

**Converge.** Merge into `02-options.md`: dedupe, keep distant options, drop
anything whose key fact is UNVERIFIED and unverifiable. Red-team the top 2-3,
max 3 rounds: `@testing-reality-checker` attacks, the domain agent defends, you
judge on evidence. Then `/plan-ceo-review` on the survivor.

- **Gate:** one chosen direction, one runner-up, written kill criteria, human
  picked.

## Phase 3: Validate

- **Run:** `/mom-test`. Spawn `@design-ux-researcher` (load `/mom-test`,
  `/continuous-discovery`) to write the interview script: past behavior only, no
  pitching, no "would you use".
- **Human blocker:** 5+ real conversations (house default). Tell the user this
  step is theirs. No synthetic users (protocols.md iron law 4).
- **After:** `@product-feedback-synthesizer` (load `/design:research-synthesis`)
  codes the transcripts. Every theme cites the transcript line.
- **Artifact:** `03-validation.md`: verdict proceed / pivot / kill against the
  kill criteria.
- **Gate:** verdict is proceed and rests on real interviews. If the human skips,
  log a Ruling and stamp every later artifact UNVALIDATED.

## Phase 4: Spec

Adapted from superpowers brainstorming.

1. Explore the repo and existing docs first.
2. Ask questions one per message. Purpose first, then features.
3. Offer 2-3 approaches, recommended first, YAGNI applied.
4. Present the design in sections, approval after each.
5. **Bounded:** chat approval, no file. **Architectural:** write `04-spec.md`
   with `/prd` structure, run the writing gate (`/no-ai-slop`), self-review (no
   placeholders, no contradictions, no "fast"/"secure" without a number or a
   check), then human review.
6. Parallel spec review: `@product-manager` (scope, acceptance criteria) and,
   if money/keys/PII are involved, `@head-of-engineering-security`.

- **Gate:** written-spec approval. Conversational approval only permits writing
  the spec; written-spec approval only permits the next workflow.

## Phase 5: Hand off

Write the handoff block (protocols.md section 8). Next workflow is Design if
there is UI, else Engineering. Add Finance if the spec changes what customers
pay.
