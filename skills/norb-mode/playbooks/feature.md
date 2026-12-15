### Feature

**Goal.** Ship new or changed behavior built on a clear data model and verified on the real target.

**Why.** Designing the data shape before writing logic eliminates scattered conditionals and rework. Keeping focused edits in one context avoids coordination overhead, while optional parallel delegation speeds up truly independent slices.

**Guidance.**
- Trace the affected subsystem first. If the change crosses module or function boundaries, run `architect` (and `codebase-design` when designing deep modules) to settle the shape.
- Name the data shape and organizing structure per `principle-model-the-domain` (state machine over scattered booleans, table or registry over branching, typed model over loose dicts) before writing logic.
- Handle focused features directly in one context. Delegate to a subagent (using the `feature, refactoring` role in `nstack-models.md`, or `hardest tasks` for gnarly concurrency/architecture) only when parallelism, isolation, or fresh context clearly helps. For genuinely ambiguous designs, `arena` can surface alternatives.
- Write a brief decomposition note when fanning out across multiple files or workers (blocking prerequisites, independent workstreams, shared-state isolation). Skip it for single-worker work.
- Sequence commits into small verifiable units when helpful. Run `interrogate` only when the design is genuinely contested or high blast radius.
- Add a `tear` property or model test (`../../tear/SKILL.md`) when a feature introduces stateful transitions, parsers, or concurrent writes.

**Completion criteria.**
- One real verification check on the finished feature passes on the matching target (project `verify-*` skill, `rex` / `rex-mcp`, `terminal-browser`, `hypruse`, or real test suite).
- Open the PR per `playbooks/opening-a-pr.md` when ready to share.

**Reply:** what changed, key shape choices and tradeoffs, and the real verification result.
