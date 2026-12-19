---
name: norb-help
description: Router and quick reference across nstack skills, playbooks, principles, public MIT packs (Emil Kowalski, marketingskills), and user-configured local packs. Type /norb-help with a question.
disable-model-invocation: true
---

# Norb help

**Goal.** Answer your question about `nstack` or your external skill packs concisely, recommend the exact skill or playbook, and hand back one ready-to-send prompt without starting a full work run.

If the message asks to do real work ("use norb-mode to fix X"), skip help mode, open `../norb-mode/SKILL.md`, and run the task.

Read docs directly from `$NSTACK_DIR/` (`$NSTACK_DIR/README.md`, `$NSTACK_DIR/docs/guide/`, `$NSTACK_DIR/docs/harness/`) rather than relative `../../` paths so lookups work identically through harness symlinks.

## Setup and harnesses

- Canonical repo: `$NSTACK_DIR` (the installed MIT-licensed `nstack` checkout).
- Primary harnesses: Claude Code, opencode, and Codex. Optional adapters cover Antigravity and Cursor.
- Shared model config: `~/.config/nstack/nstack-models.md` (edited via `/setup-nstack`, shared by Claude Code, opencode, and Codex).
- External pack registry: `~/.config/nstack/packs.json` synced via `node "$NSTACK_DIR/scripts/nstack-sync.mjs"`. Public MIT packs include Emil Kowalski and cherry-picked `marketingskills`; optional user-configured local packs (such as Jakub Krehel `better-*`) also live there.
- `norb-mode` is opt-in via `/norb-mode` for non-trivial work, not loaded on trivial turns.
- Context-window hygiene guide: read [`references/phase-boundaries.md`](references/phase-boundaries.md) when deciding between continuing, `/clear`, handoff (`pause-safely`), delegating, or `/compact`.

## Pick a skill or playbook by domain

### Core and cross-domain
- Non-trivial task across any domain: [`/norb-mode`](../norb-mode/SKILL.md) (routes to all 28 playbooks) or [`/figure-it-out`](../figure-it-out/SKILL.md) for bespoke cross-cutting runs.
- Align on requirements or explore decisions before building: [`/grill-me`](../grill-me/SKILL.md), [`/grill-with-docs`](../grill-with-docs/SKILL.md) (updates `GLOSSARY.md` and ADRs), [`/grilling`](../grilling/SKILL.md), [`/to-questionnaire`](../to-questionnaire/SKILL.md), [`/in-your-own-words`](../in-your-own-words/SKILL.md).
- Sharpen prompts or learn expert domain vocabulary: [`/sharpen`](../sharpen/SKILL.md), [`/reframe`](../reframe/SKILL.md).
- Parallel exploration, bakeoffs, or adversarial checks: [`/arena`](../arena/SKILL.md), [`/swarm`](../swarm/SKILL.md), [`/interrogate`](../interrogate/SKILL.md).
- Catch up, recall context, compress replies, or log unattended work: [`/ketchup`](../ketchup/SKILL.md), [`/ketchup-video`](../ketchup-video/SKILL.md), [`/recall`](../recall/SKILL.md), [`/bruhh`](../bruhh/SKILL.md), [`/show-me-your-work`](../show-me-your-work/SKILL.md).
- Improve skills, repo guardrails, or prune agent prose: [`/reflect`](../reflect/SKILL.md), [`/correct`](../correct/SKILL.md), [`/no-prose`](../no-prose/SKILL.md), [`/writing-for-agents`](../writing-for-agents/SKILL.md), [`/setup-nstack`](../setup-nstack/SKILL.md).
- Be taught or drilled to mastery with Socratic questioning: [`/socratic-tutor`](../socratic-tutor/SKILL.md) (diagnostic placement, skill map, spaced review, final assessment). Learn a new skill over multiple sessions: [`/tutor`](../tutor/SKILL.md) (stateful HTML lessons and quizzes). Explain one codebase or system plainly in one session: [`/teach`](../teach/SKILL.md).

