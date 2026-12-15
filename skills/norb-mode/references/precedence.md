# Cross-pack precedence rules

Read this reference when a task crosses external skill packs so conflicting rules resolve cleanly without oscillation.

## Design and UI (Emil Kowalski versus Jakub Krehel `better-*`)

**Project rule first.** Existing design tokens, Tailwind theme variables, and deliberate brand styling in the repo override both packs unless they fail accessibility.

**Domain ownership split.**
- **Emil Kowalski (`emilkowalski/skills`)** owns web motion, choreography, gestures, spring physics, interruption, mobile-web touch feel, React Native and Expo motion (`animate-expo`), CLS video proof (`fix-layout-shift`), and Swift 6 (`write-swift`).
- **Jakub Krehel (`jakubkrehel/skills`)** owns WCAG 2.2 accessibility (`better-accessibility`), OKLCH color and rendered contrast (`better-colors`), layout and RTL (`better-layout`), typography (`better-typography`), UX copy (`better-writing`), static surface styling (`better-ui` surfaces, concentric radius, optical icon alignment, shadows, theme-switch transition suppression), Figma-to-code (`build-design`), component state workbenches (`state-machine`), and UI PR diff audits (`interface-review`).
- Subordinate `better-ui`'s motion subsections (`animations.md`, `enter-exit.md`, `performance.md`) to Emil's `animate`, `choreograph`, and `animation-performance`.

**Tie-breakers on the 7 conflicting CSS and motion rules.**

| Rule | Emil | Jakub (`better-*`) | Winner in `nstack` |
| --- | --- | --- | --- |
| Button press scale and timing | `scale(0.97)`, `160ms`, `var(--ease-out)` | `scale: 0.96`, `150ms`, built-in `ease-out` | Emil |
| Stagger delays | Shrinking non-uniform `30-80ms` (`50/90/120ms`); uniform banned | Uniform `100ms` | Emil |
| Spring bounce | `bounce: 0.1-0.3` on momentum gestures and drags | `bounce: 0` everywhere | Emil (`0` for toggles, `0.1-0.3` for momentum gestures) |
| Default easing curve | Custom `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` | Built-in `ease-out` and `(0.2, 0, 0, 1)` | Emil |
| Enter and exit blur and icon scale | `blur(2px)` only to mask crossfades; scale floor `0.9-0.97` | `blur(4px)` on enters/exits; icon scale `0.25` | Emil |
| Hover media query | `@media (hover: hover) and (pointer: fine)` | `@media (hover: hover)` | Emil |
| `user-select: none` on buttons | Required on mobile tap buttons, tabs, chips | Banned on buttons | Context split: Emil on mobile touch web apps (CalXd web, mobile landing pages); Jakub on desktop text-heavy web UI |

**Component stress and variant routing.**
- Worst-case data stress: default to Emil `break-ui` (schema limits, 1,000 rows, hostile strings, reusable fixture); use Jakub `break` optionally for a quick single-component visual wall.
- UI variants: Emil `emil-prototype` for isolated motion and interaction pieces (`R` replay); Jakub `variant` for in-page layout, density, and typography exploration.
- Session learning loop: `reflect` edits agent skills, `correct` edits code architecture/types/lints/tests, and Emil `learn-taste` curates project `DESIGN.md` and token rules.

## Marketing (`nstack` playbook plus MIT `marketingskills`)

- `playbooks/marketing-campaign.md` owns campaign framing, truth-bank claim checks, and publish gates.
- Cherry-picked MIT `coreyhaines31/marketingskills` skills (`aso`, `paywalls`, `pricing`, `launch`) supply specialized frameworks for CalXd, mobile apps, and indie launches.
- If a repo also uses Boring Marketing Skills externally, treat `./brand/` and `brand/facts.md` as the brand voice and claims store while keeping app-growth frameworks (`aso`, `paywalls`, `pricing`, `launch`) authoritative in their domains.

## Engineering (`nstack` core and Matt Pocock)

- `nstack` owns workflow orchestration, `tdd` (merged), `teach` (single-session codebase or system explanation), and `playbooks/prototype.md` (empirical and logic prototyping).
- Adopted Matt Pocock skills own pre-build decision-tree interviews (`grilling`, `grill-me`, `grill-with-docs`), `GLOSSARY.md` and ADR hygiene (`domain-modeling`), deep-module vocabulary and HTML refactors (`codebase-design`, `improve-codebase-architecture`), explore/exploit article writing (`writing-fragments`, `writing-beats`, `writing-shape`), docs-site architecture (`perfect-docs`), agent-doc craft (`writing-for-agents`), interactive bash setup wizards (`wizard`), async discovery (`to-questionnaire`), and multi-session stateful learning (`tutor`).
