# Agent guide

This repository holds agent skills, playbooks, harness adapters, and shared
test workflows. It works with Claude Code, opencode, and Codex.

## Repository layout

- `skills/` holds the skills. Each skill lives in `skills/<slug>/SKILL.md`.
- `agents/` holds reusable subagent definitions.
- `docs/harness/` holds the provider adapters.
- `docs/guide/` holds the user guide chapters.
- `scripts/` holds repository checks and sync tools.
- `templates/` holds model config and pack templates.
- `tests/` holds property tests and tear model tests.

## Commands

Run these from the repository root.

In a fresh checkout, run `bun install --frozen-lockfile` and
`bun install --cwd skills/norb-mode/scripts --frozen-lockfile` first.
For a read-only graph check, use `git clone --no-hardlinks . "$tmp"` with
a fresh temporary directory. Verify the clone has the same HEAD, run both
installs and the suite there, then remove the clone.

```bash
node scripts/check-nstack.mjs
bun run test:watch-pr
bun run test:pbt
bun run test:tear
bun run test:all
```

Run the full suite before you finish any change.

## Rules

- Prefer regular (400) for UI text and medium (500) for emphasis. Use bold sparingly, especially at small sizes. San Francisco and system fonts are welcome.
- Keep `scripts/check-nstack.mjs` passing.
- Keep external unverified or private packs out of git.
- Keep every provider adapter in `docs/harness/` aligned with the others.
- Write plain prose. Avoid em dashes, mid-sentence colons, and all-caps
  booster words.
- Keep model tests deterministic with `tear`. Record and replay seeds so
  failures reproduce.
- Do not add files that carry a license other than MIT.
