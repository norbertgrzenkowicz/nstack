import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const PROVIDERS = {
  "claude-code": {
    id: "claude-code",
    defaultEnabled: true,
    skillsDir: "~/.claude/skills",
    agentsDir: "~/.claude/agents",
    modelsTarget: "~/.claude/rules/nstack-models.md",
    dmiSupported: true,
    exposureMode: "all-symlinks",
    extraAuditDirs: [],
  },
  opencode: {
    id: "opencode",
    defaultEnabled: true,
    skillsDir: "~/.config/opencode/skills",
    configPath: "~/.config/opencode/opencode.json",
    modelsTarget: "~/.config/opencode/nstack-models.md",
    dmiSupported: false,
    exposureMode: "tier1-only-symlink",
    extraAuditDirs: [],
  },
  codex: {
    id: "codex",
    defaultEnabled: true,
    skillsDir: "~/.codex/skills",
    configPath: "~/.codex/config.toml",
    modelsTarget: "~/.codex/nstack-models.md",
    dmiSupported: false,
    exposureMode: "tier1-only-symlink",
    extraAuditDirs: ["~/.agents/skills"],
  },
  antigravity: {
    id: "antigravity",
    defaultEnabled: false,
    skillsDir: "~/.gemini/config/skills",
    dmiSupported: true,
    exposureMode: "all-symlinks",
    extraAuditDirs: ["~/.gemini/skills", "~/.agents/skills"],
  },
  cursor: {
    id: "cursor",
    defaultEnabled: false,
    skillsDir: "~/.cursor/skills",
    modelsTarget: "~/.cursor/rules/nstack-models.mdc",
    dmiSupported: true,
    exposureMode: "all-symlinks",
    extraAuditDirs: [],
  },
};

export const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const DEFAULT_REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

export function expandHome(p, homeDir = homedir()) {
  if (!p) return p;
  if (p === "~") return homeDir;
  if (p.startsWith("~/")) return join(homeDir, p.slice(2));
  return p;
}

export function isValidSkillName(name) {
  return typeof name === "string" && name.length <= 64 && SKILL_NAME_RE.test(name);
}

export function parseFrontmatter(text) {
  const m = String(text).match(/^---\r?\n([\s\S]*?)\r?\n---/);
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
      const block = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1].trim() === "")) {
        i++;
        block.push(lines[i].trim());
      }
      while (block.length > 0 && block[block.length - 1] === "") block.pop();
      val = val.startsWith("|") ? block.join("\n") : block.filter(Boolean).join(" ");
    } else {
      val = val.replace(/^(["'])(.*)\1$/, "$2");
    }
    fm[key] = val;
  }
  return fm;
}

function stripManagedHeader(body) {
  const lines = body.split(/\r?\n/);
  let i = 0;
  for (;;) {
    while (i < lines.length && lines[i].trim() === "") i++;
    const line = i < lines.length ? lines[i].trim() : "";
    if (/^<!-- nstack-(?:shim|note):/.test(line) && line.endsWith("-->")) {
      i++;
      continue;
    }
    break;
  }
  return lines.slice(i).join("\n");
}

export function patchFrontmatter(
  text,
  { targetName, forceDmi, packId, sourcePath, tier1Orchestrator } = {},
) {
  const m = String(text).match(/^(---\r?\n)([\s\S]*?)(\r?\n---)(?:\r?\n)?/);
  if (!m) return text;
  let fm = m[2];
  if (targetName) {
    if (/^name:.*$/m.test(fm)) fm = fm.replace(/^name:.*$/m, `name: ${targetName}`);
    else fm = `name: ${targetName}\n${fm}`;
  }
  if (forceDmi === true) {
    if (/^disable-model-invocation:.*$/m.test(fm)) {
      fm = fm.replace(/^disable-model-invocation:.*$/m, "disable-model-invocation: true");
    } else {
      fm = `${fm}\ndisable-model-invocation: true`;
    }
  }
  const header = `<!-- nstack-shim: pack=${packId} source=${sourcePath} (do not edit; re-run nstack-sync render) -->`;
  const note = tier1Orchestrator
    ? "<!-- nstack-note: sibling skills in this pack use disable-model-invocation: true; open sibling SKILL.md files with Read directly rather than the Skill tool -->"
    : null;
  const headerBlock = note ? `${header}\n${note}` : header;
  const body = stripManagedHeader(text.slice(m[0].length));
  const parts = [`${m[1]}${fm}${m[3]}`, "", headerBlock];
  if (body) parts.push("", body);
  return parts.join("\n");
}

export function makeWritableRecursive(dir) {
  if (!existsSync(dir)) return;
  try {
    chmodSync(dir, 0o755);
  } catch {}
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) makeWritableRecursive(p);
    else {
      try {
        chmodSync(p, (st.mode & 0o111) ? 0o755 : 0o644);
      } catch {}
    }
  }
}

