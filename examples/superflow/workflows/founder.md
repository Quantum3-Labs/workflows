# Founder/CEO workflow

**Owns:** strategy, priorities, fundraising, grants, investor and team comms.
**Inputs:** a decision to make, a raise or grant to run, an update to send, or
"what should I focus on".
**Outputs:** decision memo, pitch deck, investor update, grant answer,
priority list.
**Hands off to:** Finance (numbers behind any claim), Product (evidence),
Compliance (data-room and claim review).
**Division heads:** `@head-of-finance` (fundraising), `@head-of-communications`

| Mode | Use when | Phases |
|---|---|---|
| decide | one strategic decision | 1, 2, 3 |
| focus | "what should I spend time on" | 1, 4 |
| raise | fundraise or grant | 1, 5, 6 |
| communicate | investor update, all-hands, announcement | 1, 6 |

## Retrieval for this workflow

- **Memory:** the user's memory index and hub files for the company in
  question; the user's mistakes log for past errors on similar asks.
- **Grants:** the grant feedback file named in the user's CLAUDE.md, if any,
  and `/grant-war-room` datasets.
- **Notion / Google Drive:** board notes, prior updates, decks, meeting notes.
- **Google Calendar / Gmail / Slack MCPs:** only if connected and authed. They
  may need auth; if so, say so and skip. Reading is fine; sending is an
  outward action and needs confirmation.
- **Web:** investor theses, comparable raises, grant rules. Cite URL + date.

## Phase 1: Frame the decision

Write the question in one sentence, the options, the deadline (only if a source
states it), and what evidence would change the answer. Pull current facts per
the retrieval list. Mark every unsourced input UNVERIFIED.

## Phase 2: Pressure-test (decide mode)

- **Run:** `/plan-ceo-review` on the options.
- **Parallel, isolated:** `@chief-of-staff` (execution cost, what gets dropped),
  `@startup-analyst` (market and business logic), `@testing-reality-checker`
  (why each option fails). Add `@fundraising-strategist` or `@financial-modeler`
  when money is the axis.
- **Gate:** each option has sourced pros, cons, and a kill condition.

## Phase 3: Decision memo

One page: decision, why, what we give up, how we will know we were wrong, owner.
Writing gate (`/no-ai-slop`, plus the user's style guide). The human decides;
the memo records it.

## Phase 4: Focus (focus mode)

`@chief-of-staff` builds the list from real sources: open ledger items, GitHub
issues assigned to the user, calendar, memory "active projects". Rank by impact
and by what only the founder can do. Cap at 5; split "do now" vs "later".

## Phase 5: Raise (raise mode)

1. **Numbers first:** chain to Finance for the model, runway, and use of funds.
   No deck number without a Finance source.
2. **Narrative:** `/fundraise-strategy`, then `/fundraise-pitch-build` or
   `/create-pitch-deck`. `@fundraising-strategist` reviews the arc.
3. **Grants:** `/apply-grant`, then `/grant-war-room` to score against the real
   field before submitting.
4. **Claim review:** chain to Compliance for any regulatory, security, or
   certification claim. A claim we cannot evidence gets cut.
- **Human blockers:** investor meetings, submission, signatures.

## Phase 6: Communicate

- Investor update: `/comms-investor-update`. Announcement: `/comms-announcement`.
  Internal: `/comms-internal`. Spawn `@pr-communications-strategist` for
  sensitive or public messages.
- Writing gate is mandatory. Every number cites its source.
- **Sending is outward-facing: confirm first.** Draft only unless told to send.

## Learn

Protocols section 11. Decisions and their "how we will know we were wrong"
lines go in `docs/solutions/strategy/` so the next review can check them.
