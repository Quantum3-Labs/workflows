---
name: superflow
version: 0.2.0
description: |
  Company-in-a-box workflow router. Reads what you want done, recommends the
  right workflow (or chain of workflows) from eight composable company
  functions: Product, Design, Engineering, Founder/CEO, Compliance, Finance,
  Brain (knowledge-base management and indexing), and Research (deep
  multi-angle research with hypotheses and adversarial red-teaming).
  Each workflow runs the right rteam specialist agents, loaded with the right
  rstack/gstack skills, and pulls facts from MCPs (GitHub, Figma, Mobbin,
  Notion, Google Drive, Drata, Dune) and retrieval over your own docs and
  memory before it writes anything. Hard rules: never make anything up
  (every claim carries a source or is marked UNVERIFIED), all prose passes
  /no-ai-slop, agent-to-agent text uses the caveman skills, and all
  estimates are agentic (agent spawns, gates, human blockers), never
  human-hours. Build discipline adapted from obra/superpowers,
  learnings loop adapted from Every's compound-engineering.
  Use when asked to "superflow", "which workflow should I use", "run the
  product/design/engineering/founder/compliance/finance/brain workflow",
  "clean up memory", "index this knowledge base", "deep research",
  "red-team this claim", "take this
  from idea to shipped", or when a request spans more than one company
  function. Resume with "superflow resume".
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Grep
  - Glob
  - Agent
  - Skill
  - AskUserQuestion
  - ToolSearch
  - WebSearch
  - WebFetch
---

# /superflow

Eight workflows, one per company function. Each is a file in `workflows/`. They
share one set of laws (`protocols.md`) and one handoff format, so they chain:
the output artifact of one is the input of the next.

| Workflow | File | Owns | Typical output |
|---|---|---|---|
| Product | `workflows/product.md` | what to build and for whom | frame, validated direction, spec |
| Design | `workflows/design.md` | how it looks and flows | DESIGN.md, chosen variant, design review |
| Engineering | `workflows/engineering.md` | building and shipping it | plan, tested code, PR, deploy |
| Founder/CEO | `workflows/founder.md` | strategy, fundraising, comms, priorities | decision memo, deck, investor update |
| Compliance | `workflows/compliance.md` | security, legal, audit evidence | control gap list, evidence, policy edits |
| Finance | `workflows/finance.md` | money: model, pricing, runway, costs | model, pricing memo, cost ledger |
| Brain | `workflows/brain.md` | knowledge bases: memory, learnings, gbrain, Notion/Drive pointers | health report, lean index, retrieval test |
| Research | `workflows/research.md` | hard questions: hypotheses, multi-lens evidence, verification, red team | claims table, red-team log, report with dissent |

## Step 1: Read the laws

Read `protocols.md` in full before doing anything else. It defines the Truth
Protocol (no made-up facts), the writing gate (`/no-ai-slop`), caveman rules
for agent-to-agent text, agentic estimates, the rteam spawn template, the MCP availability check, and the
retrieval order. Every workflow assumes you have read it.

## Step 2: Resume or start

- Look for `docs/superflow/*/LEDGER.md` in the current repo (or the path the
  user names). If one is open, read it, tell the user
  "Workflow W, phase N of M done: X. Next: Y.", and continue.
- Otherwise start a new run.

## Step 3: Recommend the workflow

Classify the request against the table below. Match on the **job the user
wants done**, not on keywords. Then recommend.

| Signal in the request | Recommend |
|---|---|
| new idea, "is this worth building", who is the user, PRD, spec, roadmap, feature priority | Product |
| screens, UI, UX, brand, design system, "make it not look like AI", Figma | Design |
| build, fix, refactor, test, review a PR, deploy, incident, performance | Engineering |
| strategy, raise, pitch deck, investor update, grant, hire, "what should I focus on", board | Founder/CEO |
| SOC 2, ISO 27001, Drata, policy, audit, pentest, legal terms, privacy, AML, vendor risk | Compliance |
| pricing, runway, model, burn, unit economics, cloud or vendor cost, cap table, tax | Finance |
| memory, knowledge base, index, "agent can't find X", ingest docs, gbrain, prune stale notes | Brain |
| "research", "is it true that", market or tech landscape, compare options, verify a claim, due diligence | Research |

**Standard chains** (use when the request spans functions):

| Goal | Chain |
|---|---|
| new product, idea to shipped | Product -> Design -> Engineering -> Finance (pricing) |
| new feature in existing product | Product (bounded) -> Design (if UI) -> Engineering |
| fundraise | Finance (model) -> Founder (narrative, deck) -> Compliance (data-room review) |
| audit readiness | Compliance -> Engineering (control fixes) -> Compliance (evidence) |
| pricing change | Finance -> Product (customer evidence) -> Founder (decision + comms) |
| grant application | Founder -> Product (evidence) -> Finance (budget) -> Founder (write + lint) |
| retrieval keeps failing mid-run | Brain (index mode) -> resume the paused workflow |
| end of a long multi-workflow run | current workflow -> Brain (audit mode) |
| decision needs facts first | Research -> the workflow that owns the decision |
| vet a new idea | Research (market + disconfirmation lenses) -> Product |

**How to present the recommendation** (one message, then wait):

```
Recommended: <Workflow or chain>
Why: <one sentence tied to the user's words>
Tier: spike | bounded | architectural   (see protocols.md)
Agentic estimate: <N phases, ~M agent spawns, K human gates>
Human blockers: <list, or "none">
Alternative: <runner-up> because <one line>
```

Then ask one multiple-choice question: run the recommendation (recommended),
run the alternative, or adjust. Do not start the workflow until the user picks.
If the user named the workflow already, skip the question and start.

## Step 4: Run it

1. Create `docs/superflow/<slug>/LEDGER.md` (format in `protocols.md`).
2. Read the workflow file and follow its phases in order. Each phase has a
   gate. A gate passes only on cited evidence.
3. At a chain boundary, write the **handoff block** (format in `protocols.md`)
   into the ledger, then open the next workflow file.
4. Every run ends with the Learn phase in `protocols.md`, whatever workflow ran.

## Step 5: Report every turn

"Workflow W, phase N of M done: X. Next: Y." Lead with the next action. Name
the one thing the human must do, if any. No preamble, no recap.

## Credits

- Build discipline, plan format, spec gates, review loop: adapted from
  [obra/superpowers](https://github.com/obra/superpowers) (MIT, (c) 2025 Jesse
  Vincent).
- Learnings capture and reuse: adapted from
  [EveryInc/compound-engineering-plugin](https://github.com/EveryInc/compound-engineering-plugin)
  (MIT, (c) 2025 Every).
- Writing gate: [petergyang/no-ai-slop](https://github.com/petergyang/no-ai-slop)
  (MIT), installed as `/no-ai-slop`.
- Framing, reviews, design, QA, ship: gstack/rstack skills.
- Specialist agents: rteam (wshobson/agents, msitarzewski/agency-agents,
  rteam-original; MIT).
