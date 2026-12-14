# Compliance workflow

**Owns:** security posture, legal terms, privacy, audit readiness (SOC 2,
ISO 27001), AML, vendor risk, and the evidence behind every compliance claim.
**Inputs:** a framework target, a failing control or test, a policy to write or
review, a contract, a vendor, or a claim someone wants to make publicly.
**Outputs:** control gap list, fix tickets, evidence map, policy edits, contract
redline memo.
**Hands off to:** Engineering (technical control fixes), Founder (sign-offs,
risk acceptance), Finance (auditor and pentest budget).
**Division head:** `@head-of-engineering-security`

| Mode | Use when | Phases |
|---|---|---|
| gap | "where are we against SOC 2 / ISO" | 1, 2, 3 |
| fix | a failing control or test | 1, 2, 4 |
| policy | write or review a policy | 1, 5 |
| legal | contract, terms, privacy notice | 1, 6 |
| claim-check | a public claim about security or compliance | 1, 7 |

## Hard rules for this workflow

- **Read live state first.** Read the system of record (Drata, AWS, GitHub)
  before stating any control's status.
- **Cite the clause.** Every requirement cites the framework clause or the
  control/test ID. Drop uncited requirements. Only add documents or signers a
  rule requires.
- **Agents are not auditors or lawyers.** Legal output is drafting help, not
  advice; say so in the artifact.
- **Writes to Drata, GitHub, or AWS are outward-facing: confirm first.**

## Retrieval for this workflow

- **Drata MCP (primary):** `searchControls`, `searchMonitoringTests`,
  `listPolicies`, `searchPolicies`, `searchPersonnelCompliance`,
  `listEvidence`, `searchRisks`, `listVendors`. Check the Drata MCP is loaded
  first.
- **GitHub MCP / `gh`:** branch protection, required checks, 2FA, CODEOWNERS,
  secret scanning, security issues.
- **Cloud CLI:** read-only `aws`/`gcloud` calls for the control in question.
- **Memory:** the user's compliance notes and mistakes log, if any.
- **Google Drive:** policy pack and evidence folders.
- **Web:** the framework text (AICPA TSC, ISO/IEC 27001:2022 Annex A),
  regulator pages. Cite URL + date.
- **Official standard texts (mandatory cross-check):**
  every ISO 27001 and SOC 2 Type 1/2 finding cites the official text:
  clause/control/criterion number, official title, short verbatim quote,
  source and page. Sources: the org's licensed ISO/IEC 27001:2022 (+ Amd
  1:2024) and the AICPA 2017 TSC with Revised Points of Focus 2022, kept in
  the org's standards folder (for example `<your-standards-dir>/`).
  No licensed ISO copy: cite the ISO OBP title and mark `TEXT UNVERIFIED`.
  Never use ISO 27002, a copy licensed to another organisation, or
  vendor/blog paraphrases as the requirement. Type 2 test expectations cite
  the AICPA SOC 2 Guide only if held, else label `auditor practice, not
  standard text`. The orchestrator re-checks 3 quoted rows against the
  source before acting.

## Phase 1: Scope

State the framework, the boundary (accounts, repos, people in scope), and the
audit window only if a source gives it. Pull live state via retrieval.

## Phase 2: Gap analysis

Parallel, isolated, each loads the listed skills:
- `@compliance-auditor` (load `/compliance-specialist`, `/auditor`): control by
  control, cite the clause and the live evidence.
- `@security-auditor` (load `/cso`): technical controls.
- `@threat-modeling-expert`: what an attacker would use first.

Merge into a gap table: control ID, requirement (cited), live status (cited),
gap, owner, fix type (engineering / policy / people / vendor).
- **Gate:** every row has a source for its status.

## Phase 3: Prioritize

Rank by audit impact and effort in agent units. Split "do now" (max 5) vs
"later". Human-only items (sign-offs, trainings, device enrollments) listed as
human blockers.

## Phase 4: Fix

- Technical fix: chain to Engineering with the control ID in the plan's Global
  Constraints. For IaC: `@terraform-specialist`; policy-as-code:
  `@policy-enforcer`.
- After the fix: re-read the live test in Drata. The fix is done when that test
  passes.

## Phase 5: Policy

- Draft or edit with `@compliance-auditor` (load `/compliance-specialist`).
  Cross-check against other policies for contradictions.
- Writing gate (`/no-ai-slop`). Use plain words; the people who must follow
  the policy read it.
- **Human blocker:** named approver signs.

## Phase 6: Legal

`@contracts-counsel` for contracts (redline memo: clause, risk, preferred /
fallback / walk-away), `@legal-advisor` for privacy notices and terms,
`@support-legal-compliance-checker` for jurisdiction checks. Mark all output
"drafting help, not legal advice; a licensed lawyer reviews before signing".

## Phase 7: Claim check

For each claim ("SOC 2 compliant", "audited", "non-custodial", "insured"): find
the evidence, cite it, or cut the claim. Report status as it is (e.g. "Type 1
in progress", not "compliant").

## Learn

Protocols section 11, category `compliance`. Include rejected vendors and why.
