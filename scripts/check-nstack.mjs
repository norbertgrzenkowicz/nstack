#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS_DIR = join(ROOT, "skills");
const AGENTS_DIR = join(ROOT, "agents");
const DOCS_DIR = join(ROOT, "docs");
const HARNESS_DIR = join(DOCS_DIR, "harness");
const TEMPLATE_MODELS = join(ROOT, "templates", "nstack-models.template.md");
const TEMPLATE_PACKS = join(ROOT, "templates", "packs.example.json");

const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BINARY_EXTS = new Set([".png", ".jpg", ".jpeg", ".gif", ".ico", ".pdf", ".woff", ".woff2", ".mp4", ".webm"]);
const BRAND_EXEMPT = new Set([
  "LICENSE",
  "NOTICE.md",
  "scripts/rename-pstack.mjs",
  "scripts/check-nstack.mjs",
]);
const BRAND_CHECKS = [
  { label: "pstack", re: /\bpstack\b/gi },
  { label: "poteto", re: /poteto/gi },
  { label: "cursor-team-kit", re: /cursor-team-kit/gi },
  { label: "api2.cursor.sh", re: /api2\.cursor\.sh/gi },
  { label: "automations/benny", re: /automations\/benny/gi },
];
const RETIRED_ROLES = [
  "how explorer",
  "how explainer",
  "why investigators",
  "why synthesizer",
  "reflect tooling",
  "reflect judgment",
];
const DROPPED_SKILLS = [
  "automate-me",
  "make-bot-ui",
  "bro",
];
const HARNESS_TERMS = [
  { token: "Agent", re: /`Agent`|\bAgent tool\b/ },
  { token: "Task", re: /`Task`|\bTask (tool|subagent|call)\b/ },
  { token: "AskUserQuestion", re: /\bAskUserQuestion\b/ },
  { token: "AskQuestion", re: /\bAskQuestion\b/ },
  { token: "swarm", re: /`swarm`|\bswarm add\b/ },
  { token: "invoke_subagent", re: /\binvoke_subagent\b/ },
  { token: "ext-model", re: /\bext-model\b/ },
  { token: "subagent", re: /`subagent`|\bsubagent tool\b/ },
  { token: "TodoWrite", re: /\bTodoWrite\b/ },
];
const UNVERIFIED_MARKERS = [
  "metadata:\n  boring:",
  "jakubkrehel",
  "calxd-slideshow-farm",
  "john-slides",
  "obsidian-markdown",
];
const NEW_UNHOBBLED_FILES = [
  "skills/norb-mode/SKILL.md",
  "skills/norb-mode/playbooks/writing-article.md",
  "skills/norb-mode/playbooks/video-production.md",
  "skills/norb-mode/playbooks/design-ui.md",
  "skills/norb-mode/playbooks/marketing-campaign.md",
  "skills/norb-mode/playbooks/venture-bet.md",
  "skills/norb-mode/playbooks/release-cut.md",
  "skills/principle-truth-bank-only/SKILL.md",
  "skills/principle-separate-create-and-publish/SKILL.md",
];
const BOOSTER_RE = /\b(EXTREMELY_IMPORTANT|IMPORTANT|MUST|NEVER|ALWAYS|NON-NEGOTIABLE)\b/g;
const LINK_RE = /\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g;

const args = new Set(process.argv.slice(2));
const checkInstalled = args.has("--check-installed");
const strictOss = args.has("--strict-oss");
const phaseArg = [...process.argv.slice(2)].find((a) => a.startsWith("--phase="));
const phase = phaseArg ? Number(phaseArg.split("=")[1]) : 6;

const failures = [];
const warnings = [];

function fail(gate, msg) {
  failures.push(`[Gate ${gate}] ${msg}`);
}

function warn(gate, msg) {
  warnings.push(`[Gate ${gate}] ${msg}`);
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    if (name === ".git" || name === "node_modules" || name === ".DS_Store") continue;
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const lines = m[1].split(/\r?\n/);
  const fm = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    let val = kv[2].trim();
    if (val === ">" || val === ">-" || val === "|" || val === "|-") {
      const folded = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1].trim() === "")) {
        i++;
        folded.push(lines[i].trim());
      }
      val = folded.filter(Boolean).join(" ");
    } else {
      val = val.replace(/^(["'])(.*)\1$/, "$2");
    }
    fm[key] = val;
  }
  return fm;
}

function stripFenced(text) {
  const out = [];
  let fenced = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (!fenced) out.push(line);
  }
  return out.join("\n");
}

