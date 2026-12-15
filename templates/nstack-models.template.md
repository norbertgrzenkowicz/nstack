# nstack model configuration, shared by Claude Code, opencode, and Antigravity.
# Single source of truth: ~/.config/nstack/nstack-models.md (linked into ~/.claude/rules/nstack-models.md and imported by Antigravity and opencode).
# Role values are logical aliases from the spawn table below. `inherit-parent` runs on the parent chat model.
# Supervision: deepseek drafts implementation; opus or neon reviews every deepseek diff or finding before commit or final report.
# Delegation is optional: handle focused work in one context; use these roles when parallelism, isolation, or independent review helps.
# Delegates do their scoped task and do not spawn nested subagents.
# schema: nstack-models/v1
# budget: small (medium)
#
# Spawn table. <effort> is the budget level adjusted per task difficulty (low, medium, high, xhigh). Bridge prompts start with `effort: <effort>`.
# | model    | what it is                  | Claude Code (Agent tool)                       | opencode (subagent tool)                 | Antigravity                                                       |
# | opus     | Claude Code Opus 5.5        | model: "opus", subagent_type as needed         | model: "claude-agent/opus"               | shell: ~/.claude/bin/ext-model claude-opus <effort> <prompt-file> |
# | deepseek | DeepSeek v4.1 Flash 1017    | subagent_type: "deepseek-flash", omit model    | model: "opencode-go/deepseek-v4.1-flash" | shell: ~/.claude/bin/ext-model deepseek-flash <effort> <prompt>   |
# | neon     | Antigravity Gemini 4 Neon   | subagent_type: "gemini-neon", omit model       | agent: "gemini-neon"                     | invoke_subagent or swarm add, model "gemini-4-neon-<effort>"      |
# | agy-opus | Antigravity Claude Opus 5.5 | subagent_type: "agy-opus", omit model          | agent: "agy-opus"                        | swarm add, model "claude-opus-5-5-<effort>" (cap at high)         |
# Run shell bridges as background shell jobs when fanning out. Start the command with ~/.claude/bin/ext-model.
feature, refactoring: deepseek
bug-fix: deepseek
perf-issue: deepseek
hillclimb: deepseek
hardest tasks: opus
judgment and prose: opus
zero-context reviewer: opus
architect runners: opus, neon
arena runners: opus, neon, deepseek
arena cross-judge pool: agy-opus, neon
swarm workers: deepseek
interrogate reviewers: agy-opus, neon, deepseek
