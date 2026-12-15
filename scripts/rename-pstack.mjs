#!/usr/bin/env node

import { existsSync, lstatSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BINARY_EXTS = new Set([".png", ".jpg", ".jpeg", ".gif", ".ico", ".pdf", ".woff", ".woff2", ".mp4", ".webm"]);
const SKIP_FILES = new Set([
  "LICENSE",
  "NOTICE.md",
  "scripts/rename-pstack.mjs",
  "scripts/check-nstack.mjs",
]);

const PATH_RENAMES = [
  ["skills/poteto-mode", "skills/norb-mode"],
  ["skills/poteto-help", "skills/norb-help"],
  ["skills/setup-pstack", "skills/setup-nstack"],
  ["agents/poteto-agent.md", "agents/norb-agent.md"],
  ["docs/guide/02-poteto-mode.md", "docs/guide/02-norb-mode.md"],
];

const REPLACEMENTS = [
  [/@cursor-skill\/poteto-mode-tools/g, "@nstack/norb-mode-tools"],
  [/\.poteto-mode-tools-install-key/g, ".norb-mode-tools-install-key"],
  [/poteto-mode/g, "norb-mode"],
  [/poteto-help/g, "norb-help"],
  [/poteto-agent/g, "norb-agent"],
  [/setup-pstack/g, "setup-nstack"],
  [/pstack-models\.mdc/g, "nstack-models.md"],
  [/pstack-models/g, "nstack-models"],
  [/\/pstack:/g, "/nstack:"],
  [/Poteto mode/g, "Norb mode"],
  [/Poteto Mode/g, "Norb mode"],
  [/Poteto help/g, "Norb help"],
  [/Poteto subagent/g, "Norb subagent"],
  [/poteto's/gi, "Norbert's"],
  [/\bPstack\b/g, "Nstack"],
  [/\bpstack\b/g, "nstack"],
  [/\bPSTACK\b/g, "NSTACK"],
  [/\bPoteto\b/g, "Norb"],
  [/\bpoteto\b/g, "norb"],
];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    if (name === ".git" || name === "node_modules") continue;
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

let renamedPaths = 0;
for (const [from, to] of PATH_RENAMES) {
  const src = join(ROOT, from);
  const dst = join(ROOT, to);
  if (existsSync(src) && !existsSync(dst)) {
    renameSync(src, dst);
    renamedPaths++;
  }
}

let modifiedFiles = 0;
for (const fp of walk(ROOT)) {
  const rel = relative(ROOT, fp).replace(/\\/g, "/");
  if (SKIP_FILES.has(rel)) continue;
  if (rel.startsWith("skills/statechart/scripts/test/corpus/")) continue;
  const ext = rel.includes(".") ? "." + rel.split(".").pop().toLowerCase() : "";
  if (BINARY_EXTS.has(ext)) continue;
  const before = readFileSync(fp, "utf8");
  let after = before;
  for (const [re, rep] of REPLACEMENTS) {
    after = after.replace(re, rep);
  }
  if (after !== before) {
    writeFileSync(fp, after, "utf8");
    modifiedFiles++;
  }
}

console.log(`rename-pstack: renamed ${renamedPaths} path(s), updated ${modifiedFiles} file(s)`);