function lstatSafe(p) {
  try {
    return lstatSync(p);
  } catch {
    return null;
  }
}

export function parseProviderList(value) {
  if (value == null || value === "") return null;
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [...value];
  const list = raw.map((s) => String(s).trim()).filter(Boolean);
  if (list.length === 0) return null;
  if (list.includes("all")) return Object.keys(PROVIDERS);
  for (const id of list) {
    if (!PROVIDERS[id]) throw new Error(`Unknown provider "${id}"`);
  }
  return [...new Set(list)];
}

export function resolvePackSkills(pack, { stateDir, homeDir = homedir() } = {}) {
  const resolved = [];
  const tier1List = pack.tier1 ?? [];
  if (Array.isArray(pack.entries)) {
    for (const e of pack.entries) {
      if (e.expose === "workspace-only") continue;
      const src = typeof e.path === "string" ? expandHome(e.path, homeDir) : "";
      const skillFile = join(src, "SKILL.md");
      if (!existsSync(skillFile)) continue;
      const name = e.name ?? src.replace(/\/+$/, "").split("/").pop();
      const targetName = pack.rename?.[name] ?? name;
      const isTier1 =
        e.dmi === false ||
        tier1List.includes(targetName) ||
        tier1List.includes(name) ||
        (e.dmi === undefined && pack.defaultDmi === false);
      const rawText = readFileSync(skillFile, "utf8");
      const rawHasDmi = /^disable-model-invocation:\s*true\b/m.test(rawText);
      const needsShim = targetName !== name || (!isTier1 && !rawHasDmi);
      resolved.push({ name, targetName, src, isTier1, needsShim });
    }
    return resolved;
  }

  let baseDir = null;
  if (pack.kind === "git") {
    const root = stateDir ?? join(homeDir, ".config", "nstack");
    const cloneDir = join(root, "sources", pack.id);
    if (existsSync(cloneDir)) baseDir = cloneDir;
    else if (pack.localFallback && existsSync(expandHome(pack.localFallback, homeDir))) {
      baseDir = expandHome(pack.localFallback, homeDir);
    }
  } else if (pack.path) {
    baseDir = expandHome(pack.path, homeDir);
  }
  if (!baseDir) return resolved;

  const skillsRoot =
    pack.skillsRoot && pack.skillsRoot !== "." ? join(baseDir, pack.skillsRoot) : baseDir;
  if (!existsSync(skillsRoot)) return resolved;

  const include = Array.isArray(pack.include) ? new Set(pack.include) : null;
  const exclude = new Set(pack.exclude ?? []);
  const tier1Set = new Set(tier1List);
  const hasPackShim = Boolean(
    pack.defaultDmi ||
      (pack.rename && Object.keys(pack.rename).length > 0) ||
      exclude.size > 0,
  );

  for (const name of readdirSync(skillsRoot).sort()) {
    if (exclude.has(name)) continue;
    if (include && !include.has(name)) continue;
    const src = join(skillsRoot, name);
    if (!existsSync(join(src, "SKILL.md"))) continue;
    const targetName = pack.rename?.[name] ?? name;
    const isTier1 = tier1Set.has(name) || tier1Set.has(targetName) || pack.defaultDmi === false;
    resolved.push({ name, targetName, src, isTier1, needsShim: hasPackShim });
  }
  return resolved;
}

