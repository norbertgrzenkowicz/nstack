# nstack in opencode

Use this map when running `nstack` skills inside opencode.

## Tools

| Harness-neutral concept | opencode |
| --- | --- |
| Spawn a subagent (`Agent`, `Task`, `invoke_subagent`, `swarm`) | Native `subagent` tool with model or agent mappings from the opencode column of `nstack-models.md`. |
| Ask the operator (`AskUserQuestion`, `AskQuestion`) | Plain text questions in chat. |
| Track multi-step tasks (`TodoWrite`) | Built-in todo tool when available, or a short checklist in chat. |
| Invoke another skill | Read the skill's `SKILL.md` directly from `~/.config/nstack/shims/<pack-id>/<slug>/SKILL.md` or `~/Projects/nstack/skills/<slug>/SKILL.md` so relative sibling links resolve. |
| Drive live apps for proof | Project `verify-*` skills first, then `rex` and `rex-mcp` for terminals and TUIs, `terminal-browser` or `browse` MCP for web UIs, and `hypruse` for Hyprland desktop GUIs. |

## Ambient exposure and permissions

- OpenCode ignores `disable-model-invocation: true` in `SKILL.md` frontmatter and also scans `~/.claude/skills/` and `~/.agents/skills/`.
- Manage Tier-2 suppression via `opencode.json` (`"permission": { "skill.<name>": "deny" }` or limiting symlinks in `~/.config/opencode/skills/` to Tier-1 skills) while reading Tier-2 skills directly by path when a playbook needs them.
- Keep `~/.config/opencode/opencode.json` `instructions` pointed at `~/.config/nstack/nstack-models.md` only. Do not load `norb-mode/SKILL.md` unconditionally on trivial turns.

## Subagents and models

- Load role bindings from `~/.config/nstack/nstack-models.md`.
- Follow the opencode column of the spawn table (`opus` -> `claude-agent/opus`, `deepseek` -> `opencode-go/deepseek-v4.1-flash`, `neon` -> `agent: "gemini-neon"`, `agy-opus` -> `agent: "agy-opus"`). Shell bridge `ext-model` is not needed inside opencode.

## Paths

- Skills directory: `~/.config/opencode/skills/`.
- Global config and rules: `~/.config/opencode/opencode.json` and `~/.config/opencode/AGENTS.md`.
