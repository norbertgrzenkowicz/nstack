### Session pickup

**You own the resume point. Read the prior trail, don't redo it.**

1. Locate the prior trail. Read the active harness transcript (see `docs/harness/` for Claude Code `~/.claude/projects/<slug>/`, Antigravity `~/.gemini/antigravity-cli/brain/<id>/.system_generated/logs/transcript.jsonl`, or Cursor workspace transcripts), a `/tmp/*-resume.md` handoff note, or a pushed branch. Do not glob across unrelated project transcripts. Read the overview and last messages first, then scan back for decision points. Delegate parsing a huge transcript to a subagent only when it would crowd context.
2. Reconstruct operational state. The branch and worktree, what already landed (`git log`, `git diff` against the base), the open todos, the decisions made. The prior trail is authoritative input. Resist the bias to re-derive it.
3. Diff done vs pending. Compare what shipped against what was planned, name the resume point, do not re-run the prior repro or redo completed work. A "let me verify from scratch" pass means you're treating the trail as untrustworthy when it's authoritative.
4. Route the remaining work to the matching playbook and pick the verdict: continue the execution, ship a finished recommendation, ratify or override a prior conclusion, or postmortem a failed run. The pickup playbook ends here. The routed playbook owns the rest.
5. Verify the inherited claims against the original goal on the real artifact (the **principle-prove-it-works** skill). A passing prior self-report is not the proof.

**Reply:** where the prior agent stopped, what you inherited vs redid (ideally nothing redone), the resume point, and the outcome.
