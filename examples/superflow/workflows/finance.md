# Finance workflow

**Owns:** financial model, runway, pricing, unit economics, cloud and vendor
cost, budgets for grants and raises, tax framing.
**Inputs:** a money question, a budget to build, a price to set, a cost to cut.
**Outputs:** model (spreadsheet or code), pricing memo, cost ledger, budget
table with sources.
**Hands off to:** Founder (decision, raise), Product (pricing evidence from
customers), Compliance (auditor/vendor spend context).
**Division head:** `@head-of-finance`

| Mode | Use when | Phases |
|---|---|---|
| model | runway, burn, three-statement, raise sizing | 1, 2, 5 |
| pricing | set or change a price | 1, 3, 5 |
| cost | audit or cut cloud / vendor spend | 1, 4, 5 |
| budget | grant or project budget | 1, 4, 5 |

## Hard rules for this workflow

- **No invented prices.** Every price is a published list price or a written
  quote, cited with URL/date or the quote document. Otherwise write
  "price unknown". Never multiply an assumed day-rate by assumed days.
- **Assumptions are labeled.** Any driver not from a source is marked
  `ASSUMED` in the model, with who set it.
- **Tax and accounting output is education, not advice.** Say so.

## Retrieval for this workflow

- **Google Drive MCP:** existing models, invoices, cost sheets
  (`search_files`, `read_file_content`).
- **Cloud billing:** read-only `aws ce` / `gcloud billing` where authed; for
  list prices, the AWS Price List bulk files are public
  (`https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/index.json`
  returned HTTP 200 without credentials on 2026-09-30).
- **Vendor pricing pages:** WebFetch, cite URL + date.
- **Dune MCP:** on-chain revenue, fees, TVL for crypto unit economics. Cite the
  query ID.
- **Memory:** the user's cost ledgers and past pricing audits.

## Phase 1: Frame

The money question in one sentence, the decision it feeds, and the inputs
already sourced vs missing.

## Phase 2: Model

`@financial-modeler` (load `/finops-analyst` for cloud, `/anthropic-skills:xlsx` for the
spreadsheet). Driver-based. Every driver is sourced or ASSUMED. Include a
sensitivity table on the 2-3 drivers that move the answer most.
- **Gate:** a second agent (`@support-finance-tracker`) recomputes the headline
  numbers independently. Mismatch means stop and find out why.

## Phase 3: Pricing

- `@pricing-strategist` (load `/pricing-strategist`,
  `/product-management-monetization`): value metric, tiers, anchors.
- Willingness-to-pay evidence comes from real customers (chain to Product phase
  3), competitor prices from their live pages. Cut price claims without
  evidence.
- Memo through the writing gate.

## Phase 4: Cost and budget

- `@support-finance-tracker` builds the ledger: line, vendor, unit, unit price
  (cited), quantity (cited or ASSUMED), total.
- Cloud: `/cloud-economist`, `/finops-analyst`. Vendors: live pricing pages.
- Grants/raises: budget lines tie to milestones in the proposal.
- **Gate:** every line has a source column filled or reads "price unknown".

## Phase 5: Hand off

Numbers go to Founder with their sources attached. Tax structure questions:
`@tax-strategist`. Payments to vendors: `@accounts-payable-agent`, and paying
anyone is an outward action: confirm first.

## Learn

Protocols section 11, category `finance`. Record verified vendor prices with
date so the next run can re-check rather than re-search.
