---
name: setup-nstack
description: Configure nstack model roles, reasoning budget, and multi-harness spawn mappings in ~/.config/nstack/nstack-models.md. Use for /setup-nstack, changing nstack models, or adjusting reasoning budget.
---

# Setup nstack

**Goal.** Write `~/.config/nstack/nstack-models.md` as the single model configuration shared by Claude Code, Antigravity, and opencode (and export `~/.cursor/rules/nstack-models.mdc` only if Cursor is enabled).

**Why.** Hardcoding vendor-specific model slugs inside skills breaks across harnesses and goes stale fast. Keeping one shared spawn table with logical aliases (`opus`, `deepseek`, `neon`, `agy-opus`, `inherit-parent`) lets every harness dispatch subagents cleanly when delegation or cross-model review is used, while protecting complex tasks (`hardest tasks`, `architect runners`, `zero-context reviewer`) from silently downgrading to cheaper models.

## Guidance

- **Load existing state.** Read `~/.config/nstack/nstack-models.md` if it exists (or fall back to `~/.claude/rules/nstack-models.md` on migration, otherwise start from `templates/nstack-models.template.md`). Drop retired single-file roles (`how explorer`, `how explainer`, `why investigators`, `why synthesizer`, `reflect tooling`, `reflect judgment, divergent, synthesizer`) and report any removed lines.
- **Check available models and bridges.** Inspect which native models and subagent types are available in the active harness. Before writing Antigravity shell-bridge rows (`~/.claude/bin/ext-model`), confirm `~/.claude/bin/ext-model` exists and is executable. Do not write an unverified model alias without telling the operator.
- **Pick a reasoning budget.** Ask once for the budget tier (`large` -> `xhigh`, `medium` -> `high`, `small` -> `medium`) and confirm the 12 active roles:
  - `feature, refactoring`
  - `bug-fix`
  - `perf-issue`
  - `hillclimb`
  - `hardest tasks`
  - `judgment and prose`
  - `zero-context reviewer`
  - `architect runners`
  - `arena runners`
  - `arena cross-judge pool`
  - `swarm workers`
  - `interrogate reviewers`
- **Preserve supervision and vendor diversity.** Keep the supervision note when a cheaper coding model (`deepseek`) drafts implementation and a stronger model (`opus` or `neon`) checks the result. Order `arena cross-judge pool` so an independent vendor is available when quota permits.
- **Write idempotently.** Overwrite `~/.config/nstack/nstack-models.md` in full using the exact layout in `templates/nstack-models.template.md` (`# schema: nstack-models/v1`). Run `node ~/Projects/nstack/scripts/nstack-sync.mjs apply` (or confirm symlinks) so Claude Code, Antigravity, and opencode all read the updated file.
- **Optional project verification offers.** If the current repo has no `verify-*` skill, offer once to run `/create-verification-skill`. If it has concurrent or invariant-critical code and no formal verification skill, offer once to run `/create-formal-verification-skill`. Move on without pushing if declined.

## Completion criteria

- `~/.config/nstack/nstack-models.md` parses cleanly with all 12 active roles, valid available models, and the 3-harness spawn table.
- Report what changed and note that new sessions pick up the updated file immediately.
