# nstack in Claude Code

Use this map when running `nstack` skills inside Claude Code, one of the three primary open-source providers alongside opencode and Codex. Read it once per session when tool or path conventions differ.

## Tools

| Harness-neutral concept | Claude Code |
| --- | --- |
| Spawn a subagent (`Task` or `subagent`) | `Agent` tool. Use `isolation: "worktree"` for isolated git edits. |
| Ask the operator (`AskQuestion`) | `AskUserQuestion`. In headless `-p` mode, ask in plain text. |
| Track multi-step tasks | `TodoWrite` when available, or keep a concise list in replies. |
| Invoke another skill | `Read` the skill's `SKILL.md` directly from `$NSTACK_DIR/skills/<slug>/SKILL.md` or from `<state-dir>/shims/<pack-id>/<slug>/SKILL.md`. Claude Code's `Skill` tool refuses skills with `disable-model-invocation: true`, including Tier-2 siblings called by Tier-1 orchestrators (`emil-design-eng`). |
| Drive live apps for proof | Project `verify-*` skills first, then `rex` and `rex-mcp` for terminals and TUIs, `terminal-browser` or Playwright for web UIs, and `hypruse` for Hyprland desktop GUIs. |
| Schedule recurring wakes | `CronCreate` or built-in loop controls when available. |

## Subagents and models

- Load role bindings from `~/.claude/rules/nstack-models.md`, which links to `<state-dir>/nstack-models.md`.
- Use the Claude Code column of the spawn table (`opus` to `model: "opus"`, `deepseek` to `subagent_type: "deepseek-flash"`, `codex` to `subagent_type: "codex"`, `neon` to `subagent_type: "gemini-neon"`, and `agy-opus` to `subagent_type: "agy-opus"`).
- Codex and Antigravity spawn primitives (`swarm`, `invoke_subagent`, `ext-model`) map back to the Claude Code `Agent` column.
- `norb-agent`, `adversarial-reviewer`, and `comment-sicko` live in `~/.claude/agents/`.

## Optional workflow dispatch

The initiating agent owns delivery. Follow the run in the same conversation, resolve recoverable failures and return the verified result.

With `nstack-graphs` connected, import the [shared policy](../../skills/norb-mode/references/graph-dispatch.md) in `~/.claude/CLAUDE.md` using `@` and its absolute path, or use the [shared rules setup](../../skills/norb-mode/references/graphs.md).

## Paths

- Managed skills directory `~/.claude/skills/`, with project-local skills in `.claude/skills/` or `.agents/skills/`.
- Model rule `~/.claude/rules/nstack-models.md`.
- Repository skills `$NSTACK_DIR/skills/` and sync CLI `$NSTACK_DIR/scripts/nstack-sync.mjs`.
- Session transcripts live in `~/.claude/projects/<slug>/<session>.jsonl`, where `<slug>` replaces `/` and `.` with `-` while keeping the leading `-`. Subagent transcripts live in `<session>/subagents/`. Read only the active workspace folder.
- `norb-mode` is opt-in via `/norb-mode` for non-trivial work, not loaded unconditionally in `CLAUDE.md`.