### Engineering and release engineering
- Understand code or history: [`/how`](../how/SKILL.md), [`/why`](../why/SKILL.md), [`/blast-radius`](../blast-radius/SKILL.md).
- Design deep modules and domain models: [`/architect`](../architect/SKILL.md), [`/codebase-design`](../codebase-design/SKILL.md), [`/domain-modeling`](../domain-modeling/SKILL.md), [`/improve-codebase-architecture`](../improve-codebase-architecture/SKILL.md), [`/typescript-best-practices`](../typescript-best-practices/SKILL.md).
- Testing, verification, formal methods, and setup wizards: [`/tdd`](../tdd/SKILL.md), [`/tear`](../tear/SKILL.md), [`/benchmark-checklist`](../benchmark-checklist/SKILL.md), [`/no-comments`](../no-comments/SKILL.md), [`/create-verification-skill`](../create-verification-skill/SKILL.md), [`/maintain-verification-skill`](../maintain-verification-skill/SKILL.md), [`/create-formal-verification-skill`](../create-formal-verification-skill/SKILL.md), [`/maintain-formal-verification-skill`](../maintain-formal-verification-skill/SKILL.md), [`/statechart`](../statechart/SKILL.md), [`/wizard`](../wizard/SKILL.md).
- Playbooks via `/norb-mode`: `feature`, `bug-fix`, `refactoring`, `perf-issue`, `runtime-forensics`, `trace-forensics`, `release-cut`, `opening-a-pr`, `babysit`, `shipping`, `autopilot-full`, `autopilot-stack`, `worktree-cleanup`.
- User-configured tools (`packs.json`): `rex`, `rexviz`, `terminal-browser`, `hypruse`, `diagnose-crash`.

### Writing articles and docs
- Playbook via `/norb-mode`: `writing-article`.
- Explore and shape drafts: [`/writing-fragments`](../writing-fragments/SKILL.md) (raw explore), [`/writing-beats`](../writing-beats/SKILL.md) (narrative prerequisite tracking), [`/writing-shape`](../writing-shape/SKILL.md) (paragraph cut tests).
- Polish and docs sites: [`/naturalna-polszczyzna`](../naturalna-polszczyzna/SKILL.md) for natural Polish writing, editing, localization, and AI-pattern cleanup, [`/unslop`](../unslop/SKILL.md), [`/technical-writing`](../technical-writing/SKILL.md), [`/perfect-docs`](../perfect-docs/SKILL.md).
- User-configured vault and doc tools (`packs.json`): `obsidian-cli`, `obsidian-markdown`, `defuddle` (optional `obsidian-bases`, `json-canvas`, `obsidian-headless`, `knap`).

### Video and YouTube
- Playbook via `/norb-mode`: `video-production` (and [`/ketchup-video`](../ketchup-video/SKILL.md) for chat slide videos).
- Project-local video or carousel pipelines (`packs.json`, user-configured, Tier 2) when installed, plus `teardown` for exploded technical diagrams and `synthetic-panel` for hook pre-screens.

### Design and UI craft
- [`/ui-references`](../ui-references/SKILL.md) for product examples, web and iOS components, typography, and checks for generic UI.
- Playbooks via `/norb-mode`: `design-ui` (guided by `../norb-mode/references/precedence.md`), `visual-parity` (code-to-code pixel diff), `prototype`.
- External Emil Kowalski pack (`packs.json`): `emil-design-eng` (Tier 1), `animate`, `animate-expo`, `animation-performance`, `animation-vocabulary`, `apple-design`, `ask-sonner`, `break-ui`, `choreograph`, `emil-prototype`, `find-animation-opportunities`, `fix-layout-shift`, `gestures`, `improve-animations`, `interrupt-ui`, `learn-taste`, `mobile-native`, `pick-ui-library`, `remove-animations`, `review-animations`, `write-swift`.
- External Jakub Krehel pack (`packs.json`): `better-interface` (Tier 1), `better-accessibility`, `better-colors`, `better-layout`, `better-typography`, `better-ui`, `better-writing`, `interface-review`, `build-design`, `explain-interface`, `state-machine`, `teardown`, `variant`, `break`.
- External visual taste capture: `extract-taste`.

### Marketing and entrepreneurship
- Playbooks via `/norb-mode`: `marketing-campaign` and `venture-bet`.
- External MIT `marketingskills` cherry-picks (`packs.json`): `aso`, `paywalls`, `pricing`, `launch`.
- External synthetic audience pre-testing: `synthetic-panel`.

## Close calls and disambiguation

- `/teach` explains a codebase or system plainly in one session. `/tutor` runs a multi-session workspace with HTML lessons and quizzes.
- `/statechart` checks TLA+ and Lean 4 formal models. External `state-machine` renders React or web component UI states (`loading`, `empty`, `error`) in a browser.
- `/tdd` writes vertical-slice unit tests, `/tear` writes property and deterministic model tests on real code, and `/statechart` builds TLA+ and Lean 4 formal design models.
- `/reflect` edits agent skills. `/correct` encodes code architecture, type, lint, or test guardrails. External `learn-taste` curates project `DESIGN.md` rules.
- `playbooks/prototype.md` handles empirical forks and logic demos (`references/logic-prototype.md`). External `emil-prototype` explores interactive UI motion variants; `variant` explores in-page layout and typography variants.
- External `build-design` builds new UI from Figma or images onto existing tokens. `playbooks/visual-parity.md` enforces zero-pixel-diff code-to-code migration.

## Reply

Lead with the direct pick, give at most one example prompt adapted from [`references/recipes.md`](references/recipes.md) if useful, and keep it concise.
