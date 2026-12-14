# Contributing

## Add a workflow

1. Pick the kind. Use a skill for instructions an agent follows in a session. Use a workflow script when you need fixed fan-out, schemas or a strict apply step.
2. Put it under `examples/<name>/` (skill) or `examples/claude-workflow-scripts/<name>.js` (script).
3. Test it in a real Claude Code session before you open a PR. Say in the PR what you ran and what came back.
4. Add one row to the table in `README.md`.

## Before you open a PR

- **Scrub it.** No secrets, tokens, emails, customer or client names, internal hostnames, or home-directory paths. Use placeholders like `<your-standards-dir>`.
- **Name your dependencies.** List any skill, agent or MCP server the workflow calls. Say what happens when one is missing.
- **Keep destructive steps behind approval.** Anything that deletes, sends, pushes or deploys must stop and ask first.
- **Use plain English.** Short sentences, common words, no hype.

Commit messages follow Conventional Commits (`feat:`, `fix:`, `docs:`).
