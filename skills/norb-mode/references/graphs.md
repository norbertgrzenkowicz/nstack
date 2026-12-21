# Workflows with nstack-graphs

## Run a saved workflow

Follow the [OpenCode routing instructions](opencode-routing.md) for selection, launch and status. Other harnesses can use the same MCP calls when asked to run a graph. If the server rejects a stale version, read and check the new graph and preview again. Never drop the version check.

Check `steps` against `graph.nodes` for waiting approvals and manual handoffs. `runNumber` is local to the graph. Use the run's `id` for `actions`, not the graph ID or number. MCP cannot list runs. If a launch might have succeeded but you lack its ID, check the web UI or ask for the ID before doing more work. A passed run can leave changes on isolated branches. Report the branch and verification evidence without claiming a merge.

## Author a workflow

Use the nstack-graphs MCP tools. Start with the requested outcome, the evidence that proves it, and the dependencies between steps. Keep independent work parallel. Use `review` or `test` for independent checks and `approval` for a human decision.

1. For edits, call `read` and keep the version. Call `models` for available harnesses and aliases, then with a harness for model IDs and effort levels. Honor the operator's choices, including ordered backups.
2. Set `norbMode` to `true` for a new workflow unless asked otherwise. Write a specific label and instruction for each step. Leave reusable steps on Auto. The runner reads [the routing table](../graph-routes.json) in order, preferring step matches over task and project context. Each row lists phrases, a playbook and skills by step kind. Respect [pack precedence](precedence.md).
3. Call `preview_skills` with the draft and a representative task. Include a `project` from `projects` when relevant. Inspect each match and its reason. Use `skills` with a search term to find specialists the rules missed. Check the actual description, scope and required tools before choosing. Do not assign publishing, delegation or interactive playbooks to unattended workers.
4. Pin required expertise alongside Auto with `skills: {"mode":"auto","pins":["better-layout"]}`. Use `{"mode":"pinned","pins":["write-swift"]}` for an exact list, or `{"mode":"off"}` to skip routing. Omit skills on notes, approvals and built-in checks. Keep manual overrides when editing. Preview again after corrections.
5. Call `create` or `patch`. Send complete replacement arrays and the current version for patches. Read the saved graph back. Report the workflow, version and any missing skills or manual handoffs. Only launch the newly saved workflow if the operator also asked to run it. `actions` with a run ID returns the recorded `skillPlan`.

If the server lacks skill tools, report that gap instead of claiming the workflow has routed skills.