export function collectDesiredLinks(
  cfg,
  {
    repoSkillsDir = join(DEFAULT_REPO_ROOT, "skills"),
    stateDir = join(homedir(), ".config", "nstack"),
    homeDir = homedir(),
  } = {},
) {
  const desired = new Map();
  if (existsSync(repoSkillsDir)) {
    for (const name of readdirSync(repoSkillsDir).sort()) {
      const dir = join(repoSkillsDir, name);
      if (!existsSync(join(dir, "SKILL.md"))) continue;
      if (!isValidSkillName(name)) {
        throw new Error(`Invalid skill name "${name}" in nstack core skills`);
      }
      const text = readFileSync(join(dir, "SKILL.md"), "utf8");
      const isTier1 = !/^disable-model-invocation:\s*true\b/m.test(text);
      desired.set(name, { target: dir, isTier1, origin: "nstack", needsShim: false });
    }
  }

  for (const pack of cfg.packs ?? []) {
    const entries = resolvePackSkills(pack, { stateDir, homeDir });
    for (const e of entries) {
      if (!isValidSkillName(e.targetName)) {
        throw new Error(`Invalid skill name "${e.targetName}" in pack "${pack.id}"`);
      }
      if (desired.has(e.targetName)) {
        throw new Error(
          `Skill name collision on "${e.targetName}" between ${desired.get(e.targetName).origin} and ${pack.id}`,
        );
      }
      const target = e.needsShim ? join(stateDir, "shims", pack.id, e.targetName) : e.src;
      desired.set(e.targetName, {
        target,
        isTier1: e.isTier1,
        origin: pack.id,
        needsShim: e.needsShim,
      });
    }
  }
  return desired;
}

function effectiveHarness(name, hCfg) {
  const provider = PROVIDERS[name] ?? {};
  const merged = { ...provider, ...hCfg };
  if (merged.enabled === undefined) merged.enabled = provider.defaultEnabled ?? false;
  return merged;
}

export function planHarnessSync(
  cfg,
  desired,
  prevLedger = { harnesses: {} },
  { homeDir = homedir(), onlyProviders } = {},
) {
  const tier1 = [...desired.entries()]
    .filter(([, info]) => info.isTier1)
    .map(([slug]) => slug)
    .sort();
  const budget = cfg.tier1Budget ?? 15;
  const budgetExceeded = tier1.length > budget;
  const selected = parseProviderList(onlyProviders);
  const onlySet = selected ? new Set(selected) : null;
  const harnesses = {};

  for (const [hName, rawCfg] of Object.entries(cfg.harnesses ?? {})) {
    const hCfg = effectiveHarness(hName, rawCfg);
    if (!hCfg.enabled) continue;
    if (onlySet && !onlySet.has(hName)) continue;

    const skillsDir = expandHome(hCfg.skillsDir, homeDir);
    const agentsDir = hCfg.agentsDir ? expandHome(hCfg.agentsDir, homeDir) : null;
    const modelsTarget = hCfg.modelsTarget ? expandHome(hCfg.modelsTarget, homeDir) : null;
    const exposureMode = hCfg.exposureMode ?? "all-symlinks";
    const tier1Only = exposureMode === "tier1-only-symlink";
    const desiredLinks = [];
    const missingTargets = [];
    const managed = [];

    for (const [slug, info] of desired) {
      if (tier1Only && !info.isTier1) continue;
      if (!existsSync(info.target)) {
        missingTargets.push({ slug, target: info.target });
        continue;
      }
      const linkPath = join(skillsDir, slug);
      if (resolve(linkPath) !== resolve(info.target)) {
        desiredLinks.push({ slug, linkPath, target: info.target });
      }
      managed.push(slug);
    }
    managed.sort();

    const managedSet = new Set(managed);
    const prevList = prevLedger?.harnesses?.[hName] ?? [];
    const toPrune = [];
    for (const oldSlug of prevList) {
      if (managedSet.has(oldSlug)) continue;
      toPrune.push({ slug: oldSlug, linkPath: join(skillsDir, oldSlug) });
    }

    harnesses[hName] = {
      skillsDir,
      agentsDir,
      modelsTarget,
      exposureMode,
      desiredLinks,
      missingTargets,
      toPrune,
      managed,
    };
  }

  return { tier1, budget, budgetExceeded, harnesses };
}

