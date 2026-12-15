# nstack in Antigravity

Use this map when running `nstack` skills inside Antigravity (`agy`).

## Tools

| Harness-neutral concept | Antigravity |
| --- | --- |
| Spawn a subagent (`Agent`, `Task`, or `subagent`) | `invoke_subagent` (inheriting the Gemini model) for routine delegation, `swarm` (`action: "add"`) only when an active `/swarm` session or model-table seat calls for it, and `~/.claude/bin/ext-model <model> <effort> <prompt-file>` run as a background shell job for external vendor models. |
| Ask the operator (`AskUserQuestion`, `AskQuestion`) | `ask_question` for structured multiple-choice forks, or plain text for quick yes or no questions. |
| Track multi-step tasks (`TodoWrite`) | `update_steps` for ordered checklists of 3 to 12 steps. |
| Invoke another skill | `read_file` on the target `SKILL.md` directly. Do not assume a Tier-2 skill with `disable-model-invocation: true` appears in the ambient catalog. |
| Drive live apps for proof | Project `verify-*` skills first, then `rex` and `rex-mcp` for terminals and TUIs, `terminal-browser` or Playwright for web UIs, and `hypruse` for Hyprland desktop GUIs. |
| Schedule recurring wakes | `schedule` tool (`DurationSeconds` or `CronExpression`). |

## Subagents and models

- Load role bindings from `~/.config/nstack/nstack-models.md` (imported in `~/.gemini/AGENTS.md`).
- Follow the Antigravity column of the spawn table (`neon` -> `gemini-4-neon-<effort>`, `agy-opus` -> `claude-opus-5-5-<effort>`, `opus` and `deepseek` -> `~/.claude/bin/ext-model`).
- Respect active session quota constraints (for example Gemini-only runs omit unavailable external vendor bridges and note the single-vendor review honestly).

## Paths

- Primary managed skills directory: `~/.gemini/config/skills/`.
- Antigravity also scans `~/.gemini/skills/`, `~/.agents/skills/`, and `~/.gemini/config/plugins/*/skills/`. Keep `nstack-sync doctor` green across all four directories so skills do not double-load.
- Global rules entrypoint: `~/.gemini/AGENTS.md` (imports `nstack-models.md`; keep `norb-mode` opt-in rather than always-on for trivial turns).
- Session transcripts: `~/.gemini/antigravity-cli/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`. Read only the active conversation folder.
