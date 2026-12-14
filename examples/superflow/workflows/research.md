# Research workflow

**Owns:** answering a hard question with evidence: market, technical,
competitive, regulatory, scientific, or "is this claim true".
**Inputs:** a question, a claim to test, or a decision that needs facts.
**Outputs:** `R1-question.md`, `R2-hypotheses.md`, `R3-evidence.md` (claims
table), `R4-redteam.md`, `R5-report.md`.
**Hands off to:** whichever workflow asked (Product, Founder, Compliance,
Finance), with the claims table attached so they can cite it.
**Agents:** listed per lens below. Main thread is the judge; it never argues
for a side.

| Tier | Phases |
|---|---|
| spike (one fact) | 1, 4, 5 (verify only), 7 |
| bounded (one question, few angles) | 1, 2, 3, 4, 5, 6 (1 round), 7 |
| architectural (decision-grade, money or reputation at stake) | all, 3 red-team rounds |

## Hard rules for this workflow

- **Hypotheses before searching.** Write the competing answers and what each
  predicts before any agent searches. This stops agents searching only for
  evidence that fits the leading answer.
- **Every claim in the claims table has a fetched source.** URL + access date,
  file `path:line`, MCP query ID, or dataset + query. A claim whose source
  cannot be re-fetched is dropped.
- **Grade every source.** Primary (the entity itself, official data, the
  paper, the code) > independent secondary (journalism, analysts with
  methods) > vendor or interested party > anecdote. Record who benefits if the
  claim is believed.
- **Lenses stay isolated.** Parallel researchers get the same brief and never
  see each other's output until the merge.
- **Red team has no stake.** Red-team agents did not do the research and are
  told to break the conclusion.
- **Report the dissent.** Objections that survive red-teaming go in the report
  as open risks, not deleted.

## Phase 1: Question

1. Restate the question in one sentence and name the decision it feeds.
2. Break it into 3-7 sub-questions that do not overlap and together cover it.
3. Write what answer would change the decision (the "decision threshold").
4. If the question is ambiguous, ask the user one multiple-choice question.
5. Run retrieval (protocols.md section 7). Record what we already know, with
   sources, and which sub-questions it already answers.

- **Gate:** `R1-question.md` has the question, sub-questions, decision
  threshold, and prior knowledge.

## Phase 2: Hypothesise

Write at least 3 competing hypotheses in `R2-hypotheses.md`:
- the leading answer
- a real alternative
- the null or contrarian answer ("the premise is wrong", "nothing changed")

For each, write:
- **predictions:** "if H is true, we should find X"
- **kill evidence:** "if we find Y, H is false"
- a prior confidence (low / medium / high) and why

Method: Analysis of Competing Hypotheses (Richards Heuer, *Psychology of
Intelligence Analysis*, CIA, 1999). Weigh each item by how well it
separates the hypotheses (Heuer calls this diagnosticity).

- **Gate:** 3+ hypotheses, each with predictions and kill evidence.

## Phase 3: Attack from many angles

One message, parallel spawns, same brief (question + hypotheses + sub-questions),
isolated. Pick 4-6 lenses that fit the question.

| Lens | Agent | Load skills / tools |
|---|---|---|
| primary sources, docs, filings | `@search-specialist` | `/web-search-plus`, `/scrape`, `/browse` |
| market and industry | `@product-trend-researcher` or `@startup-analyst` | `/competitive-landscape` (crypto), `/defillama-research` (DeFi) |
| data (measure, don't read about it) | `@data-scientist` | Dune MCP, public datasets; `/data-scientist` |
| technical feasibility | domain engineer: `@blockchain-developer`, `@ai-engineer`, `@cloud-architect`, ... | read the code or spec, run a probe |
| academic and methods | `@search-specialist` | `/ai-researcher` (arXiv, papers, benchmarks) |
| regulatory and legal | `@support-legal-compliance-checker` or `@compliance-auditor` | regulator sites, statute text |
| security and threat | `@threat-modeling-expert` or `@security-auditor` | `/cti-analyst` |
| China market | `@china-market-intelligence-analyst` | Chinese-language sources |
| disconfirmation | `@testing-reality-checker` | told to find evidence **against** the leading hypothesis only |

Each lens returns rows for the claims table, caveman-terse:

```
| # | claim | source (URL+date / path:line / query ID) | source grade | who benefits | supports | refutes |
```

Plus: questions it could not answer, and new hypotheses it found. Add new
hypotheses to `R2` before merging.

Merge into `R3-evidence.md`. Dedupe claims. Flag contradictions side by side.

- **Gate:** every sub-question has at least one row, or is listed as
  unanswerable with what would answer it.

## Phase 4: Verify

The claims that drive the conclusion get checked by an agent that did not
find them (`@search-specialist` in verify mode, or a general-purpose agent):
1. Re-fetch the source. Confirm the quote or number is on the page.
2. Check the date. Is it still current?
3. Trace secondary claims to their primary source where one exists.
4. Recompute any derived number.
5. Load-bearing claims need 2 independent sources, or 1 primary source.

Mark each row `VERIFIED`, `SINGLE-SOURCE`, `CONTRADICTED`, or `FAILED` (source
missing, quote not found, number wrong). Drop FAILED rows and note them;
a lens that produced FAILED rows gets its other rows re-checked.

- **Gate:** no load-bearing claim is FAILED or unverified.

## Phase 5: Score the hypotheses

For each hypothesis, list the evidence that is consistent, inconsistent, and
neutral. Rank hypotheses by the least inconsistent evidence (ACH, Heuer ch. 8). Name the
current leader and how confident, with the reason.

## Phase 6: Red team (adversarial)

Spawn 3 red-team agents in parallel, each with one attack, none of whom did the
research. Give them `R2`, `R3`, and the phase 5 ranking.

| Attack | Agent | Brief |
|---|---|---|
| evidence quality | `@testing-reality-checker` | which sources are weak, stale, vendor-biased, circular (all citing one origin) |
| alternative explanations | `@startup-analyst` or a domain agent | steelman the second-ranked and null hypotheses; what evidence did we under-weight |
| missing angles and logic | `@threat-modeling-expert` | which lens was skipped, where the chain of reasoning jumps, what a motivated opponent would say |

For decisions with false-positive cost, the evidence-quality agent also loads
`/anti-false-positive-decision-making` (base rates, corroboration, evidence
bars).

**Rounds (max 3 for architectural, 1 for bounded):**
1. Red team files objections, each with evidence or a specific test.
2. The original lens agents answer each objection with a cited
   source. Count an answer with no source as a concession.
3. The main thread rules per objection: upheld, rejected (with the evidence
   that rejects it), or open. Upheld objections change `R3` or the ranking.
4. Stop early when a round produces no upheld objections.

Write every round to `R4-redteam.md`.

- **Gate:** every objection is ruled on; the ranking reflects upheld ones.

## Phase 7: Report

`R5-report.md`, through the writing gate (`/no-ai-slop`):

1. **Answer first:** one or two sentences, with a confidence level (high /
   medium / low) and the main reason.
2. **What would change this answer:** the kill evidence still outstanding.
3. **Key findings:** max 5, each citing claim IDs from `R3`.
4. **Dissent:** open red-team objections, stated fairly.
5. **Unknowns:** sub-questions nobody could answer, and what would answer them.
6. **Sources:** full list with grades.

For a shareable version, publish it as an artifact or doc only if the user asks.

## Learn

Protocols section 11, category `research`. Record which sources proved
unreliable and which lens found the decisive evidence, so the next run picks
lenses better.
