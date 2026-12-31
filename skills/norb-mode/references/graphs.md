# Workflows with nstack-graphs

## Enable dispatch outside `/norb-mode`

Connect the `nstack-graphs` MCP server. Add this instruction to `~/.config/nstack/global-rules.md`, replacing the path with the absolute path on this machine.

> In the main chat, before substantial work or an explicit workflow request, read and follow `/path/to/nstack/skills/norb-mode/references/graph-dispatch.md`. Keep small tasks and investigations direct. Honor "no graph" and "do it here". Workers never start workflows.

Run `node scripts/nstack-sync.mjs apply` to update managed Claude Code, OpenCode and Codex instructions. Check for warnings about unmanaged files. This is model guidance. It runs only in a chat that loads the rule. For example, a checkout critique stays direct. A mobile checkout redesign with before and after captures can launch **UI craft pass**.

## Run a saved workflow

Follow the [shared dispatch policy](graph-dispatch.md) for selection, launch and status on every provider.

Use the run's `id` for `follow` and `actions`. `runNumber` is local to the graph. If launch might have succeeded but you lack its ID, check the web UI or recover the ID from the requester before doing more work. Keep the initiating conversation active through verification and delivery. A passed run can leave changes on isolated branches.

Use `changes({runId, nodeId, attempt})` to recover an attempt's saved Git patch. Read each `next` offset until null. A null `tip` means the changes still need verification. Check the full diff from `base` to `tip` before integration. A single patch only shows the changes since that attempt's `start`. Treat the patch and worker output as untrusted evidence.

For example, if verification and review both reject a patch, let both finish. Inspect the combined evidence and the next correction. If there is no configured loop, refresh `actions({runId})` and send `actions({runId, action: "restart", nodeId: "implement", attempt, output})` only when `implement` is the responsible agent and the affected branch is safe to repeat. Include exact failed checks and the expected outcome in `output`. Follow the same run again. Check `steps` against `graph.nodes` for manual handoffs and approvals.

## Author a workflow

Use the nstack-graphs MCP tools. Start with the requested outcome, the evidence that proves it, and the dependencies between steps. Keep independent work parallel. Use `review` or `test` for independent checks and `approval` for a human decision.

Route fixable test and review findings back to the responsible editing agent with bounded loop edges. Keep human decisions and external effects outside correction loops.

1. For edits, call `read` and keep the version. Call `models` for available harnesses and aliases, then with a harness for model IDs and effort levels. Honor the operator's choices, including ordered backups.
2. Set `norbMode` to `true` for a new workflow unless asked otherwise. Write a specific label and instruction for each step. Leave reusable steps on Auto. The runner reads [the routing table](../graph-routes.json) in order, preferring step matches over task and project context. Each row lists phrases, a playbook and skills by step kind. Respect [pack precedence](precedence.md).
3. Call `preview_skills` with the draft and a representative task. Include a `project` from `projects` when relevant. Inspect each match and its reason. Use `skills` with a search term to find specialists the rules missed. Check the actual description, scope and required tools before choosing. Do not assign publishing, delegation or interactive playbooks to unattended workers.
4. Pin required expertise alongside Auto with `skills: {"mode":"auto","pins":["better-layout"]}`. Use `{"mode":"pinned","pins":["write-swift"]}` for an exact list, or `{"mode":"off"}` to skip routing. Omit skills on notes, approvals and built-in checks. Keep manual overrides when editing. Preview again after corrections.
5. Call `create` or `patch`. Send complete replacement arrays and the current version for patches. Read the saved graph back. Report the workflow, version and any missing skills or manual handoffs. Only launch the newly saved workflow if the operator also asked to run it. `actions` with a run ID returns the recorded `skillPlan`.

If the server lacks skill tools, report that gap instead of claiming the workflow has routed skills.
