---
name: setup-nstack
description: Configure nstack model roles, reasoning budget, and multi-harness spawn mappings in ~/.config/nstack/nstack-models.md. Use for /setup-nstack, changing nstack models, or adjusting reasoning budget.
---

# Setup nstack

**Goal.** Write `~/.config/nstack/nstack-models.md` as the shared model configuration for Claude Code, opencode, and Codex. Export optional rules for Antigravity or Cursor only when those providers are enabled.

**Why.** Hardcoding vendor-specific model slugs inside skills breaks across harnesses and goes stale fast. One shared spawn table with logical aliases (`opus`, `deepseek`, `codex`, `neon`, `agy-opus`, `inherit-parent`) lets every provider dispatch subagents cleanly while protecting complex tasks (`hardest tasks`, `architect runners`, `zero-context reviewer`) from silently downgrading to cheaper models.

## Guidance

- **Load existing state.** Read `~/.config/nstack/nstack-models.md` if it exists. Otherwise start from `$NSTACK_DIR/templates/nstack-models.template.md`, or from `~/.claude/rules/nstack-models.md` during migration. Drop retired single-file roles (`how explorer`, `how explainer`, `why investigators`, `why synthesizer`, `reflect tooling`, `reflect judgment, divergent, synthesizer`) and report any removed lines.
- **Check available models and bridges.** Inspect which native models and subagent types are available in the active harness. Confirm `~/.claude/bin/ext-model` exists and is executable before writing shell-bridge rows. Tell the operator about any alias you cannot verify.
- **Pick a reasoning budget.** Ask once for the budget tier (`large` to `xhigh`, `medium` to `high`, `small` to `medium`) and confirm the 12 active roles.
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
- **Preserve supervision and vendor diversity.** Keep `deepseek` on the implementation roles and keep frontier review on `opus`, `codex`, or `neon` for every diff or finding. Order `arena cross-judge pool` so an independent vendor is available when quota permits. Use the Codex column for `codex` on `gpt-5-codex` and keep shell-bridge rows for external vendors.
- **Write idempotently.** Overwrite `~/.config/nstack/nstack-models.md` in full using the layout in `$NSTACK_DIR/templates/nstack-models.template.md` with `# schema: nstack-models/v1`. Run `node "$NSTACK_DIR/scripts/nstack-sync.mjs" init --provider claude-code,opencode,codex` to create state files, then run `node "$NSTACK_DIR/scripts/nstack-sync.mjs" apply` so Claude Code, opencode, and Codex read the updated file. Pass `--with-antigravity` or `--with-cursor` only for optional providers.
- **Optional project verification offers.** If the current repo has no `verify-*` skill, offer once to run `/create-verification-skill`. If it has concurrent or invariant-critical code and no formal verification skill, offer once to run `/create-formal-verification-skill`. Move on without pushing if declined.

## Completion criteria

- `~/.config/nstack/nstack-models.md` parses cleanly with all 12 active roles, valid available models, and the multi-harness spawn table covering Claude Code, opencode, Codex, and optional Antigravity.
- Report what changed and note that new sessions pick up the updated file immediately.
