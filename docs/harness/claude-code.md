# nstack in Claude Code

Use this map when running `nstack` skills inside Claude Code. Read it once per session when tool or path conventions differ.

## Tools

| Harness-neutral concept | Claude Code |
| --- | --- |
| Spawn a subagent (`Task` or `subagent`) | `Agent` tool. Use `isolation: "worktree"` for isolated git edits. |
| Ask the operator (`AskQuestion`) | `AskUserQuestion`. In headless `-p` mode, ask in plain text. |
| Track multi-step tasks | `TodoWrite` when available, or keep a concise list in replies. |
| Invoke another skill | `Read` the skill's `SKILL.md` directly. Claude Code's `Skill` tool refuses skills with `disable-model-invocation: true`, including Tier-2 siblings called by Tier-1 orchestrators (`better-interface`, `emil-design-eng`). |
| Drive live apps for proof | Project `verify-*` skills first, then `rex` and `rex-mcp` for terminals and TUIs, `terminal-browser` or Playwright for web UIs, and `hypruse` for Hyprland desktop GUIs. |
| Schedule recurring wakes | `CronCreate` or built-in loop controls when available. |

## Subagents and models

- Load role bindings from `~/.claude/rules/nstack-models.md` (symlinked from `~/.config/nstack/nstack-models.md`).
- Use the Claude Code column of the spawn table (`opus` -> `model: "opus"`, `deepseek` -> `subagent_type: "deepseek-flash"`, `neon` -> `subagent_type: "gemini-neon"`, `agy-opus` -> `subagent_type: "agy-opus"`).
- Antigravity-only spawn primitives (`swarm`, `invoke_subagent`, `ext-model`) map back to the Claude Code `Agent` column.
- `norb-agent`, `adversarial-reviewer`, and `comment-sicko` live in `~/.claude/agents/`.

## Paths

- Skills directory: `~/.claude/skills/` (project-local skills in `.claude/skills/` or `.agents/skills/`).
- Model rule: `~/.claude/rules/nstack-models.md`.
- Session transcripts: `~/.claude/projects/<slug>/<session>.jsonl` where `<slug>` replaces `/` and `.` with `-` (keeping the leading `-`). Subagent transcripts live in `<session>/subagents/`. Read only the active workspace folder.
- `norb-mode` is opt-in via `/norb-mode` for non-trivial work, not loaded unconditionally in `CLAUDE.md`.
