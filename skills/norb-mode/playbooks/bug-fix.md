### Bug fix

**Goal.** Reproduce a defect on the real target, isolate its root cause, ship the smallest evidence-backed fix, and prove the original reproduction passes.

**Why.** Belt-and-suspenders edits that "might help" hide root causes and introduce regressions. A fast failing reproduction turns debugging from guessing into falsification.

**Guidance.**
- Reproduce first on the matching target (project `verify-*` skill, `rex` / `rex-mcp`, `terminal-browser`, `hypruse`, or live test command). Build the tightest red-capable feedback loop before theorizing (unit/integration test -> local CLI/script -> headless browser -> `scripts/hitl-loop.template.sh` when human reproduction is unavoidable). If no clean seam exists to reproduce or test the bug, record that missing seam as an architectural finding. Ask the user to reproduce only when the target is genuinely unreachable from this machine, and state why.
- For live outages or crashes, measure blast radius first and capture immutable evidence (Sentry traces, logs, `coredumpctl` via `diagnose-crash`, deployed SHA) before changing state. Stabilize with a reversible rollback or flag toggle when users are actively impacted.
- Narrow the cause scientifically: form candidate hypotheses (seeded with `why` for regression history), shrink the repro case (delta-minimize), and run single-variable probes (tagging temporary debug logs `[DEBUG-<id>]` so none survive cleanup). Discard any hypothesis refuted by runtime evidence.
- Keep focused diagnosis and fixing in one context. Delegate with the `bug-fix` role (or `hardest tasks` for deep races) only when parallel probes or isolation help. Run `architect` if the fix reshapes a boundary.
- When a cheap local test seam exists, add a failing regression test before the fix (see `tdd`). Skip adding a brittle test when harness cost outweighs value, and rely on the executable reproduction instead.
- For stateful or race-condition repros, capture the failure as a `tear` model or property test (`../../tear/SKILL.md`), verify deterministic replay with `--replay <token> --twice`, and pin the regression.

**Completion criteria.**
- The original reproduction passes on the same target where it failed, temporary `[DEBUG-*]` instrumentation is removed, and failing-before plus passing-after output is captured verbatim.
- Open the PR per `playbooks/opening-a-pr.md` when ready.

**Reply:** what was broken, root cause, fix, and verbatim before-and-after verification output.
