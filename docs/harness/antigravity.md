# nstack in Antigravity (optional)

Use this map when running `nstack` skills inside Antigravity (`agy`). Antigravity is an optional provider alongside the three primary open-source providers Claude Code, opencode, and Codex.

## Tools

| Harness-neutral concept | Antigravity |
| --- | --- |
| Spawn a subagent (`Agent`, `Task`, or `subagent`) | `invoke_subagent` (inheriting the Gemini model) for routine delegation, `swarm` (`action: "add"`) only when an active `/swarm` session or model-table seat calls for it, and `~/.claude/bin/ext-model <model> <effort> <prompt-file>` run as a background shell job for external vendor models. |
| Ask the operator (`AskUserQuestion`, `AskQuestion`) | `ask_question` for structured multiple-choice forks, or plain text for quick yes or no questions. |
| Track multi-step tasks (`TodoWrite`) | `update_steps` for ordered checklists of 3 to 12 steps. |
| Invoke another skill | `read_file` on the target `SKILL.md` from `$NSTACK_DIR/skills/<slug>/SKILL.md` or from `<state-dir>/shims/<pack-id>/<slug>/SKILL.md`. Do not assume a Tier-2 skill with `disable-model-invocation: true` appears in the ambient catalog. |
| Drive live apps for proof | Project `verify-*` skills first, then `rex` and `rex-mcp` for terminals and TUIs, `terminal-browser` or Playwright for web UIs, and `hypruse` for Hyprland desktop GUIs. |
| Schedule recurring wakes | `schedule` tool (`DurationSeconds` or `CronExpression`). |

## Optional workflow dispatch

The initiating agent owns delivery. Follow the run in the same conversation, resolve recoverable failures and return the verified result.

With `nstack-graphs` connected, import the [shared policy](../../skills/norb-mode/references/graph-dispatch.md) or [shared rules](../../skills/norb-mode/references/graphs.md) in `~/.gemini/AGENTS.md`.

## Subagents and models

- Load role bindings from `<state-dir>/nstack-models.md`, imported in `~/.gemini/AGENTS.md`.
- Follow the Antigravity column of the spawn table (`neon` to `gemini-4-neon-<effort>`, `agy-opus` to `claude-opus-5-5-<effort>`, and `opus`, `deepseek`, and `codex` to `~/.claude/bin/ext-model`).
- Respect active session quota constraints. When external vendor bridges are unavailable, note the single-vendor review honestly.

## Paths

- Primary managed skills directory `~/.gemini/config/skills/`.
- Antigravity also scans `~/.gemini/skills/`, `~/.agents/skills/`, and `~/.gemini/config/plugins/*/skills/`. Keep `nstack-sync.mjs doctor` green across all of them so skills do not double-load.
- Repository skills `$NSTACK_DIR/skills/` and sync CLI `$NSTACK_DIR/scripts/nstack-sync.mjs`.
- Global rules entrypoint `~/.gemini/AGENTS.md`, which imports `nstack-models.md`. Keep `norb-mode` opt-in rather than always-on for trivial turns.
- Session transcripts live in `~/.gemini/antigravity-cli/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`. Read only the active conversation folder.
