import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import routes from "../skills/norb-mode/graph-routes.json";

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const refs = "skills/norb-mode/references";

test("norb-mode, the old OpenCode path and all providers share one dispatch policy", () => {
  expect(read("skills/norb-mode/SKILL.md")).toContain("(references/graph-dispatch.md)");
  for (const name of ["graphs", "opencode-routing"]) {
    expect(read(`${refs}/${name}.md`)).toContain("(graph-dispatch.md)");
  }
  for (const provider of ["claude-code", "opencode", "codex", "antigravity", "cursor"]) {
    expect(read(`docs/harness/${provider}.md`)).toContain(`(../../${refs}/graph-dispatch.md)`);
  }
  expect(read("docs/harness/codex.md")).toContain("global-rules.md");
});

test("dispatch keeps provider-specific syntax out of shared launch instructions", () => {
  const policy = read(`${refs}/graph-dispatch.md`);
  expect(policy).not.toContain('tools["nstack-graphs"]');
  for (const term of ["Ship a change", "UI craft pass", "Adversarial loop", "no graph", "do it here"]) {
    expect(policy).toContain(term);
  }
  expect(policy).toContain("never dispatch workflows");
  expect(policy).toContain("git status --short");
  expect(policy).toContain("human `approval`");
  expect(policy).toMatch(/preview_skills\(\{id, project, task\}\).*execute\(\{id, version, project, task\}\)/s);
});

test("machine alignment cannot trigger layout guidance through a bare keyword", () => {
  const visual = routes.filter((route) => route.playbook === "design-ui");
  const terms = visual.flatMap((route) => route.match);
  expect(terms).not.toContain("alignment");
  expect(terms).toContain("button alignment");
});

test("the initiating agent follows a run through correction, integration and delivery", () => {
  const policy = read(`${refs}/graph-dispatch.md`);
  expect(policy).not.toContain("ask for progress here");
  for (const term of [
    "Do not end the turn at launch",
    "follow({runId, after: cursor})",
    "changes({runId, nodeId, attempt})",
    "interrupted",
    "Never resume a cancelled run",
    "at most two supervisor restarts",
    "same run",
    "attempt",
    "correction",
    "Never approve",
    "cancellation",
    "original requester",
    "integration",
  ]) expect(policy).toContain(term);
  expect(policy).toMatch(/timeout.*keep watching/i);
  expect(policy).toMatch(/(?:retry|restart).*limit/i);
  expect(policy).toMatch(/verify.*branch/i);
  for (const provider of ["claude-code", "opencode", "codex", "antigravity", "cursor"]) {
    expect(read(`docs/harness/${provider}.md`)).toContain("The initiating agent owns delivery");
  }
});
