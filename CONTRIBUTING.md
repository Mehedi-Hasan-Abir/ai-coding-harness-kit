# Contributing

Thanks for helping. The AI Coding Harness Kit stays small on purpose: four files, a few skills, and a zero-dependency CLI.

**Most wanted**

- Reports of how the harness worked in real projects: what helped, and what got in the way.
- Instructions for other agents (Cursor, Gemini CLI, Aider, Windsurf, ...). Which file they load, and where skills go.
- Better examples in `examples/`.
- Sharper skill wording. Shorter is better.

**Ground rules**

- No runtime dependencies in the CLI.
- `init` must never destroy user content. It skips, appends with markers, or backs up first.
- Run `npm test` before opening a PR. It works on Node 18.17 and later, on Windows, macOS, and Linux.
- Keep the SESSION.md section names stable, because tools and agents look for them.

Open an issue first for large changes.
