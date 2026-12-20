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

```bash
node scripts/check-nstack.mjs
bun run test:watch-pr
bun run test:pbt
bun run test:tear
bun run test:all
```

Run the full suite before you finish any change.

## Rules

- Never use San Francisco (SF Pro, SF UI or SF Compact) in generated designs. Avoid `system-ui`, `-apple-system` and `BlinkMacSystemFont` on Apple platforms. Choose an explicit alternative and verify the rendered font.
- Keep `scripts/check-nstack.mjs` passing.
- Keep external unverified or private packs out of git.
- Keep every provider adapter in `docs/harness/` aligned with the others.
- Write plain prose. Avoid em dashes, mid-sentence colons, and all-caps
  booster words.
- Keep model tests deterministic with `tear`. Record and replay seeds so
  failures reproduce.
- Do not add files that carry a license other than MIT.