export function renderShims(
  cfg,
  { stateDir = join(homedir(), ".config", "nstack"), homeDir = homedir(), dryRun = false } = {},
) {
  const shimsRoot = join(stateDir, "shims");
  let renderedCount = 0;
  const packs = [];
  const details = [];

  for (const pack of cfg.packs ?? []) {
    const entries = resolvePackSkills(pack, { stateDir, homeDir });
    const shimmedEntries = entries.filter((e) => e.needsShim);
    if (shimmedEntries.length === 0) continue;

    const packShimRoot = join(shimsRoot, pack.id);
    if (!dryRun) {
      if (existsSync(packShimRoot)) {
        makeWritableRecursive(packShimRoot);
        rmSync(packShimRoot, { recursive: true, force: true });
      }
      mkdirSync(packShimRoot, { recursive: true });
    }

    const skills = [];
    for (const entry of shimmedEntries) {
      const dst = join(packShimRoot, entry.targetName);
      renderedCount++;
      skills.push(entry.targetName);
      if (dryRun) continue;
      mkdirSync(dst, { recursive: true });
      const rawSkill = readFileSync(join(entry.src, "SKILL.md"), "utf8");
      const patched = patchFrontmatter(rawSkill, {
        targetName: entry.targetName !== entry.name ? entry.targetName : null,
        forceDmi: !entry.isTier1,
        packId: pack.id,
        sourcePath: entry.src,
        tier1Orchestrator: entry.isTier1 && entries.some((s) => !s.isTier1),
      });
      writeFileSync(join(dst, "SKILL.md"), patched, "utf8");
      chmodSync(join(dst, "SKILL.md"), 0o444);

      for (const child of readdirSync(entry.src)) {
        if (child === "SKILL.md") continue;
        const cSrc = join(entry.src, child);
        const cDst = join(dst, child);
        if (child === "scripts" && pack.copyScripts) {
          cpSync(cSrc, cDst, { recursive: true });
        } else {
          symlinkSync(cSrc, cDst);
        }
      }
      chmodSync(dst, 0o555);
    }
    if (!dryRun) chmodSync(packShimRoot, 0o555);
    packs.push(pack.id);
    details.push({ id: pack.id, count: skills.length, skills });
  }

  return { renderedCount, packs, details };
}

