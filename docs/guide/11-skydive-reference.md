# OpenAI Skydive design reference

OpenAI announced Skydive on December 14, 2026 in its [launch thread](https://x.com/OpenAI/status/2132557293476823050) and [launch post](https://openai.com/index/meet-skydive/). Skydive presents a human-directed execution model where fast agents do the work, show continuous progress, and stay easy to steer or stop. nstack borrows five concrete design principles from that launch and maps each one to files and commands in this repository.

## 1. Human directs, fast agents execute

A frontier model designs the architecture, sets the plan, and reviews results. Fast workers implement isolated units inside that direction. The human keeps the product and priority calls.

In nstack, the shared model file `~/.config/nstack/nstack-models.md` carries a spawn table across providers. The template at [`templates/nstack-models.template.md`](../../templates/nstack-models.template.md) assigns implementation roles such as `feature, refactoring`, `bug-fix`, `perf-issue`, and `swarm workers` to the logical `deepseek` worker. The worker runs on `opencode-go/deepseek-v4.1-flash` through opencode, as documented in [`docs/harness/opencode.md`](../harness/opencode.md) and the command below.

```bash
opencode run -m opencode-go/deepseek-v4.1-flash --archived --auto
```

Frontier roles such as `hardest tasks`, `judgment and prose`, `architect runners`, and `zero-context reviewer` stay on models such as Opus 5.5, `gpt-5-codex`, or Gemini 4 Neon. [`skills/setup-nstack/SKILL.md`](../../skills/setup-nstack/SKILL.md) writes the configuration, and [`skills/norb-mode/SKILL.md`](../../skills/norb-mode/SKILL.md) requires a frontier review of every `deepseek` diff before commit. [`agents/norb-agent.md`](../../agents/norb-agent.md) gives parallel workers a narrow, scoped brief.

## 2. Continuous verification over slow polling

Skydive favors fast, continuous feedback from real execution over long wait-and-check cycles. A unit should prove itself with deterministic evidence while it runs, not after a human stops to inspect every intermediate state.

nstack replaces slow ceremony with three deterministic layers:

- **Repository gates.** `node scripts/check-nstack.mjs` validates links, skill frontmatter, playbook and agent counts, context budgets, harness parity, and license and privacy boundaries. It runs in seconds and needs no human in the loop.
- **Seeded property and model tests with `tear`.** `bun run test:pbt` runs property tests against the sync core, and `bun run test:tear` runs seeded model tests over real sync operations. Each run generates hundreds of inputs or action sequences, shrinks a failure to a minimal case, and prints an exact `tpbt1_` or `tpbt2_` replay token. Replaying with `--twice` confirms the failure is deterministic. See [`skills/tear/SKILL.md`](../../skills/tear/SKILL.md) and [`tests/nstack-sync.tear.ts`](../../tests/nstack-sync.tear.ts).
- **Live surface drivers.** Project `verify-*` skills, `rex` for terminals and TUIs, and `terminal-browser` for web UIs drive the real app the way a user does. [`skills/create-verification-skill/SKILL.md`](../../skills/create-verification-skill/SKILL.md) generates the project driver when one is missing. [`docs/guide/06-verify-and-ship.md`](./06-verify-and-ship.md) covers the full workflow.

The proof commands live in [`package.json`](../../package.json). `bun run test:all` runs the static gate, typecheck, unit tests, property tests, and model tests together.

## 3. Live visibility, steerability, and interruptibility

A human can direct a run only when the run stays visible. Small units, readable decision records, and inspectable steps let the operator redirect or stop work mid-flight instead of waiting for a large final report.

nstack keeps work visible through four mechanisms:

- **Small verifiable commits.** [`skills/principle-sequence-verifiable-units/SKILL.md`](../../skills/principle-sequence-verifiable-units/SKILL.md) breaks multi-step work into units that each end in a check. One unit is easier to redirect than a large uncommitted branch.
- **Decision trails.** `show-me-your-work` keeps a TSV log of decisions, evidence, and open questions during long or unattended runs. See [`skills/show-me-your-work/SKILL.md`](../../skills/show-me-your-work/SKILL.md).
- **Inspectable model steps.** `tear test --record DIR` saves each model step, and `tear view DIR` shows the sequence that led to a failure. The replay token points at the exact minimal path.
- **Clean pause points.** [`skills/norb-mode/playbooks/pause-safely.md`](../../skills/norb-mode/playbooks/pause-safely.md) records state so another session can pick up without re-deriving work. [`skills/norb-mode/playbooks/session-pickup.md`](../../skills/norb-mode/playbooks/session-pickup.md) reads that trail and resumes.

Isolated `git worktree` checkouts keep parallel units from stomping each other. [`docs/guide/02-norb-mode.md`](./02-norb-mode.md) shows the worktree workflow across Claude Code, opencode, and Codex.

## 4. Pre-action safety pauses and privacy hygiene

Speed stops at an irreversible boundary. A fast agent may draft, render, test, and prepare freely, but external actions that spend money, publish, deploy, or delete user state need explicit approval.

nstack encodes this in [`skills/principle-separate-create-and-publish/SKILL.md`](../../skills/principle-separate-create-and-publish/SKILL.md) and [`skills/norb-mode/references/claims-and-gates.md`](../../skills/norb-mode/references/claims-and-gates.md). Reversible drafts finish end to end and appear once for review. Irreversible steps pause with the exact artifact path, checksum or commit, target, and rollback plan. The Autonomy and boundaries section of [`skills/norb-mode/SKILL.md`](../../skills/norb-mode/SKILL.md) lists the actions that always pause, including force-pushes, production deploys, public releases, paid spend, social publishes, data deletion, and external messages.

Every change passes deterministic gates before commit. `node scripts/check-nstack.mjs` enforces the repository contract, including Gate 9, which fails if private workstation paths, private project names, or personal transcripts reappear in tracked files. [`skills/recall/SKILL.md`](../../skills/recall/SKILL.md) names harness transcript locations and asks agents to sanitize private context before any public output.

## 5. Explicit speed tiers and honest limitations

Skydive separates fast execution from deliberate design and review, and it states what each mode can and cannot do. Speed tiers should match task difficulty rather than hiding a cost or capability tradeoff.

nstack exposes three reasoning budgets in `~/.config/nstack/nstack-models.md`. `large` maps the hardest roles to `xhigh` reasoning, `medium` lowers each role one level, and `small` lowers each role two levels. [`skills/setup-nstack/SKILL.md`](../../skills/setup-nstack/SKILL.md) records the choice, and the user can override any role or set it to `inherit-parent` or `auto`.

The project states provider limits up front in [`README.md`](../../README.md) and the harness adapters.

- opencode and Codex ignore frontmatter `disable-model-invocation: true`, so `nstack-sync` defaults them to `tier1-only-symlink` exposure with direct path reads for Tier 2 skills.
- TypeScript `tear` model tests require Bun on `PATH`.
- Live UI verification requires a project driver such as a `verify-*` skill.
- External provider bridges such as `~/.claude/bin/ext-model` depend on locally installed tools and entitlements.

These limits are part of the design, not a footnote. Stating them keeps the speed tier honest and lets the operator pick the right harness for the task.
