# Handoff

Updated: 2026-12-06 · From: Claude Code · To: the author (Mehedi), or the next agent doing the launch

## Objective and current state

v0.1.0 is built and verified on Windows: tests, plugin validation, and both installers. Nothing has been pushed or published yet.

## Relevant files and decisions

- `README.md`: the landing page. Its install commands assume the npm package is published.
- `bin/cli.mjs`: the CLI. `templates/AGENTS.md`: the workflow block markers.
- Launch material, outside the repo: `C:\Users\MHA_SHS\harness-kit-launch\`.

## Remaining issues and verification gaps

See SESSION.md › Issues: plugin icon, npm login, demo GIF, CI not yet run.

## Next action

`git init`, commit, `gh repo create Mehedi-Hasan-Abir/ai-coding-harness-kit --public --source . --push`. Wait for CI to pass, then `npm publish`. Check with `npx ai-coding-harness-kit@latest init` in an empty folder.