export function applySync(
  cfg,
  {
    repoSkillsDir = join(DEFAULT_REPO_ROOT, "skills"),
    repoAgentsDir = join(dirname(repoSkillsDir), "agents"),
    stateDir = join(homedir(), ".config", "nstack"),
    homeDir = homedir(),
    dryRun = false,
    onlyProviders,
  } = {},
) {
  const desired = collectDesiredLinks(cfg, { repoSkillsDir, stateDir, homeDir });
  const ledgerPath = join(stateDir, "managed-links.json");
  const prevLedger = existsSync(ledgerPath)
    ? JSON.parse(readFileSync(ledgerPath, "utf8"))
    : { harnesses: {}, agents: {}, models: {} };
  const plan = planHarnessSync(cfg, desired, prevLedger, { homeDir, onlyProviders });
  if (plan.tier1.length > plan.budget) {
    throw new Error(
      `Tier-1 count (${plan.tier1.length}) exceeds tier1Budget (${plan.budget}): ${plan.tier1.join(", ")}`,
    );
  }

  const warnings = [];
  const nextLedger = {
    updatedAt: new Date().toISOString(),
    harnesses: { ...(prevLedger?.harnesses ?? {}) },
    agents: { ...(prevLedger?.agents ?? {}) },
    models: { ...(prevLedger?.models ?? {}) },
  };
  const modelsSrc = join(stateDir, "nstack-models.md");
  const hasModelsSrc = existsSync(modelsSrc);
  const hasRepoAgents = Boolean(repoAgentsDir && existsSync(repoAgentsDir));

  for (const [hName, hPlan] of Object.entries(plan.harnesses)) {
    if (!dryRun) mkdirSync(hPlan.skillsDir, { recursive: true });

    for (const missing of hPlan.missingTargets ?? []) {
      warnings.push(
        `[${hName}] missing target ${missing.target} (run nstack-sync render first?)`,
      );
    }

    for (const link of hPlan.desiredLinks) {
      const st = lstatSafe(link.linkPath);
      if (st) {
        if (st.isSymbolicLink()) {
          let current = null;
          try {
            current = readlinkSync(link.linkPath);
          } catch {}
          if (current === link.target) continue;
          if (!dryRun) {
            rmSync(link.linkPath);
            symlinkSync(link.target, link.linkPath);
          }
        } else {
          warnings.push(
            `[${hName}] skipping non-symlink existing path ${link.linkPath}`,
          );
        }
      } else if (!dryRun) {
        symlinkSync(link.target, link.linkPath);
      }
    }

    for (const prune of hPlan.toPrune) {
      if (!lstatSafe(prune.linkPath)?.isSymbolicLink()) continue;
      if (!dryRun) rmSync(prune.linkPath);
    }

    nextLedger.harnesses[hName] = hPlan.managed;

    hPlan.agentLinks = [];
    hPlan.agentsToPrune = [];
    if (hPlan.agentsDir && hasRepoAgents) {
      const managedAgents = [];
      if (!dryRun) mkdirSync(hPlan.agentsDir, { recursive: true });

      for (const file of readdirSync(repoAgentsDir).sort()) {
        if (!file.endsWith(".md")) continue;
        const src = join(repoAgentsDir, file);
        const dst = join(hPlan.agentsDir, file);
        managedAgents.push(file);
        hPlan.agentLinks.push({ file, src, dst });
        const st = lstatSafe(dst);
        if (st) {
          if (st.isSymbolicLink()) {
            let current = null;
            try {
              current = readlinkSync(dst);
            } catch {}
            if (current === src) continue;
            if (!dryRun) {
              rmSync(dst);
              symlinkSync(src, dst);
            }
          } else {
            warnings.push(`[${hName}:agent] skipping non-symlink existing path ${dst}`);
          }
        } else if (!dryRun) {
          symlinkSync(src, dst);
        }
      }

      const managedAgentSet = new Set(managedAgents);
      const prevAgents = prevLedger?.agents?.[hName] ?? [];
      for (const oldAgent of prevAgents) {
        if (managedAgentSet.has(oldAgent)) continue;
        const oldPath = join(hPlan.agentsDir, oldAgent);
        hPlan.agentsToPrune.push({ file: oldAgent, linkPath: oldPath });
        if (!lstatSafe(oldPath)?.isSymbolicLink()) continue;
        if (!dryRun) rmSync(oldPath);
      }
      nextLedger.agents[hName] = managedAgents.sort();
    }

    hPlan.modelAction = null;
    if (hPlan.modelsTarget && hasModelsSrc) {
      const modelsDst = hPlan.modelsTarget;
      if (modelsDst.endsWith(".mdc")) {
        hPlan.modelAction = { mode: "mdc", src: modelsSrc, target: modelsDst };
        if (!dryRun) {
          mkdirSync(dirname(modelsDst), { recursive: true });
          const st = lstatSafe(modelsDst);
          if (st?.isSymbolicLink()) rmSync(modelsDst);
          const raw = readFileSync(modelsSrc, "utf8");
          const body = /^---\r?\n/.test(raw)
            ? raw
            : `---\ndescription: nstack model roles, reasoning budget, and multi-harness spawn table\nalwaysApply: true\n---\n\n${raw}`;
          writeFileSync(modelsDst, body, "utf8");
        }
        nextLedger.models[hName] = { target: modelsDst, mode: "mdc" };
      } else {
        hPlan.modelAction = { mode: "symlink", src: modelsSrc, target: modelsDst };
        const st = lstatSafe(modelsDst);
        if (st) {
          if (st.isSymbolicLink()) {
            let current = null;
            try {
              current = readlinkSync(modelsDst);
            } catch {}
            if (current !== modelsSrc && !dryRun) {
              rmSync(modelsDst);
              symlinkSync(modelsSrc, modelsDst);
            }
          } else {
            warnings.push(`[${hName}:models] skipping non-symlink existing path ${modelsDst}`);
          }
        } else if (!dryRun) {
          mkdirSync(dirname(modelsDst), { recursive: true });
          symlinkSync(modelsSrc, modelsDst);
        }
        nextLedger.models[hName] = { target: modelsDst, mode: "symlink" };
      }
    }
  }

  if (!dryRun) {
    mkdirSync(stateDir, { recursive: true });
    writeFileSync(ledgerPath, `${JSON.stringify(nextLedger, null, 2)}\n`, "utf8");
  }

  return {
    desiredCount: desired.size,
    tier1: plan.tier1,
    budget: plan.budget,
    harnesses: plan.harnesses,
    warnings,
    ledgerPath,
  };
}

function providerConfig(id) {
  const p = PROVIDERS[id];
  const out = { enabled: true, skillsDir: p.skillsDir };
  if (p.agentsDir) out.agentsDir = p.agentsDir;
  if (p.configPath) out.configPath = p.configPath;
  if (p.modelsTarget) out.modelsTarget = p.modelsTarget;
  out.dmiSupported = p.dmiSupported;
  out.exposureMode = p.exposureMode;
  out.extraAuditDirs = p.extraAuditDirs ?? [];
  return out;
}