function anchorsOf(filePath) {
  const seen = new Map();
  const found = new Set();
  const text = stripFenced(readFileSync(filePath, "utf8"));
  for (const line of text.split("\n")) {
    const h = line.match(/^#{1,6}\s+(.*?)\s*$/);
    if (!h) continue;
    const plain = h[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "");
    const slug = plain
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, "")
      .replace(/\s+/g, "-");
    const n = seen.get(slug) ?? 0;
    seen.set(slug, n + 1);
    found.add(n ? `${slug}-${n}` : slug);
  }
  return found;
}

function listSkills() {
  if (!existsSync(SKILLS_DIR)) return [];
  return readdirSync(SKILLS_DIR)
    .filter((d) => existsSync(join(SKILLS_DIR, d, "SKILL.md")))
    .sort();
}

const allFiles = walk(ROOT);
const skills = listSkills();
const principles = skills.filter((s) => s.startsWith("principle-"));
const commands = skills.filter((s) => !s.startsWith("principle-"));
const modeDir = existsSync(join(SKILLS_DIR, "norb-mode")) ? "norb-mode" : "poteto-mode";
const playbooksDir = join(SKILLS_DIR, modeDir, "playbooks");
const playbooks = existsSync(playbooksDir)
  ? readdirSync(playbooksDir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.slice(0, -3))
      .sort()
  : [];
const agents = existsSync(AGENTS_DIR)
  ? readdirSync(AGENTS_DIR)
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.slice(0, -3))
      .sort()
  : [];

