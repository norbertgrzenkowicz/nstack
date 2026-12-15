### Prototype

**Goal.** Settle an open design, behavioral, timing, or state-model question empirically with the cheapest throwaway artifact, instead of guessing or asking the operator to imagine it.

**Why.** Running a tiny sketch produces real evidence in minutes and avoids locking the real codebase into the wrong shape. Code quality and tests do not matter in a throwaway prototype; clarity of the decision does.

## Routing by prototype kind

- **Empirical, timing, or architecture fork.** Build the smallest standalone script in an isolated scratch directory outside production source, run it, and observe the output or timing directly.
- **State-model or business-logic feel check.** Follow [`../references/logic-prototype.md`](../references/logic-prototype.md): build a zero-dependency double-clickable HTML workbench wrapping a liftable pure reducer or state machine with domain-language labels, free-play controls, and tabbed edge-case walkthroughs.
- **Interactive UI or motion exploration.** Delegate to external `emil-prototype` (isolated route with dark-glass picker and `R` animation replay) when exploring motion or interaction craft, or external `variant` when comparing layout, density, or typography in-page.
- **Preserve lasting design decisions.** If a prototype settles an architectural or UX call future engineers will question, archive the throwaway snapshot onto a `prototype/<name>` branch as a primary reference before deleting scratch files from the working branch.

## Completion criteria

- Present the options explored, observed evidence (screenshots, logs, or interactive demo path), tradeoffs, and a clear recommendation, noting explicitly that the prototype is throwaway. Hand the chosen direction to `playbooks/feature.md` or `architect` for the real build.
