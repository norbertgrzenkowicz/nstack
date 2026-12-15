# Set up nstack

In this page you install nstack, sync its skills, agents, and model rules into your harnesses, pick your models, and run your first task. Setup is a few commands plus a short conversation. nstack runs across Claude Code, opencode, and Codex, with optional Antigravity and Cursor adapters.

## Install and sync

Clone the repository and install dependencies:

```bash
git clone <repository-url> nstack
cd nstack
bun install
```

Set the repository root for the current shell:

```bash
export NSTACK_DIR="$PWD"
```

Initialize the shared state directory, pull external git packs if desired, render shims for external packs, link skills, agents, and model rules into each harness, and audit the links:

```bash
node scripts/nstack-sync.mjs init
node scripts/nstack-sync.mjs update
node scripts/nstack-sync.mjs render
node scripts/nstack-sync.mjs apply
node scripts/nstack-sync.mjs doctor
```

`init` creates `~/.config/nstack/packs.json` and `~/.config/nstack/nstack-models.md`. `update` clones or pulls configured MIT git packs. `render` builds isolated read-only shims under `~/.config/nstack/shims/<pack-id>/`. `apply` enforces the ambient Tier-1 cap (`<= 15`) and links skills, agents (`~/.claude/agents`), and `nstack-models.md` into the enabled harnesses. `doctor` reports drift, duplicate names, and broken links.

`init` also prints the exact instructions to wire model rules into each harness. Add the printed rule line to `~/.claude/CLAUDE.md`, `~/.config/opencode/AGENTS.md`, and `~/.codex/AGENTS.md`. Pass `--with-antigravity` or `--with-cursor` only when you use those optional providers. See the harness adapters for [Claude Code](../harness/claude-code.md), [opencode](../harness/opencode.md), [Codex](../harness/codex.md), and optional [Antigravity](../harness/antigravity.md) and [Cursor](../harness/cursor.md).

## Pick your models

Run `/setup-nstack` in Claude Code, opencode, or Codex:

```text
/setup-nstack
```

[`/setup-nstack`](../../skills/setup-nstack/SKILL.md) detects the models and bridges available in your harness, asks for a reasoning budget, confirms each of the 12 active roles (implementation delegates, `hardest tasks`, `judgment and prose`, `zero-context reviewer`, `architect runners`, and the review panels), and writes `~/.config/nstack/nstack-models.md`. `nstack-models.md` maps logical aliases (`opus`, `deepseek`, `codex`, `neon`, `agy-opus`, `inherit-parent`) to each harness column in one shared spawn table, and `node scripts/nstack-sync.mjs apply` refreshes the linked rule across enabled harnesses after edits.

The default wiring keeps fast implementation workers on `opencode-go/deepseek-v4.1-flash` for the `deepseek` logical role. Frontier design, judgment, and review roles stay on models such as Opus 5.5, `gpt-5-codex`, or Gemini 4 Neon. Every diff from a `deepseek` worker gets reviewed by a frontier model before commit. The template in [`templates/nstack-models.template.md`](../../templates/nstack-models.template.md) documents the spawn table and the default roles.

You pick a reasoning budget once. `large` maps the hardest roles to `xhigh` reasoning, `medium` lowers each role one level, and `small` lowers each role two levels and spends fewer tokens. You only override what you care about. A role with no line in the file keeps the skill default. Set a role to `inherit-parent` or `auto` to reuse the chat model. For a panel role the value is a comma-separated list, and each entry runs one subagent. A rerun of `/setup-nstack` keeps your overrides and replaces old defaults it recognizes. To drop a pin, delete that role's line or delete the file first.

## Optional testing and verification setup

Two project helpers pay off early. Both are optional, and setup offers them once.

- **`/tear` for seeded property and model tests.** Run [`/tear`](../../skills/tear/SKILL.md) in a project with parsers, invariants, stateful services, or concurrent writes. It adds property tests for pure rules and seeded model tests that shrink failures to a minimal case and print an exact `tpbt1_` or `tpbt2_` replay token. The [verify and ship guide](./06-verify-and-ship.md#find-state-and-race-bugs-with-tear) covers the workflow. TypeScript model tests require Bun on `PATH` even in a Node project.
- **`/create-verification-skill` for a live surface driver.** At the end of setup, `/setup-nstack` looks for a project-local `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md). Say yes and it writes `.agents/skills/verify-<app>/` or `.claude/skills/verify-<app>/`, proves the skill once on your app, and hands it over. Say no and setup moves on. You can run `/create-verification-skill` yourself any time. The [verify and ship guide](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to nstack, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Setup also offers once to generate a formal verification skill with [`/create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md), unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it.

After setup, run `node "$NSTACK_DIR/scripts/nstack-sync.mjs" apply` if you changed paths, then start a new chat. The model rule applies to new sessions.

## Keep the cost in check

nstack spends extra tokens only when you invoke it or spawn review panels. To spend fewer:

- Rerun `/setup-nstack` and pick a smaller reasoning budget or cheaper models. A strong model in the main chat with fast, cheap workers in the implementation roles is a good split.
- Set a role to `auto` or `inherit-parent` so it runs on the chat's own model.
- Shorten a panel list. Each entry runs one subagent.
- Keep `/norb-mode` opt-in. Invoke it for non-trivial work, not small obvious edits.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/norb-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

`/norb-mode` matches the Feature playbook, works through the goal directly, and proves both outputs before reporting back. Because `/norb-mode` is opt-in, invoke it explicitly for tasks that need rigor in Claude Code, opencode, or Codex, and skip it for trivial edits. The [Skydive reference](./11-skydive-reference.md) explains how explicit invocation, fast workers, and pre-action pauses fit together. Plain conversation carries context between turns.

Next: [Route work through `/norb-mode`](./02-norb-mode.md).
