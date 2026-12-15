---
name: tdd
description: "Vertical-slice feature TDD and failing-test-first bug fixes at public seams. Use when asked for TDD, a regression test, or when a clear cheap test seam exists. Skip when test harness setup would be brittle or heavier than a direct executable check."
disable-model-invocation: true
---

# Test-Driven Development

**Goal.** Lock intended behavior at public seams through vertical red-green slices (for features) or focused failing-before/passing-after regression tests (for bugs), without creating brittle implementation-coupled tests.

**Why.** Writing tests at public interfaces lets internals change freely without breaking tests, while vertical slicing keeps each test grounded in real code instead of imagined structure. Skipping tests when setup cost outweighs value avoids bad mock-heavy tests that silently drift from reality.

## Choose the test layer

- **Unit tests** for single examples and straightforward validation.
- **Property tests** (`@anomaly/tear/pbt`) for pure functions, parsers, and data-structure invariants over generated inputs.
- **Model tests** (`tear test`, `*.tear.ts` with `concurrency: 2`) for stateful services, protocols, and races, pinning regressions with `tear pin` / `tear export` and exact replay tokens.

See [`../tear/SKILL.md`](../tear/SKILL.md) for the property and model test workflow.

## Guidance

- **Check domain language first.** Read `GLOSSARY.md` and nearby ADRs if present so test names and public contracts match the repo's terms.
- **Test at confirmed public seams.** A seam is the public boundary where you observe behavior without reaching inside. For features, confirm the public interface and seams up front with a one-line note on what each catches and misses (consult [`../codebase-design/SKILL.md`](../codebase-design/SKILL.md) when module depth is open). For bug fixes, choose the narrowest existing executable test on that codepath.
- **Work in vertical slices (red then green).** Add one focused test for one behavior, run it to confirm it fails for the intended reason, write the smallest production change to pass it, and repeat. Leave structural refactoring to a dedicated pass rather than mixing it into red-green cycles.
- **Avoid four classic test anti-patterns** (examples in [`references/tests.md`](references/tests.md) and [`references/mocking.md`](references/mocking.md)):
  - Implementation-coupled tests (mocking internal collaborators, testing private helpers, querying DB internals instead of the interface).
  - Tautological assertions (recomputing expected values the same way as the code under test instead of checking an independent spec or known literal).
  - Mock drift (boundary mocks returning shapes the real dependency never returns; ground mocks in recorded responses, docs, types, or contract tests).
  - Horizontal slicing (writing every test before writing any implementation).
- **Skip pragmatically when a test does not earn its keep.** If adding a test requires broad harness plumbing, brittle mocks, slow end-to-end infrastructure, or large unrelated fixture churn, prefer no new test over a bad test and prove the fix with the closest executable regression check instead.

## Completion criteria

- Report verbatim failing-before and passing-after test output (or explain why a new test was skipped and cite the executable check used instead).
