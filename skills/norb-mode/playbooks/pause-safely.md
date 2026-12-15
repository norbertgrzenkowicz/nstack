### Pause safely

**Goal.** Stop cleanly at a safe boundary and leave a dated, self-contained handoff that a cold-start agent (in any harness) can resume without redoing finished work.

**Why.** Mid-flight context loss wastes turns and causes duplicate or conflicting edits. An explicit, explicit-only pause protects uncommitted work without triggering irreversible actions. (On "keep going" or "don't stop", do not pause.)

## Guidance

- Finish or revert the current atomic edit, stop starting new work, and cancel pending subagents. Take no irreversible action (no new PR, no push unless already in flight).
- Inside a git repo with uncommitted changes, save a clear `wip:` commit on the current branch so work is durable on disk (note in one line if the tree is broken). Outside a git repo, skip the commit.
- Write a dated resume note off-context (such as `/tmp/<slug>-resume.md`) containing:
  - Timestamp and staleness warning ("verify live files, git state, and processes before acting on this handoff").
  - Goal, what is finished and verified, what remains, key file paths, gotchas, and `suggested skills` to load next.
  - Pointers to any `show-me-your-work` trail rather than duplicating it. Redact secrets or tokens before writing.

## Completion criteria

- Confirm the branch and working-tree state, link the resume file path, and name the exact first action for the next session.
