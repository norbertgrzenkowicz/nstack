# Set up nstack

In this page you link nstack into your harnesses, pick which models nstack uses, and run your first task.

## Install and sync harnesses

`nstack` lives as a local repository (by default `~/Projects/nstack`) and syncs skills, agents, and model rules across Claude Code, Antigravity, and opencode via `scripts/nstack-sync.mjs`. Cursor is an optional export target via `--with-cursor`.

1. Copy `templates/packs.example.json` to `~/.config/nstack/packs.json` and `templates/nstack-models.template.md` to `~/.config/nstack/nstack-models.md`.
2. Run:

```bash
node ~/Projects/nstack/scripts/nstack-sync.mjs update
node ~/Projects/nstack/scripts/nstack-sync.mjs render
node ~/Projects/nstack/scripts/nstack-sync.mjs apply
```

`nstack-sync` builds isolated read-only shims under `~/.config/nstack/shims/<pack-id>/`, keeps ambient Tier-1 skills within the configured cap (`<= 15`), and symlinks skills, agents, and `nstack-models.md` into each enabled harness. See the harness adapters for [Claude Code](../harness/claude-code.md), [Antigravity](../harness/antigravity.md), [opencode](../harness/opencode.md), and optional [Cursor](../harness/cursor.md).

## Pick your models

Run:

```text
/setup-nstack
```

[`/setup-nstack`](../../skills/setup-nstack/SKILL.md) detects the models and bridges available in your harness, asks for a reasoning budget (`large`, `medium`, or `small`), confirms the 12 active roles (code delegates, `hardest tasks`, `judgment and prose`, `zero-context reviewer`, `architect runners`, and the review panels), and writes `~/.config/nstack/nstack-models.md`.

`nstack-models.md` maps logical aliases (`opus`, `deepseek`, `neon`, `agy-opus`, `inherit-parent`) to each harness column in one shared spawn table, so skills never hardcode vendor slugs. When `deepseek` drafts implementation, `opus` or `neon` checks the finished result.

You only override what you care about. A role with no line in the rule keeps the skill's default. To restore a default, delete that role's line. Set a role to `inherit-parent` or `auto` to run subagents on your parent chat model. For a panel role the value is a comma-separated list, and one subagent runs per entry.

## Accept the verification offers, or don't

At the end of setup, `/setup-nstack` looks for a way to prove app behavior in your project, either a `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md).

Say yes and it writes a project-local `verify-<app>` skill (under `.agents/skills/verify-<app>/` or `.claude/skills/verify-<app>/`) that teaches agents to drive your app the way a user does. It proves the skill works once before handing it over. Say no and setup moves on. You can run `/create-verification-skill` yourself any time. [Verify and ship](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to nstack, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Then setup offers once to generate a formal verification skill with [`/create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md), unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it in depth.

After setup, run `node ~/Projects/nstack/scripts/nstack-sync.mjs apply` if you changed paths, then start a new chat. The model rule applies to new sessions.

## Keep the cost in check

nstack spends extra tokens only when you invoke it or spawn review panels. To spend fewer:

- Rerun `/setup-nstack` and pick a smaller reasoning budget or cheaper models. A strong model in the main chat with faster models in the code roles is a good split.
- Set a role to `auto` or `inherit-parent` so it runs on the chat's own model.
- Shorten a panel list. Each entry runs one subagent.
- Keep `/norb-mode` opt-in. Invoke it for non-trivial work, not small obvious edits.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/norb-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

`/norb-mode` matches the Feature playbook, works through the goal directly, and proves both outputs before reporting back. For trivial tasks, skip `/norb-mode` and work directly.

Next: [Route work through `/norb-mode`](./02-norb-mode.md).
