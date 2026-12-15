# nstack

Personal multi-domain skill pack, principles, and playbooks for Norbert across engineering, release engineering, writing articles, video and YouTube production, design and UI craft, marketing, and entrepreneurship.

Forked from Lauren Tan's `pstack` (`cursor/plugins` commit `ff7fef5`, `v0.15.51`, MIT) and extended with curated MIT primitives from Matt Pocock's `mattpocock/skills` (`dc4eb4d7`, MIT) plus Norbert's own workflows. See [LICENSE](./LICENSE) and [NOTICE.md](./NOTICE.md).

## How to use it

- **Opt-in rigor.** Invoke `/norb-mode` for non-trivial work that benefits from clear playbooks, principles, and real verification. Skip it on trivial turns so simple requests stay fast.
- **One shared model config.** Run `/setup-nstack` to configure `~/.config/nstack/nstack-models.md` across Claude Code, Antigravity, and opencode (12 active roles plus a 3-harness spawn table).
- **External packs stay external.** Actively maintained packs (`emilkowalski/skills`, `jakubkrehel/skills`, cherry-picked MIT `marketingskills`, Obsidian, Omarchy, Rex, and project-local video pipelines) sync through `~/.config/nstack/packs.json` and `scripts/nstack-sync.mjs` with per-pack isolated shims and a 15-skill ambient exposure cap.
- **Harness adapters.** See [Claude Code](./docs/harness/claude-code.md), [Antigravity](./docs/harness/antigravity.md), [opencode](./docs/harness/opencode.md), and optional [Cursor](./docs/harness/cursor.md).
- **Guides.** See [the guide index](./docs/guide/README.md).

## Commands

```bash
node scripts/check-nstack.mjs                # validate repo links, counts, spec, and brand hygiene
node scripts/nstack-sync.mjs render --dry-run
node scripts/nstack-sync.mjs apply --dry-run
node scripts/nstack-sync.mjs doctor
```

## Agents (3)

| Agent | Purpose |
| --- | --- |
| [`norb-agent`](./agents/norb-agent.md) | Optional scoped delegate for parallel or isolated `norb-mode` work |
| [`adversarial-reviewer`](./agents/adversarial-reviewer.md) | Zero-context cross-model critic for articles, video packages, campaigns, offers, and releases |
| [`comment-sicko`](./agents/comment-sicko.md) | Comment deleter paired with `/no-comments` |

## Playbooks (28)

Playbooks live inside [`skills/norb-mode/playbooks/`](./skills/norb-mode/SKILL.md) and route by domain.

### Core and cross-domain (9)
- [Investigation](./skills/norb-mode/playbooks/investigation.md)
- [Prototype](./skills/norb-mode/playbooks/prototype.md)
- [Eval](./skills/norb-mode/playbooks/eval.md)
- [Hillclimb](./skills/norb-mode/playbooks/hillclimb.md)
- [Autonomous run](./skills/norb-mode/playbooks/autonomous-run.md)
- [Multi-phase plan](./skills/norb-mode/playbooks/multi-phase-plan.md)
- [Pause safely](./skills/norb-mode/playbooks/pause-safely.md)
- [Session pickup](./skills/norb-mode/playbooks/session-pickup.md)
- [Authoring a skill](./skills/norb-mode/playbooks/authoring-a-skill.md)

### Engineering and release engineering (13)
- [Feature](./skills/norb-mode/playbooks/feature.md)
- [Bug fix](./skills/norb-mode/playbooks/bug-fix.md)
- [Refactoring](./skills/norb-mode/playbooks/refactoring.md)
- [Perf issue](./skills/norb-mode/playbooks/perf-issue.md)
- [Runtime forensics](./skills/norb-mode/playbooks/runtime-forensics.md)
- [Trace forensics](./skills/norb-mode/playbooks/trace-forensics.md)
- [Release cut](./skills/norb-mode/playbooks/release-cut.md)
- [Opening a PR](./skills/norb-mode/playbooks/opening-a-pr.md)
- [Babysit](./skills/norb-mode/playbooks/babysit.md)
- [Shipping](./skills/norb-mode/playbooks/shipping.md)
- [Autopilot-full](./skills/norb-mode/playbooks/autopilot-full.md)
- [Autopilot-stack](./skills/norb-mode/playbooks/autopilot-stack.md)
- [Worktree cleanup](./skills/norb-mode/playbooks/worktree-cleanup.md)

### Writing, video, design, marketing, and entrepreneurship (6)
- [Writing an article](./skills/norb-mode/playbooks/writing-article.md)
- [Video and YouTube production](./skills/norb-mode/playbooks/video-production.md)
- [Design and UI craft](./skills/norb-mode/playbooks/design-ui.md)
- [Visual parity](./skills/norb-mode/playbooks/visual-parity.md)
- [Marketing and growth campaign](./skills/norb-mode/playbooks/marketing-campaign.md)
- [Venture bet](./skills/norb-mode/playbooks/venture-bet.md)

## Skills (75: 49 commands and 26 principles)

