# nstack in opencode

Use this map when running `nstack` skills inside opencode, one of the three primary open-source providers alongside Claude Code and Codex.

## Tools

| Harness-neutral concept | opencode |
| --- | --- |
| Spawn a subagent (`Agent`, `Task`, `invoke_subagent`, `swarm`) | Native `subagent` tool with model or agent mappings from the opencode column of `nstack-models.md`. |
| Ask the operator (`AskUserQuestion`, `AskQuestion`) | Plain text questions in chat. |
| Track multi-step tasks (`TodoWrite`) | Built-in todo tool when available, or a short checklist in chat. |
| Invoke another skill | Read the skill's `SKILL.md` directly from `<state-dir>/shims/<pack-id>/<slug>/SKILL.md` or `$NSTACK_DIR/skills/<slug>/SKILL.md` so relative sibling links resolve. |
| Drive live apps for proof | Project `verify-*` skills first, then `rex` and `rex-mcp` for terminals and TUIs, `terminal-browser` or `browse` MCP for web UIs, and `hypruse` for Hyprland desktop GUIs. |

## Ambient exposure and permissions

- opencode ignores `disable-model-invocation: true` in `SKILL.md` frontmatter and also scans `~/.claude/skills/` and `~/.agents/skills/`.
- Manage Tier-2 suppression via `opencode.json` using `"permission": { "skill.<name>": "deny" }`, or keep only Tier-1 skill links in `~/.config/opencode/skills/` through the `tier1-only-symlink` exposure mode. Read Tier-2 skills directly by path when a playbook needs them.
- Keep `<state-dir>/nstack-models.md` in `instructions`. Load the full `norb-mode/SKILL.md` only on request.

## Optional workflow dispatch

With the `nstack-graphs` MCP server connected, append the absolute path to [graph-dispatch.md](../../skills/norb-mode/references/graph-dispatch.md) to the global [instructions array](https://opencode.ai/docs/instructions) in `~/.config/opencode/opencode.json(c)`. Existing configurations that point at [opencode-routing.md](../../skills/norb-mode/references/opencode-routing.md) keep working through the same shared policy. This gives the model dispatch guidance on every turn without installing a background monitor.

In Code Mode use `tools["nstack-graphs"]` for the MCP calls in the [workflow guide](../../skills/norb-mode/references/graphs.md). The initiating agent owns delivery. Follow the run in the same conversation, resolve recoverable failures and return the verified result.

## Commands

Run a scoped non-interactive task on the DeepSeek worker model with archived session history and automatic approval.

```bash
opencode run -m opencode-go/deepseek-v4.1-flash --archived --auto
```

Use this form for bounded implementation work. Keep interactive review and commits in a supervised session.

## Subagents and models

- Load role bindings from `<state-dir>/nstack-models.md`, linked at `~/.config/opencode/nstack-models.md`.
- Follow the opencode column of the spawn table (`opus` to `claude-agent/opus`, `deepseek` to `opencode-go/deepseek-v4.1-flash`, `codex` to `openai/gpt-5-codex`, `neon` to `agent: "gemini-neon"`, and `agy-opus` to `agent: "agy-opus"`). The shell bridge `ext-model` is not needed inside opencode.

## Paths

- Managed skills directory `~/.config/opencode/skills/`.
- Repository skills `$NSTACK_DIR/skills/` and sync CLI `$NSTACK_DIR/scripts/nstack-sync.mjs`.
- Global config and rules live in `~/.config/opencode/opencode.json` and `~/.config/opencode/AGENTS.md`.
