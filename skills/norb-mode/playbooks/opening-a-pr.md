### Opening a PR

**Goal.** Turn verified work into a clean, reviewable pull request that a maintainer can understand in under a minute.

**Why.** Reviewers lose time decoding messy commit history, wall-of-text summaries, and missing proof. Small ordered commits and one visual or concrete summary make merge danger obvious.

**Guidance.**
- Work from a dedicated branch or worktree off trunk without unrelated edits. Rebase into small, logical commits.
- Optionally run `/simplify` or `no-comments` on the finished diff when the change is large enough to benefit.
- Title format: `type(scope): subject`, naming the key symbol when one carries the change.
- Keep the PR body under 40 lines using `## Why`, `## What changed`, `## Scope`, `## Tradeoffs`, `## Blast Radius`, and `## Verification` (drop empty sections).
- Prefer the smallest visual that explains the change (targeted diff-sketch, call tree, component tree, shallow file tree, or short Mermaid diagram) and state whether the change is a one-way or two-way door.
- Open PRs ready for review using `gh pr create` (never draft unless requested). Opening a PR does not start a babysit loop.

**Completion criteria.**
- Clean diff against trunk, concise PR body with real verification output linked or pasted, and live PR URL returned.
