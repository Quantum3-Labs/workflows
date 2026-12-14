# Design workflow

**Owns:** how the product looks, reads, and flows.
**Inputs:** an approved spec or a bounded UI request; optionally an existing
`DESIGN.md` or Figma file.
**Outputs:** `05-design/references.md`, `DESIGN.md`, chosen variant, design
review receipt.
**Hands off to:** Engineering.
**Division heads:** `@head-of-design`, `@head-of-design-taste`

| Tier | Phases |
|---|---|
| spike | 3 |
| bounded | 1, 3, 5 |
| architectural | 1, 2, 3, 4, 5, 6 |

## Retrieval for this workflow

- **Mobbin MCP:** `search_flows`, `search_screens`, `search_sections` for real
  shipped patterns. Needs a Mobbin plan with MCP access; if not connected, log
  it and continue.
- **Figma MCP:** `get_design_context`, `get_variable_defs`,
  `search_design_system`, `get_screenshot` to read an existing design system
  before inventing one. Load `/figma:figma-use` before any `use_figma` write.
- **Repo:** existing `DESIGN.md`, `tailwind.config.*`, CSS tokens, component
  library.
- **Past design learnings:** `docs/solutions/design/`.

## Phase 1: References

Pull 5-10 real screens (house default) for the core flow from Mobbin. Save links and one line
per screen on what to take from it in `05-design/references.md`. Do not copy
references.

- **Gate:** at least 5 sourced references, or a Ruling if Mobbin is unavailable.

## Phase 2: Design system

- **Run:** `/design-consultation` to write `DESIGN.md` (type, color, spacing,
  motion). Skip if a current `DESIGN.md` exists; say which one you used.
- **Parallel:** `@design-system-architect` (load `/design:design-system`) turns it
  into tokens that match the repo's styling stack.
- **Gate:** `DESIGN.md` exists and tokens map to real code paths.

## Phase 3: Direction and variants

1. `/design-taste-brief` (or spawn `@head-of-design-taste`) picks **one** taste
   skill, e.g. `/design-taste-frontend`, `/minimalist-ui`,
   `/industrial-brutalist-ui`, `/high-end-visual-design`. One (house rule: each
   taste skill sets its own palette and type, so combining them gives mixed
   instructions).
2. `/design-shotgun` for 3+ directions. Critique each against the references and
   the spec's user (`/design:design-critique`).
3. The human picks.
4. UI copy goes through `/design:ux-copy`, then the writing gate
   (`/no-ai-slop`).

- **Gate:** one chosen variant, human picked.

## Phase 4: Plan-level review

- **Run:** `/plan-design-review`.
- **Parallel:** `@accessibility-expert` (load `/accessibility-audit`) for anything
  consumer-facing; `@design-ux-researcher` (load `/ux-heuristics`) for flow
  problems.
- **Gate:** no open critical items.

## Phase 5: Build handoff or implementation

- Hand the chosen variant plus `DESIGN.md` to Engineering, or, for a bounded UI
  change, spawn `@frontend-design-engineer` (load the chosen taste skill +
  `/refactoring-ui`) to implement under the Engineering workflow's TDD and review
  rules.
- **Optional canvas:** push to Figma (`/figma:figma-generate-design`) only if a
  non-builder needs to review it. This is an MCP write: confirm first.

## Phase 6: Visual QA (after Engineering builds it)

- **Run:** `/design-review` on the running app (uses `/browse`), then
  `@ui-visual-validator` for a second pass on screenshots.
- **Gate:** before/after screenshots attached, no open critical items.