// Gate 1: Zero brand leaks
if (phase >= 3) {
  for (const fp of allFiles) {
    const rel = relative(ROOT, fp).replace(/\\/g, "/");
    if (BRAND_EXEMPT.has(rel)) continue;
    if (rel.startsWith("skills/statechart/scripts/test/corpus/")) continue;
    const ext = rel.includes(".") ? "." + rel.split(".").pop().toLowerCase() : "";
    if (BINARY_EXTS.has(ext)) continue;
    let text = readFileSync(fp, "utf8");
    if (rel === "README.md") {
      text = text.replace(/^Forked from Lauren Tan's `pstack`.*$/m, "");
    }
    for (const { label, re } of BRAND_CHECKS) {
      re.lastIndex = 0;
      const m = text.match(re);
      if (m && m.length > 0) {
        fail(1, `${rel} contains ${m.length} match(es) for ${label}`);
      }
    }
  }
} else {
  for (const fp of allFiles) {
    const rel = relative(ROOT, fp).replace(/\\/g, "/");
    if (BRAND_EXEMPT.has(rel)) continue;
    if (rel.startsWith("skills/statechart/scripts/test/corpus/")) continue;
    const ext = rel.includes(".") ? "." + rel.split(".").pop().toLowerCase() : "";
    if (BINARY_EXTS.has(ext)) continue;
    let text = readFileSync(fp, "utf8");
    if (rel === "README.md") {
      text = text.replace(/^Forked from Lauren Tan's `pstack`.*$/m, "");
    }
    for (const { label, re } of BRAND_CHECKS) {
      re.lastIndex = 0;
      const m = text.match(re);
      if (m && m.length > 0) {
        fail(1, `${rel} contains ${m.length} match(es) for ${label}`);
      }
    }
  }
}

// Gate 2: Agent Skills spec compliance
const fmBySkill = new Map();
for (const skill of skills) {
  const fp = join(SKILLS_DIR, skill, "SKILL.md");
  const text = readFileSync(fp, "utf8");
  const fm = parseFrontmatter(text);
  fmBySkill.set(skill, { fm, text });
  if (!SKILL_NAME_RE.test(skill) || skill.length > 64) {
    fail(2, `skills/${skill} is not valid kebab-case <= 64 chars`);
  }
  if (fm.name !== skill) {
    fail(2, `skills/${skill}/SKILL.md frontmatter name ${JSON.stringify(fm.name ?? "")} does not match folder ${skill}`);
  }
  if (!fm.description || fm.description.trim().length < 5) {
    fail(2, `skills/${skill}/SKILL.md is missing a description`);
  }
}

// Gate 3: Zero duplicate target skill names (including packs.example.json)
if (existsSync(TEMPLATE_PACKS)) {
  try {
    const cfg = JSON.parse(readFileSync(TEMPLATE_PACKS, "utf8"));
    const seen = new Map(skills.map((s) => [s, "nstack"]));
    for (const pack of cfg.packs ?? []) {
      if (String(pack.license ?? "").toUpperCase() !== "MIT") {
        fail(
          3,
          `templates/packs.example.json pack "${pack.id}" must use an MIT license (got ${JSON.stringify(pack.license ?? "")})`,
        );
      }
      const names = [];
      if (Array.isArray(pack.include)) names.push(...pack.include);
      if (Array.isArray(pack.entries)) {
        for (const e of pack.entries) {
          names.push(e.name ?? e.path.split("/").pop());
        }
      }
      for (const raw of names) {
        const target = pack.rename?.[raw] ?? raw;
        if (seen.has(target) && seen.get(target) !== pack.id) {
          fail(3, `duplicate skill name "${target}" between ${seen.get(target)} and ${pack.id}`);
        }
        seen.set(target, pack.id);
      }
    }
  } catch (err) {
    fail(3, `templates/packs.example.json invalid JSON: ${err.message}`);
  }
}

// Gate 4: Context budgets and unhobbling check
if (phase >= 6) {
  const modePath = join(SKILLS_DIR, "norb-mode", "SKILL.md");
  if (!existsSync(modePath)) {
    fail(4, "skills/norb-mode/SKILL.md is missing");
  } else {
    const modeText = readFileSync(modePath, "utf8");
    const modeWords = modeText.trim().split(/\s+/).length;
    if (modeWords > 1850) {
      fail(4, `skills/norb-mode/SKILL.md has ${modeWords} words (cap 1850)`);
    }
    const prose = stripFenced(modeText).replace(/`[^`]+`/g, "");
    if (prose.includes("\u2192") || prose.includes("->")) {
      fail(4, "skills/norb-mode/SKILL.md contains arrow shorthand in prose");
    }
    const fm = fmBySkill.get("norb-mode")?.fm ?? {};
    if (String(fm["disable-model-invocation"]).toLowerCase() !== "true") {
      fail(4, "skills/norb-mode/SKILL.md must set disable-model-invocation: true (opt-in)");
    }
  }
  const workerPath = join(SKILLS_DIR, "norb-mode", "worker.md");
  if (existsSync(workerPath)) {
    const workerLines = readFileSync(workerPath, "utf8").trim().split(/\r?\n/).length;
    if (workerLines > 20) fail(4, `skills/norb-mode/worker.md has ${workerLines} lines (cap 20)`);
  }
  for (const pri of principles) {
    const dmi = String(fmBySkill.get(pri)?.fm["disable-model-invocation"] ?? "").toLowerCase();
    if (dmi !== "true") fail(4, `skills/${pri}/SKILL.md is missing disable-model-invocation: true`);
  }
  const ambient = skills.filter(
    (s) => String(fmBySkill.get(s)?.fm["disable-model-invocation"] ?? "").toLowerCase() !== "true",
  );
  if (ambient.length > 15) {
    fail(4, `nstack exposes ${ambient.length} ambient skills (cap 15): ${ambient.join(", ")}`);
  }
  const helpFm = fmBySkill.get("norb-help")?.fm ?? {};
  if (existsSync(join(SKILLS_DIR, "norb-help", "SKILL.md"))) {
    if (String(helpFm["disable-model-invocation"]).toLowerCase() !== "true") {
      fail(4, "skills/norb-help/SKILL.md should set disable-model-invocation: true");
    }
  }
  // Unhobbling booster check on norb-mode, new playbooks, and new principles
  for (const rel of NEW_UNHOBBLED_FILES) {
    const fp = join(ROOT, rel);
    if (!existsSync(fp)) continue;
    const prose = stripFenced(readFileSync(fp, "utf8"))
      .replace(/`[^`]+`/g, "")
      .replace(/"[^"]*"/g, "");
    const hits = prose.match(BOOSTER_RE);
    if (hits && hits.length > 0) {
      fail(4, `${rel} contains all-caps booster(s): ${[...new Set(hits)].join(", ")}`);
    }
  }
}

// Gate 5: Relative link and anchor integrity
const mdFiles = allFiles.filter((f) => f.endsWith(".md"));
for (const fp of mdFiles) {
  const rel = relative(ROOT, fp).replace(/\\/g, "/");
  if (rel.startsWith("skills/statechart/")) continue;
  const body = stripFenced(readFileSync(fp, "utf8"));
  for (const m of body.matchAll(LINK_RE)) {
    const href = m[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("/")) continue;
    const [target, anchor] = href.split("#");
    const norm = target ? posix.normalize(posix.join(posix.dirname(rel), target)).replace(/\/$/, "") : rel;
    if (norm.startsWith("..")) continue;
    const abs = join(ROOT, norm);
    if (!existsSync(abs)) {
      fail(5, `${rel} links to missing target ${href} (resolved ${norm})`);
    } else if (anchor && abs.endsWith(".md") && statSync(abs).isFile() && !anchorsOf(abs).has(anchor)) {
      fail(5, `${rel} links to missing anchor ${href}`);
    }
  }
}

// Gate 6: Doc and help parity
if (phase >= 6) {
  const readmePath = join(ROOT, "README.md");
  if (existsSync(readmePath)) {
    const readme = readFileSync(readmePath, "utf8");
    for (const s of skills) {
      if (!readme.includes(`./skills/${s}/SKILL.md`)) {
        fail(6, `README.md does not list skill ${s}`);
      }
    }
    for (const pb of playbooks) {
      if (!readme.includes(`./skills/norb-mode/playbooks/${pb}.md`)) {
        fail(6, `README.md does not list playbook ${pb}`);
      }
    }
    for (const ag of agents) {
      if (!readme.includes(`./agents/${ag}.md`)) {
        fail(6, `README.md does not link agent ${ag}`);
      }
    }
  }
  const helpPath = join(SKILLS_DIR, "norb-help", "SKILL.md");
  if (existsSync(helpPath)) {
    const helpText = readFileSync(helpPath, "utf8");
    for (const dropped of DROPPED_SKILLS) {
      const re = new RegExp(`\`/${dropped}\`|skills/${dropped}/`, "g");
      if (re.test(helpText)) fail(6, `skills/norb-help/SKILL.md still references dropped skill ${dropped}`);
    }
  }
}

// Gate 7: Model role parity
if (phase >= 4) {
  if (!existsSync(TEMPLATE_MODELS)) {
    fail(7, "templates/nstack-models.template.md is missing");
  } else {
    const tpl = readFileSync(TEMPLATE_MODELS, "utf8");
    const setupPath = join(SKILLS_DIR, "setup-nstack", "SKILL.md");
    const setup = existsSync(setupPath) ? readFileSync(setupPath, "utf8") : "";
    for (const retired of RETIRED_ROLES) {
      if (new RegExp(`^${retired}[^:]*:`, "m").test(tpl)) {
        fail(7, `templates/nstack-models.template.md still contains retired role "${retired}"`);
      }
    }
    const tplRoles = [...tpl.matchAll(/^([a-z][a-z ,-]+):\s+.+$/gm)].map((m) => m[1].trim());
    if (tplRoles.length === 0) fail(7, "templates/nstack-models.template.md defines no roles");
    for (const role of tplRoles) {
      if (setup && !setup.includes(role)) {
        fail(7, `skills/setup-nstack/SKILL.md does not list model role "${role}"`);
      }
    }
  }
}

// Gate 8: Harness adapter coverage
if (phase >= 3) {
  const requiredAdapters = ["claude-code.md", "opencode.md", "codex.md"];
  const adapterTexts = new Map();
  for (const name of requiredAdapters) {
    const fp = join(HARNESS_DIR, name);
    if (!existsSync(fp)) fail(8, `docs/harness/${name} is missing`);
    else adapterTexts.set(name, readFileSync(fp, "utf8"));
  }
  const optionalAntigravity = join(HARNESS_DIR, "antigravity.md");
  if (existsSync(optionalAntigravity)) {
    adapterTexts.set("antigravity.md", readFileSync(optionalAntigravity, "utf8"));
  }
  const usedTerms = new Set();
  for (const s of skills) {
    for (const fp of walk(join(SKILLS_DIR, s)).filter((f) => f.endsWith(".md"))) {
      const text = readFileSync(fp, "utf8");
      for (const { token, re } of HARNESS_TERMS) {
        if (re.test(text)) usedTerms.add(token);
      }
    }
  }
  for (const [name, body] of adapterTexts) {
    for (const token of usedTerms) {
      if (!body.includes(token)) {
        fail(8, `docs/harness/${name} is missing mapping entry for harness term "${token}"`);
      }
    }
  }
}

// Gate 9: License boundary
const licPath = join(ROOT, "LICENSE");
if (!existsSync(licPath) || !readFileSync(licPath, "utf8").includes("Lauren Tan")) {
  fail(9, "LICENSE is missing or removed Lauren Tan copyright");
}
if (!existsSync(join(ROOT, "NOTICE.md"))) {
  fail(9, "NOTICE.md is missing");
}
for (const fp of allFiles) {
  const rel = relative(ROOT, fp).replace(/\\/g, "/");
  if (rel === "scripts/check-nstack.mjs" || rel === "templates/packs.example.json") continue;
  const ext = rel.includes(".") ? "." + rel.split(".").pop().toLowerCase() : "";
  if (BINARY_EXTS.has(ext)) continue;
  const text = readFileSync(fp, "utf8");
  for (const marker of UNVERIFIED_MARKERS) {
    if (text.includes(marker)) {
      if (rel.startsWith("skills/")) {
        // Allow mentions inside playbooks/norb-help/precedence routing docs, forbid vendored skill SKILL.md bodies
        const isRoutingDoc =
          rel.startsWith("skills/norb-mode/") ||
          rel.startsWith("skills/norb-help/");
        if (!isRoutingDoc) {
          fail(9, `${rel} contains unverified/private pack marker "${marker.replace(/\n/g, "\\n")}"`);
        }
      }
    }
  }
}
if (strictOss) {
  const leakExempt = new Set(["LICENSE", "NOTICE.md", "scripts/check-nstack.mjs"]);
  const leaks = ["/home/norbert", "calxd", "yapper", "pay2sleep", "job-applier"];
  let tracked = [];
  try {
    tracked = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" })
      .split(/\r?\n/)
      .filter(Boolean);
  } catch (err) {
    fail(9, `--strict-oss could not list tracked files: ${err.message}`);
  }
  for (const rel of tracked) {
    if (leakExempt.has(rel)) continue;
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) continue;
    const st = lstatSync(abs);
    if (st.isSymbolicLink() || !st.isFile()) continue;
    const ext = rel.includes(".") ? "." + rel.split(".").pop().toLowerCase() : "";
    if (BINARY_EXTS.has(ext)) continue;
    const text = readFileSync(abs, "utf8").toLowerCase();
    for (const leak of leaks) {
      if (text.includes(leak)) {
        fail(9, `${rel} contains private workstation leak "${leak}"`);
      }
    }
  }
}

// Gate 10: Live workstation parity (opt-in via --check-installed)
if (checkInstalled) {
  const home = homedir();
  const ledgerPath = join(home, ".config", "nstack", "managed-links.json");
  if (!existsSync(ledgerPath)) {
    fail(10, `${ledgerPath} does not exist (Phase 7 cutover not run)`);
  } else {
    const auditDirs = [
      join(home, ".claude", "skills"),
      join(home, ".gemini", "config", "skills"),
      join(home, ".gemini", "skills"),
      join(home, ".agents", "skills"),
      join(home, ".gemini", "config", "plugins", "obsidian", "skills"),
      join(home, ".config", "opencode", "skills"),
    ];
    for (const d of auditDirs) {
      if (!existsSync(d)) continue;
      for (const entry of readdirSync(d)) {
        const p = join(d, entry);
        try {
          const lst = lstatSync(p);
          if (lst.isSymbolicLink() && !existsSync(p)) {
            fail(10, `broken symlink ${p} -> ${readlinkSync(p)}`);
          }
        } catch {
          fail(10, `unreadable entry ${p}`);
        }
      }
    }
  }
}

console.log(
  `nstack check (phase=${phase}): ${skills.length} skills (${commands.length} commands, ${principles.length} principles), ${playbooks.length} playbooks, ${agents.length} agents, ${allFiles.length} files`,
);
for (const w of warnings) console.log(`WARN ${w}`);
for (const f of failures.slice(0, 60)) console.log(`FAIL ${f}`);
if (failures.length > 60) console.log(`... and ${failures.length - 60} more failures`);
console.log(`${failures.length} failure(s), ${warnings.length} warning(s)`);
process.exit(failures.length > 0 ? 1 : 0);