export function buildInitialPacksConfig(repoRoot = DEFAULT_REPO_ROOT, providers) {
  const cfg = JSON.parse(
    readFileSync(join(repoRoot, "templates", "packs.example.json"), "utf8"),
  );
  cfg.harnesses = cfg.harnesses ?? {};
  const providerList = parseProviderList(providers);
  if (providerList) {
    const filter = new Set(providerList);
    for (const id of filter) {
      if (!cfg.harnesses[id]) cfg.harnesses[id] = providerConfig(id);
    }
    for (const id of Object.keys(cfg.harnesses)) {
      cfg.harnesses[id].enabled = filter.has(id);
    }
  }
  return cfg;
}

export function initStateDir({
  repoRoot = DEFAULT_REPO_ROOT,
  stateDir = join(homedir(), ".config", "nstack"),
  providers,
  force = false,
  dryRun = false,
} = {}) {
  const created = [];
  const skipped = [];
  const packsPath = join(stateDir, "packs.json");
  const modelsPath = join(stateDir, "nstack-models.md");
  const templateModelsPath = join(repoRoot, "templates", "nstack-models.template.md");

  if (!dryRun) mkdirSync(stateDir, { recursive: true });

  if (!existsSync(packsPath) || force) {
    const cfg = buildInitialPacksConfig(repoRoot, providers);
    if (!dryRun) writeFileSync(packsPath, `${JSON.stringify(cfg, null, 2)}\n`, "utf8");
    created.push(packsPath);
  } else {
    skipped.push(packsPath);
  }

  if (!existsSync(modelsPath) || force) {
    const template = readFileSync(templateModelsPath, "utf8");
    if (!dryRun) writeFileSync(modelsPath, template, "utf8");
    created.push(modelsPath);
  } else {
    skipped.push(modelsPath);
  }

  return { created, skipped, packsPath, modelsPath };
}

export function runDoctor(
  cfg,
  { stateDir = join(homedir(), ".config", "nstack"), homeDir = homedir() } = {},
) {
  const issues = [];
  for (const [hName, rawCfg] of Object.entries(cfg.harnesses ?? {})) {
    const hCfg = effectiveHarness(hName, rawCfg);
    if (!hCfg.enabled) continue;
    const dirs = [
      expandHome(hCfg.skillsDir, homeDir),
      ...(hCfg.extraAuditDirs ?? []).map((d) => expandHome(d, homeDir)),
    ];
    const uniqueDirs = [...new Set(dirs)];
    const seen = new Map();
    for (const d of uniqueDirs) {
      if (!existsSync(d)) continue;
      for (const name of readdirSync(d).sort()) {
        if (name.startsWith(".")) continue;
        const p = join(d, name);
        const st = lstatSafe(p);
        if (st?.isSymbolicLink() && !existsSync(p)) {
          let target = "";
          try {
            target = readlinkSync(p);
          } catch {}
          issues.push({
            level: "error",
            harness: hName,
            kind: "broken-symlink",
            message: `broken symlink ${p} -> ${target}`,
            path: p,
          });
          continue;
        }
        if (seen.has(name)) {
          issues.push({
            level: "warn",
            harness: hName,
            kind: "duplicate-skill",
            message: `duplicate "${name}" in ${seen.get(name)} and ${d}`,
            path: p,
          });
        } else {
          seen.set(name, d);
        }
      }
    }
    if (hCfg.agentsDir) {
      const agentsDir = expandHome(hCfg.agentsDir, homeDir);
      if (existsSync(agentsDir)) {
        for (const name of readdirSync(agentsDir).sort()) {
          if (name.startsWith(".")) continue;
          const p = join(agentsDir, name);
          const st = lstatSafe(p);
          if (st?.isSymbolicLink() && !existsSync(p)) {
            let target = "";
            try {
              target = readlinkSync(p);
            } catch {}
            issues.push({
              level: "error",
              harness: `${hName}:agent`,
              kind: "broken-symlink",
              message: `broken symlink ${p} -> ${target}`,
              path: p,
            });
          }
        }
      }
    }
    if (hCfg.modelsTarget) {
      const modelsDst = expandHome(hCfg.modelsTarget, homeDir);
      const st = lstatSafe(modelsDst);
      if (st?.isSymbolicLink() && !existsSync(modelsDst)) {
        let target = "";
        try {
          target = readlinkSync(modelsDst);
        } catch {}
        issues.push({
          level: "error",
          harness: `${hName}:models`,
          kind: "broken-symlink",
          message: `broken symlink ${modelsDst} -> ${target}`,
          path: modelsDst,
        });
      }
    }
  }
  return { ok: issues.length === 0, issues };
}