### Core workflow, alignment, and meta (20)
- [`norb-mode`](./skills/norb-mode/SKILL.md)
- [`norb-help`](./skills/norb-help/SKILL.md)
- [`setup-nstack`](./skills/setup-nstack/SKILL.md)
- [`figure-it-out`](./skills/figure-it-out/SKILL.md)
- [`in-your-own-words`](./skills/in-your-own-words/SKILL.md)
- [`sharpen`](./skills/sharpen/SKILL.md)
- [`reframe`](./skills/reframe/SKILL.md)
- [`grilling`](./skills/grilling/SKILL.md)
- [`grill-me`](./skills/grill-me/SKILL.md)
- [`grill-with-docs`](./skills/grill-with-docs/SKILL.md)
- [`to-questionnaire`](./skills/to-questionnaire/SKILL.md)
- [`arena`](./skills/arena/SKILL.md)
- [`swarm`](./skills/swarm/SKILL.md)
- [`interrogate`](./skills/interrogate/SKILL.md)
- [`recall`](./skills/recall/SKILL.md)
- [`ketchup`](./skills/ketchup/SKILL.md)
- [`ketchup-video`](./skills/ketchup-video/SKILL.md)
- [`bruhh`](./skills/bruhh/SKILL.md)
- [`show-me-your-work`](./skills/show-me-your-work/SKILL.md)
- [`reflect`](./skills/reflect/SKILL.md)

### Engineering, architecture, and formal verification (20)
- [`how`](./skills/how/SKILL.md)
- [`why`](./skills/why/SKILL.md)
- [`architect`](./skills/architect/SKILL.md)
- [`codebase-design`](./skills/codebase-design/SKILL.md)
- [`domain-modeling`](./skills/domain-modeling/SKILL.md)
- [`improve-codebase-architecture`](./skills/improve-codebase-architecture/SKILL.md)
- [`blast-radius`](./skills/blast-radius/SKILL.md)
- [`benchmark-checklist`](./skills/benchmark-checklist/SKILL.md)
- [`tdd`](./skills/tdd/SKILL.md)
- [`tear`](./skills/tear/SKILL.md)
- [`no-comments`](./skills/no-comments/SKILL.md)
- [`no-prose`](./skills/no-prose/SKILL.md)
- [`correct`](./skills/correct/SKILL.md)
- [`typescript-best-practices`](./skills/typescript-best-practices/SKILL.md)
- [`create-verification-skill`](./skills/create-verification-skill/SKILL.md)
- [`maintain-verification-skill`](./skills/maintain-verification-skill/SKILL.md)
- [`create-formal-verification-skill`](./skills/create-formal-verification-skill/SKILL.md)
- [`maintain-formal-verification-skill`](./skills/maintain-formal-verification-skill/SKILL.md)
- [`statechart`](./skills/statechart/SKILL.md)
- [`wizard`](./skills/wizard/SKILL.md)

### Writing, documentation, and learning (9)
- [`unslop`](./skills/unslop/SKILL.md)
- [`technical-writing`](./skills/technical-writing/SKILL.md)
- [`writing-fragments`](./skills/writing-fragments/SKILL.md)
- [`writing-beats`](./skills/writing-beats/SKILL.md)
- [`writing-shape`](./skills/writing-shape/SKILL.md)
- [`perfect-docs`](./skills/perfect-docs/SKILL.md)
- [`writing-for-agents`](./skills/writing-for-agents/SKILL.md)
- [`teach`](./skills/teach/SKILL.md)
- [`tutor`](./skills/tutor/SKILL.md)

### Principles (26)
- [`principle-attack-the-premise`](./skills/principle-attack-the-premise/SKILL.md)
- [`principle-boundary-discipline`](./skills/principle-boundary-discipline/SKILL.md)
- [`principle-build-the-lever`](./skills/principle-build-the-lever/SKILL.md)
- [`principle-encode-lessons-in-structure`](./skills/principle-encode-lessons-in-structure/SKILL.md)
- [`principle-exhaust-the-design-space`](./skills/principle-exhaust-the-design-space/SKILL.md)
- [`principle-experience-first`](./skills/principle-experience-first/SKILL.md)
- [`principle-explain-the-number`](./skills/principle-explain-the-number/SKILL.md)
- [`principle-fix-root-causes`](./skills/principle-fix-root-causes/SKILL.md)
- [`principle-foundational-thinking`](./skills/principle-foundational-thinking/SKILL.md)
- [`principle-guard-the-context-window`](./skills/principle-guard-the-context-window/SKILL.md)
- [`principle-laziness-protocol`](./skills/principle-laziness-protocol/SKILL.md)
- [`principle-make-operations-idempotent`](./skills/principle-make-operations-idempotent/SKILL.md)
- [`principle-migrate-callers-then-delete-legacy-apis`](./skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md)
- [`principle-minimize-reader-load`](./skills/principle-minimize-reader-load/SKILL.md)
- [`principle-model-the-domain`](./skills/principle-model-the-domain/SKILL.md)
- [`principle-never-block-on-the-human`](./skills/principle-never-block-on-the-human/SKILL.md)
- [`principle-outcome-oriented-execution`](./skills/principle-outcome-oriented-execution/SKILL.md)
- [`principle-prove-it-works`](./skills/principle-prove-it-works/SKILL.md)
- [`principle-redesign-from-first-principles`](./skills/principle-redesign-from-first-principles/SKILL.md)
- [`principle-separate-before-serializing-shared-state`](./skills/principle-separate-before-serializing-shared-state/SKILL.md)
- [`principle-separate-create-and-publish`](./skills/principle-separate-create-and-publish/SKILL.md)
- [`principle-sequence-verifiable-units`](./skills/principle-sequence-verifiable-units/SKILL.md)
- [`principle-subtract-before-you-add`](./skills/principle-subtract-before-you-add/SKILL.md)
- [`principle-test-behavior-not-implementation`](./skills/principle-test-behavior-not-implementation/SKILL.md)
- [`principle-truth-bank-only`](./skills/principle-truth-bank-only/SKILL.md)
- [`principle-type-system-discipline`](./skills/principle-type-system-discipline/SKILL.md)
