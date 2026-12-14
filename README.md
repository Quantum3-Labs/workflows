# workflows

Reusable agent workflows for Claude Code. We keep two kinds here:

- **Skills.** A folder with a `SKILL.md` that Claude Code loads when you ask for it by name or when the request matches its description.
- **Workflow scripts.** A single `.js` file that the Claude Code Workflow tool runs. The script spawns agents, runs them in parallel and checks their output against a schema.

The first examples come from **superflow**, a skill we use every day to route a request to the right company function (Product, Design, Engineering and so on) and run it with specialist agents.

## What's in here

| Path | Kind | What it does |
|---|---|---|
| `examples/superflow/` | Skill | Router plus eight workflows: Product, Design, Engineering, Founder/CEO, Compliance, Finance, Brain, Research |
| `examples/superflow/protocols.md` | Skill file | Shared rules every superflow workflow follows: sources for every claim, writing gate, agent spawn template, ledger format |
| `examples/claude-workflow-scripts/disk-cleanup.js` | Workflow script | Surveys a dev VM for deletable caches and stray processes, has a second agent try to prove each item unsafe, then deletes only what you approve |

## Install a skill

Copy the skill folder into your user skills dir (all projects) or a project's `.claude/skills/` (one repo):

```bash
# user-wide
cp -r examples/superflow ~/.claude/skills/superflow

# one project
mkdir -p .claude/skills && cp -r examples/superflow .claude/skills/superflow
```

Start a new Claude Code session, then type `/superflow` or ask "which workflow should I use for this?".

## Install a workflow script

Copy the `.js` file into `~/.claude/workflows/` (user-wide) or `.claude/workflows/` in a project:

```bash
mkdir -p ~/.claude/workflows
cp examples/claude-workflow-scripts/disk-cleanup.js ~/.claude/workflows/
```

Run it with no arguments to get a survey. Rerun it with `{ apply: [ids], candidates: [...] }` to delete the items you picked. Pass `protected: ["my-demo-*", "my-bot"]` to list process names it must never suggest killing.

## How superflow routes a request

1. It reads `protocols.md` first.
2. It looks for an open run ledger at `docs/superflow/*/LEDGER.md`. If it finds one, it resumes.
3. Otherwise it matches your request to a workflow (or a chain, like Product to Design to Engineering) and recommends it. It waits for you to pick.
4. It runs the workflow phase by phase. Each phase has a gate that passes only on cited evidence.
5. Every run ends with a Learn phase that writes one reusable note to `docs/solutions/`.

Each workflow lives in its own file under `examples/superflow/workflows/`. To add a ninth, write a new file in the same shape and add a row to both tables in `SKILL.md`.

## Dependencies you should know about

superflow calls other skills and agents by name, such as `/no-ai-slop`, `/office-hours`, `/review`, `@code-reviewer` and `@compliance-auditor`. Most come from public projects (gstack, wshobson/agents, msitarzewski/agency-agents, obra/superpowers). Some names refer to skills we keep privately. When a named skill or agent is missing, `protocols.md` tells the agent to say so and fall back to a general-purpose agent with the same brief. Expect weaker results in that case.

MCP servers (GitHub, Figma, Mobbin, Notion, Google Drive, Drata, Dune) are optional. The workflow checks if each one is loaded and skips it with a note if not.

## Add a workflow

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT, see [LICENSE](LICENSE). superflow adapts ideas from [obra/superpowers](https://github.com/obra/superpowers) (MIT) and [EveryInc/compound-engineering-plugin](https://github.com/EveryInc/compound-engineering-plugin) (MIT). Credits are listed at the end of `examples/superflow/SKILL.md`.