export const GENERATED_GLOBAL_RULES_MARKER = "<!-- Generated by nstack-sync;";

function atomicWriteFile(dst, content) {
  mkdirSync(dirname(dst), { recursive: true });
  const tmp = `${dst}.nstack-sync.${process.pid}.tmp`;
  try {
    writeFileSync(tmp, content, "utf8");
    renameSync(tmp, dst);
  } catch (err) {
    try {
      rmSync(tmp, { force: true });
    } catch {}
    throw err;
  }
}

function atomicSymlink(target, dst) {
  mkdirSync(dirname(dst), { recursive: true });
  const tmp = `${dst}.nstack-sync.${process.pid}.tmp`;
  try {
    rmSync(tmp, { force: true });
    symlinkSync(target, tmp);
    renameSync(tmp, dst);
  } catch (err) {
    try {
      rmSync(tmp, { force: true });
    } catch {}
    throw err;
  }
}

export function syncGlobalRules(cfg, opts = {}) {
  const {
    stateDir = join(homedir(), ".config", "nstack"),
    homeDir = homedir(),
    dryRun = false,
    force = false,
    only = null,
  } = opts;
  const globalRules = join(stateDir, "global-rules.md");
  if (!existsSync(globalRules)) return { updated: [], skipped: [], warnings: [] };
  const modelsPath = join(stateDir, "nstack-models.md");
  const updated = [];
  const skipped = [];
  const warnings = [];
  const enabled = (id) =>
    Boolean(cfg.harnesses?.[id]?.enabled) && (!only || only.has(id));

  const syncSymlinkTarget = (hName, dst) => {
    const st = lstatSafe(dst);
    if (st) {
      if (st.isDirectory()) {
        skipped.push(hName);
        warnings.push(`[${hName}:global-rules] skipping existing directory ${dst}`);
        return;
      }
      if (!st.isSymbolicLink() && !force) {
        skipped.push(hName);
        warnings.push(
          `[${hName}:global-rules] skipping unmanaged existing file ${dst} (pass --force to replace)`,
        );
        return;
      }
      if (st.isSymbolicLink()) {
        let current = null;
        try {
          current = readlinkSync(dst);
        } catch {}
        if (current === globalRules) {
          updated.push(hName);
          return;
        }
      }
    }
    if (!dryRun) atomicSymlink(globalRules, dst);
    updated.push(hName);
  };

  if (enabled("claude-code")) {
    syncSymlinkTarget("claude-code", join(homeDir, ".claude", "rules", "global-rules.md"));
  }
  if (enabled("opencode")) {
    syncSymlinkTarget("opencode", join(homeDir, ".config", "opencode", "AGENTS.md"));
  }
  if (enabled("codex")) {
    const out = join(homeDir, ".codex", "AGENTS.md");
    const st = lstatSafe(out);
    if (st?.isDirectory()) {
      skipped.push("codex");
      warnings.push(`[codex:global-rules] skipping existing directory ${out}`);
    } else {
      let unmanaged = false;
      if (st && !st.isSymbolicLink()) {
        const existing = readFileSync(out, "utf8");
        unmanaged = !existing.startsWith(GENERATED_GLOBAL_RULES_MARKER);
      }
      if (unmanaged && !force) {
        skipped.push("codex");
        warnings.push(
          `[codex:global-rules] skipping unmanaged existing file ${out} (pass --force to overwrite)`,
        );
      } else {
        if (!dryRun) {
          const chunks = [
            `${GENERATED_GLOBAL_RULES_MARKER} edit ~/.config/nstack/global-rules.md or nstack-models.md -->\n`,
            readFileSync(globalRules, "utf8").trimEnd(),
          ];
          if (existsSync(modelsPath)) {
            chunks.push("---", readFileSync(modelsPath, "utf8").trimEnd());
          }
          atomicWriteFile(out, `${chunks.join("\n\n")}\n`);
        }
        updated.push("codex");
      }
    }
  }

  return { updated, skipped, warnings };
}

export { lstatSafe };
