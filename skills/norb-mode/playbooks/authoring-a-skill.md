### Authoring or modifying a skill

**Goal.** Write or edit a concise, high-signal `SKILL.md` that changes agent decisions without adding fluff or dead instructions.

**Why.** Extra prose dilutes attention, triggers premature completion, and drifts from reality. Structural checks (lints, types, tests) beat text reminders.

**Guidance.**
- Apply `writing-for-agents` (progressive disclosure, context pointers, clear completion criteria, leading words) and `no-prose` (encode enforceable rules in scripts/lints first, delete dead text).
- State the goal, the reasons behind non-obvious choices, and one clear completion check. Avoid ALL-CAPS boosters (`IMPORTANT`, `MUST`, `NEVER`, `ALWAYS`), scripted reasoning prompts, mandatory subagent mandates, and rigid numbered lists where order does not matter.
- Keep frontmatter `name` identical to the folder name (kebab-case, at most 64 chars). Set `disable-model-invocation: true` unless the skill is a genuine ambient trigger.
- Point to existing files or sibling skills by path instead of restating them.

**Completion criteria.**
- Frontmatter parses cleanly, every relative link and `#anchor` resolves, `check-nstack.mjs` passes (if editing `nstack`), and structural scripts or eval cases run green when applicable.

**Reply:** summary of the skill, key choices, and validation result.
