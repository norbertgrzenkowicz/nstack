# Set up nstack

In this page you install nstack, sync its skills into your harness, pick your models, and run your first task. Setup is a few commands plus a short conversation. nstack runs across Claude Code, opencode, and Codex.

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

Initialize the shared state directory, render shims for external packs, link skills into each harness, and audit the links:

```bash
node scripts/nstack-sync.mjs init
node scripts/nstack-sync.mjs render
node scripts/nstack-sync.mjs apply
node scripts/nstack-sync.mjs doctor
```

`init` creates `~/.config/nstack/packs.json` and `~/.config/nstack/nstack-models.md`. `render` builds isolated shims under `~/.config/nstack/shims/`. `apply` links skills into the Claude Code, opencode, and Codex skill directories. `doctor` reports drift, duplicate names, and broken links.

`init` also prints the exact instructions to wire model rules into each harness. Add the printed rule line to `~/.claude/CLAUDE.md`, `~/.config/opencode/AGENTS.md`, and `~/.codex/AGENTS.md`. Pass `--with-antigravity` or `--with-cursor` only when you use those optional providers. The [Claude Code](../harness/claude-code.md), [opencode](../harness/opencode.md), and [Codex](../harness/codex.md) adapters cover harness-specific paths and tools.

## Pick your models

Run `/setup-nstack` in Claude Code, opencode, or Codex:

```text
/setup-nstack
```

[`/setup-nstack`](../../skills/setup-nstack/SKILL.md) detects the models you have access to, asks for a reasoning budget, shows each of the 12 roles, and writes `~/.config/nstack/nstack-models.md`. The model rule linked in the setup step points each harness at that single file. A rerun of `node scripts/nstack-sync.mjs apply` refreshes the linked rule after edits.

The default wiring keeps fast implementation workers on `opencode-go/deepseek-v4.1-flash` for the `deepseek` logical role. Frontier design, judgment, and review roles stay on models such as Opus 5.5, `gpt-5-codex`, or Gemini 4 Neon. Every diff from a `deepseek` worker gets reviewed by a frontier model before commit. The template in [`templates/nstack-models.template.md`](../../templates/nstack-models.template.md) documents the spawn table and the default roles.

You pick a reasoning budget once. `large` maps the hardest roles to `xhigh` reasoning, `medium` lowers each role one level, and `small` lowers each role two levels and spends fewer tokens. You only override what you care about. A role with no line in the file keeps the skill default. Set a role to `inherit-parent` or `auto` to reuse the chat model. For a panel role the value is a list, and each entry runs one subagent. A rerun of `/setup-nstack` keeps your overrides and replaces old defaults it recognizes. To drop a pin, delete that role's line or delete the file first.

## Optional testing and verification setup

Two project helpers pay off early. Both are optional, and setup offers them once.

- **`/tear` for seeded property and model tests.** Run [`/tear`](../../skills/tear/SKILL.md) in a project with parsers, invariants, stateful services, or concurrent writes. It adds property tests for pure rules and seeded model tests that shrink failures to a minimal case and print an exact `tpbt1_` or `tpbt2_` replay token. The [verify and ship guide](./06-verify-and-ship.md#find-state-and-race-bugs-with-tear) covers the workflow. TypeScript model tests require Bun on `PATH` even in a Node project.
- **`/create-verification-skill` for a live surface driver.** At the end of setup, `/setup-nstack` looks for a project-local `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md). Say yes and it writes `.agents/skills/verify-<app>/` or `.claude/skills/verify-<app>/`, proves the skill once on your app, and hands it over. Say no and setup moves on. You can run `/create-verification-skill` yourself any time. The [verify and ship guide](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to nstack, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Setup also offers once to generate a formal verification skill with [`/create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md), unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it.

After setup, start a new chat. The model rule applies to new sessions.

## Keep the cost in check

nstack spends extra tokens on subagents and review panels. That is the price of the rigor. To spend fewer:

- Rerun `/setup-nstack` and pick a smaller reasoning budget or cheaper models. A strong model in the main chat with fast, cheap workers in the implementation roles is a good split.
- Set a role to `auto` or `inherit-parent` so it runs on the chat's own model.
- Shorten a panel list. Each entry runs one subagent.
- Save `/norb-mode` for work that needs rigor. A small, obvious edit doesn't.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/norb-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

Watch the todo list. Its first items are the matched playbook's steps copied in, the Feature playbook for this prompt.

From here you can type normal follow-ups. `/norb-mode` is opt-in, so invoke it explicitly for each task that needs rigor in Claude Code, opencode, or Codex. The [Skydive reference](./11-skydive-reference.md) explains how explicit invocation, fast workers, and pre-action pauses fit together. Plain conversation carries context between turns.

Next: [Route work through `/norb-mode`](./02-norb-mode.md).
