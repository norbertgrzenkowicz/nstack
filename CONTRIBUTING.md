# Contributing

Thanks for helping improve nstack. This guide covers the change types we
accept and the checks each one needs.

## Adding or modifying a skill

A skill lives at `skills/<slug>/SKILL.md`.

- Use kebab-case for `<slug>` and match the `name` field in frontmatter to
  the folder name.
- Keep `<slug>` at 64 characters or fewer.
- Write a `description` of at least five characters that says when to use
  the skill.
- Set `disable-model-invocation: true` for Tier 2 skills. Tier 2 skills are
  opt-in, so the model only loads them when the user invokes them by name.
- Respect the ambient cap of 15. Ambient skills are skills without
  `disable-model-invocation: true`. The repository check fails above 15.
- Register a new skill in `README.md` so the doc parity check passes.

## Keeping provider adapters in sync

The harness adapters live in `docs/harness/`.

- `docs/harness/claude-code.md`
- `docs/harness/opencode.md`
- `docs/harness/codex.md`
- `docs/harness/antigravity.md` and `docs/harness/cursor.md` stay current
  when they cover terms used by skills.

When a skill starts using a harness tool or term, add the mapping to every
adapter that needs it. `scripts/check-nstack.mjs` fails when an adapter is
missing a term used in skills.

## Testing with tear

Property tests use `@anomaly/tear/pbt` and live under `tests/`.

Model tests use files named `*.tear.ts` and drive a model with tear seeds.
Record and replay tokens so each run is deterministic. Keep model tests
deterministic by pinning seeds and avoiding live network calls.

Run the suites from the repository root.

```bash
bun run test:pbt
bun run test:tear
bun run test:all
```

## Checks before a pull request

Run both of these locally before you open a pull request.

```bash
node scripts/check-nstack.mjs
bun run test:all
```

The same commands run in CI on `ubuntu-latest`.

## Licensing

All contributed files use the MIT license. Do not add code, text, or assets
you cannot release under MIT.
