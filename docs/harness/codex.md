# nstack in Codex

Use this map when running `nstack` skills inside OpenAI Codex. Read it once per session when tool or path conventions differ.

## Tools

| Harness-neutral concept | Codex |
| --- | --- |
| Spawn a subagent (`Agent`, `Task`, `invoke_subagent`, `swarm`, `subagent`) | `codex exec` for an isolated non-interactive run, or `codex agents` to list and manage running agent sessions. Use the shell bridge `ext-model` only when a logical model is not configured in Codex. |
| Ask the operator (`AskUserQuestion`, `AskQuestion`) | Ask a short plain text question in an interactive session. In `codex exec`, state the assumption and continue. |
| Track multi-step tasks (`TodoWrite`) | Keep a short ordered checklist in the plan and update it as steps complete. |
| Invoke another skill | Read the target `SKILL.md` directly by path from `$NSTACK_DIR/skills/<slug>/SKILL.md` or from `<state-dir>/shims/<pack-id>/<slug>/SKILL.md`. |
| Drive live apps for proof | Project `verify-*` skills first, then `rex` and `rex-mcp` for terminals and TUIs, `terminal-browser` or Playwright for web UIs, and `hypruse` for Hyprland desktop GUIs. |
| Verify code and diffs | `codex review` for a diff review, and `tear` for executable behavior checks. |

## Skills discovery and exposure

- Codex discovers global skills in `~/.codex/skills/` and shared skills in `~/.agents/skills/`. Keep only one copy of a skill name across both directories so Codex does not load duplicates.
- `nstack-sync.mjs` uses `tier1-only-symlink` exposure for Codex because Codex has no `disable-model-invocation` flag. Only Tier-1 ambient skills are symlinked into `~/.codex/skills/`.
- Tier-2 skills stay in the source tree and in `<state-dir>/shims/<pack-id>/<slug>/SKILL.md`. Read them directly by path when a Tier-1 orchestrator or playbook calls for them.
- `nstack-sync.mjs doctor` audits `~/.codex/skills/` and `~/.agents/skills/` for broken symlinks and duplicate skill names.

## Instructions and configuration

- Global instructions live in `~/.codex/AGENTS.md`. Add one line that points to `~/.codex/nstack-models.md` for role model bindings.
- `~/.codex/config.toml` holds Codex CLI settings such as model choice, project trust, and approval policy. Keep skill discovery paths out of it because Codex reads the skill directories directly.
- Link `~/.codex/nstack-models.md` to `<state-dir>/nstack-models.md` so every Codex session reads the same spawn table.

## Optional workflow dispatch

The initiating agent owns delivery. Follow the run in the same conversation, resolve recoverable failures and return the verified result.

With `nstack-graphs` connected, load the [shared policy](../../skills/norb-mode/references/graph-dispatch.md) through [shared rules](../../skills/norb-mode/references/graphs.md). Edit `<state-dir>/global-rules.md` and sync. The next sync overwrites edits to a generated `~/.codex/AGENTS.md`.

## Commands

- `codex` starts an interactive session.
- `codex exec` runs one non-interactive prompt and exits. Use it for scripted delegation and repeatable checks.
- `codex agents` lists and manages agent sessions from the CLI.
- `codex review` reviews the current working tree or diff.

## Subagents and models

- Load role bindings from `~/.codex/nstack-models.md`.
- Follow the Codex column of the spawn table. The logical `codex` model maps to `gpt-5-codex` through `codex exec --model gpt-5-codex`.
- Other vendor logical models map to `~/.claude/bin/ext-model <model> <effort> <prompt-file>` run as a background shell job when they are not configured natively in Codex.
- Keep `deepseek` on implementation roles and have `opus`, `codex`, or `neon` review every diff before commit.

## Paths and transcripts

- Repository skills live in `$NSTACK_DIR/skills/` and the sync CLI lives in `$NSTACK_DIR/scripts/nstack-sync.mjs`.
- Managed skill links live in `~/.codex/skills/`. Shared audit path `~/.agents/skills/` may also hold user skills.
- Global instructions and config live in `~/.codex/AGENTS.md` and `~/.codex/config.toml`.
- Session transcripts live under `~/.codex/sessions/`. Read only the session files that match the active workspace.

## Verification

- Use `tear` for behavior tests on sync and workflow changes. Run `bun test tests/` and `bunx tear test tests/nstack-sync.tear.ts --runs 100`, then replay any failure token with `--replay <token> --twice`.
- Run `node "$NSTACK_DIR/scripts/check-nstack.mjs"` before finishing a repository change.
- Run `nstack-sync.mjs render`, `apply`, and `doctor` against a temporary `--state-dir` and a temporary `HOME` when changing sync logic.
- Keep `norb-mode` opt-in through an explicit skill invocation rather than loading it unconditionally in `~/.codex/AGENTS.md`.
