#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_SKILLS = join(REPO_ROOT, "skills");
const REPO_AGENTS = join(REPO_ROOT, "agents");

function expandHome(p) {
  if (!p) return p;
  if (p === "~") return homedir();
  if (p.startsWith("~/")) return join(homedir(), p.slice(2));
  return p;
}

function parseArgs(argv) {
  const opts = {
    cmd: "doctor",
    dryRun: false,
    withCursor: false,
    configPath: null,
    stateDir: join(homedir(), ".config", "nstack"),
  };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--with-cursor") opts.withCursor = true;
    else if (a === "--config" && argv[i + 1]) opts.configPath = expandHome(argv[++i]);
    else if (a === "--state-dir" && argv[i + 1]) opts.stateDir = expandHome(argv[++i]);
    else if (a === "-h" || a === "--help") opts.cmd = "help";
    else rest.push(a);
  }
  if (opts.cmd !== "help" && rest[0]) opts.cmd = rest[0];
  if (!opts.configPath) opts.configPath = join(opts.stateDir, "packs.json");
  return opts;
}

function usage() {
  console.log(`Usage: nstack-sync.mjs <command> [options]

Commands:
  update          Pull remote git packs and pin commits in packs.lock.json
  render          Build isolated per-pack shadow shims under <state-dir>/shims/<pack-id>/
  apply           Sync nstack + enabled pack symlinks across configured harnesses
  check-upstream  Check pinned git pack commits against remotes
  doctor          Audit live harness dirs for drift, duplicates, and broken symlinks

Options:
  --dry-run            Print planned changes without modifying disk
  --with-cursor        Include optional Cursor harness export
  --config <path>      Override packs.json path (defaults to ~/.config/nstack/packs.json)
  --state-dir <path>   Override state directory (defaults to ~/.config/nstack)
`);
}

function makeWritableRecursive(dir) {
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

function patchFrontmatter(text, { targetName, forceDmi, packId, sourcePath, tier1Orchestrator }) {
  const m = text.match(/^(---\r?\n)([\s\S]*?)(\r?\n---)/);
  if (!m) return text;
  let fm = m[2];
  if (targetName) {
    if (/^name:/m.test(fm)) fm = fm.replace(/^name:.*$/m, `name: ${targetName}`);
    else fm = `name: ${targetName}\n` + fm;
  }
  if (forceDmi === true) {
    if (/^disable-model-invocation:/m.test(fm)) {
      fm = fm.replace(/^disable-model-invocation:.*$/m, "disable-model-invocation: true");
    } else {
      fm = fm + "\ndisable-model-invocation: true";
    }
  }
  const header = `<!-- nstack-shim: pack=${packId} source=${sourcePath} (do not edit; re-run nstack-sync render) -->\n`;
  const orchestratorNote = tier1Orchestrator
    ? `\n<!-- nstack-note: sibling skills in this pack use disable-model-invocation: true; open sibling SKILL.md files with Read directly rather than the Skill tool -->\n`
    : "";
  return m[1] + fm + m[3] + "\n" + header + orchestratorNote + text.slice(m[0].length).replace(/^\r?\n/, "");
}

function loadConfig(opts) {
  const fallback = join(REPO_ROOT, "templates", "packs.example.json");
  const path = existsSync(opts.configPath) ? opts.configPath : fallback;
  const cfg = JSON.parse(readFileSync(path, "utf8"));
  if (opts.withCursor && cfg.harnesses?.cursor) cfg.harnesses.cursor.enabled = true;
  return { cfg, path };
}

function resolvePackSkills(pack, stateDir) {
  const resolved = [];
  if (Array.isArray(pack.entries)) {
    for (const e of pack.entries) {
      if (e.expose === "workspace-only") continue;
      const src = expandHome(e.path);
      const skillFile = join(src, "SKILL.md");
      if (!existsSync(skillFile)) {
        if (!pack.optional) {
          console.warn(`WARN [${pack.id}] missing skill source ${src}`);
        }
        continue;
      }
      const name = e.name ?? src.split("/").pop();
      const targetName = pack.rename?.[name] ?? name;
      const isTier1 =
        e.dmi === false ||
        (pack.tier1 ?? []).includes(targetName) ||
        (pack.tier1 ?? []).includes(name) ||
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
    const cloneDir = join(stateDir, "sources", pack.id);
    if (existsSync(cloneDir)) baseDir = cloneDir;
    else if (pack.localFallback && existsSync(expandHome(pack.localFallback))) baseDir = expandHome(pack.localFallback);
  } else if (pack.path) {
    baseDir = expandHome(pack.path);
  }
  if (!baseDir) return resolved;

  const skillsRoot = pack.skillsRoot && pack.skillsRoot !== "." ? join(baseDir, pack.skillsRoot) : baseDir;
  if (!existsSync(skillsRoot)) return resolved;

  const include = Array.isArray(pack.include) ? new Set(pack.include) : null;
  const exclude = new Set(pack.exclude ?? []);
  const tier1Set = new Set(pack.tier1 ?? []);
  const hasPackShim = Boolean(pack.defaultDmi || (pack.rename && Object.keys(pack.rename).length > 0) || exclude.size > 0);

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

function cmdRender(opts) {
  const { cfg, path } = loadConfig(opts);
  const shimsRoot = join(opts.stateDir, "shims");
  console.log(`render: config=${path} shims=${shimsRoot}${opts.dryRun ? " (dry-run)" : ""}`);

  let renderedCount = 0;
  for (const pack of cfg.packs ?? []) {
    const entries = resolvePackSkills(pack, opts.stateDir);
    const shimmedEntries = entries.filter((e) => e.needsShim);
    if (shimmedEntries.length === 0) continue;

    const packShimRoot = join(shimsRoot, pack.id);
    if (!opts.dryRun) {
      if (existsSync(packShimRoot)) {
        makeWritableRecursive(packShimRoot);
        rmSync(packShimRoot, { recursive: true, force: true });
      }
      mkdirSync(packShimRoot, { recursive: true });
    }

    for (const entry of shimmedEntries) {
      const dst = join(packShimRoot, entry.targetName);
      renderedCount++;
      if (opts.dryRun) {
        console.log(`  [shim] ${pack.id}/${entry.targetName} <- ${entry.src} (dmi=${!entry.isTier1})`);
        continue;
      }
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
    if (!opts.dryRun) chmodSync(packShimRoot, 0o555);
  }
  console.log(`render: processed ${renderedCount} shimmed skill(s)`);
}

function collectDesiredLinks(cfg, stateDir) {
  const desired = new Map();
  // Core nstack skills
  for (const name of readdirSync(REPO_SKILLS).sort()) {
    const dir = join(REPO_SKILLS, name);
    if (!existsSync(join(dir, "SKILL.md"))) continue;
    const text = readFileSync(join(dir, "SKILL.md"), "utf8");
    const isTier1 = !/^disable-model-invocation:\s*true\b/m.test(text);
    desired.set(name, { target: dir, isTier1, origin: "nstack" });
  }
  // External packs
  for (const pack of cfg.packs ?? []) {
    const entries = resolvePackSkills(pack, stateDir);
    for (const e of entries) {
      const target = e.needsShim ? join(stateDir, "shims", pack.id, e.targetName) : e.src;
      if (desired.has(e.targetName)) {
        throw new Error(`Skill name collision on "${e.targetName}" between ${desired.get(e.targetName).origin} and ${pack.id}`);
      }
      desired.set(e.targetName, { target, isTier1: e.isTier1, origin: pack.id });
    }
  }
  return desired;
}

function cmdApply(opts) {
  const { cfg, path } = loadConfig(opts);
  const desired = collectDesiredLinks(cfg, opts.stateDir);
  const tier1 = [...desired.entries()].filter(([, v]) => v.isTier1).map(([k]) => k);
  const budget = cfg.tier1Budget ?? 15;
  if (tier1.length > budget) {
    console.error(`FAIL Tier-1 count (${tier1.length}) exceeds tier1Budget (${budget}): ${tier1.join(", ")}`);
    process.exit(1);
  }

  const ledgerPath = join(opts.stateDir, "managed-links.json");
  const prevLedger = existsSync(ledgerPath)
    ? JSON.parse(readFileSync(ledgerPath, "utf8"))
    : { harnesses: {}, agents: {}, models: {} };
  const nextLedger = {
    updatedAt: new Date().toISOString(),
    config: path,
    harnesses: {},
    agents: {},
    models: {},
  };

  for (const [hName, hCfg] of Object.entries(cfg.harnesses ?? {})) {
    if (!hCfg.enabled) continue;
    const skillsDir = expandHome(hCfg.skillsDir);
    const tier1Only = hCfg.exposureMode === "tier1-only-symlink";
    const managed = [];
    if (!opts.dryRun) mkdirSync(skillsDir, { recursive: true });

    for (const [slug, info] of desired) {
      if (tier1Only && !info.isTier1) continue;
      if (!existsSync(info.target)) {
        console.warn(`WARN [${hName}] missing target ${info.target} (run nstack-sync render first?)`);
        continue;
      }
      const linkPath = join(skillsDir, slug);
      if (resolve(linkPath) === resolve(info.target)) continue;
      managed.push(slug);
      if (opts.dryRun) {
        console.log(`  [${hName}] ${linkPath} -> ${info.target}`);
        continue;
      }
      if (existsSync(linkPath) || lstatSafe(linkPath)) {
        const st = lstatSync(linkPath);
        if (st.isSymbolicLink()) {
          if (readlinkSync(linkPath) === info.target) continue;
          rmSync(linkPath);
        } else {
          console.warn(`WARN [${hName}] skipping non-symlink existing path ${linkPath}`);
          continue;
        }
      }
      symlinkSync(info.target, linkPath);
    }

    // Prune previously managed links no longer desired
    const prevList = prevLedger.harnesses?.[hName] ?? [];
    for (const oldSlug of prevList) {
      if (managed.includes(oldSlug)) continue;
      const oldPath = join(skillsDir, oldSlug);
      if (lstatSafe(oldPath)?.isSymbolicLink()) {
        if (opts.dryRun) console.log(`  [${hName}] prune ${oldPath}`);
        else rmSync(oldPath);
      }
    }
    nextLedger.harnesses[hName] = managed.sort();

    // Sync harness agent definitions from REPO_AGENTS when configured
    if (hCfg.agentsDir && existsSync(REPO_AGENTS)) {
      const agentsDir = expandHome(hCfg.agentsDir);
      const managedAgents = [];
      if (!opts.dryRun) mkdirSync(agentsDir, { recursive: true });

      for (const file of readdirSync(REPO_AGENTS).sort()) {
        if (!file.endsWith(".md")) continue;
        const src = join(REPO_AGENTS, file);
        const dst = join(agentsDir, file);
        managedAgents.push(file);
        if (opts.dryRun) {
          console.log(`  [${hName}:agent] ${dst} -> ${src}`);
          continue;
        }
        const st = lstatSafe(dst);
        if (st) {
          if (st.isSymbolicLink()) {
            if (readlinkSync(dst) === src) continue;
            rmSync(dst);
          } else {
            console.warn(`WARN [${hName}:agent] skipping non-symlink existing path ${dst}`);
            continue;
          }
        }
        symlinkSync(src, dst);
      }

      const prevAgents = prevLedger.agents?.[hName] ?? [];
      for (const oldAgent of prevAgents) {
        if (managedAgents.includes(oldAgent)) continue;
        const oldPath = join(agentsDir, oldAgent);
        if (lstatSafe(oldPath)?.isSymbolicLink()) {
          if (opts.dryRun) console.log(`  [${hName}:agent] prune ${oldPath}`);
          else rmSync(oldPath);
        }
      }
      nextLedger.agents[hName] = managedAgents.sort();
    }

    // Sync shared nstack-models.md to harness modelsTarget when configured
    if (hCfg.modelsTarget) {
      const modelsSrc = join(opts.stateDir, "nstack-models.md");
      const modelsDst = expandHome(hCfg.modelsTarget);
      if (!existsSync(modelsSrc)) {
        console.log(`NOTE [${hName}:models] skipping ${modelsDst} (${modelsSrc} not found)`);
      } else if (modelsDst.endsWith(".mdc")) {
        if (opts.dryRun) {
          console.log(`  [${hName}:models] render ${modelsDst} <- ${modelsSrc}`);
        } else {
          mkdirSync(dirname(modelsDst), { recursive: true });
          const st = lstatSafe(modelsDst);
          if (st?.isSymbolicLink()) rmSync(modelsDst);
          const raw = readFileSync(modelsSrc, "utf8");
          const body = raw.startsWith("---\n")
            ? raw
            : `---\ndescription: nstack model roles, reasoning budget, and multi-harness spawn table\nalwaysApply: true\n---\n\n${raw}`;
          writeFileSync(modelsDst, body, "utf8");
        }
        nextLedger.models[hName] = { target: modelsDst, mode: "mdc" };
      } else {
        if (opts.dryRun) {
          console.log(`  [${hName}:models] ${modelsDst} -> ${modelsSrc}`);
        } else {
          mkdirSync(dirname(modelsDst), { recursive: true });
          const st = lstatSafe(modelsDst);
          let writeLink = true;
          if (st) {
            if (st.isSymbolicLink()) {
              if (readlinkSync(modelsDst) === modelsSrc) writeLink = false;
              else rmSync(modelsDst);
            } else {
              console.warn(`WARN [${hName}:models] skipping non-symlink existing path ${modelsDst}`);
              writeLink = false;
            }
          }
          if (writeLink) symlinkSync(modelsSrc, modelsDst);
        }
        nextLedger.models[hName] = { target: modelsDst, mode: "symlink" };
      }
    }
  }

  if (!opts.dryRun) {
    mkdirSync(opts.stateDir, { recursive: true });
    writeFileSync(ledgerPath, JSON.stringify(nextLedger, null, 2) + "\n", "utf8");
  }
  console.log(`apply: ${desired.size} skills resolved (${tier1.length} Tier-1 ambient, cap ${budget})${opts.dryRun ? " [dry-run]" : ""}`);
}

function lstatSafe(p) {
  try {
    return lstatSync(p);
  } catch {
    return null;
  }
}

function cmdUpdate(opts) {
  const { cfg } = loadConfig(opts);
  const lockPath = join(opts.stateDir, "packs.lock.json");
  const lock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, "utf8")) : { lockVersion: 1, packs: {} };
  const sourcesDir = join(opts.stateDir, "sources");
  if (!opts.dryRun) mkdirSync(sourcesDir, { recursive: true });

  for (const pack of cfg.packs ?? []) {
    if (pack.kind !== "git") continue;
    const dst = join(sourcesDir, pack.id);
    if (opts.dryRun) {
      console.log(`  [git] ${existsSync(dst) ? "pull" : "clone"} ${pack.url} -> ${dst}`);
      continue;
    }
    if (!existsSync(dst)) {
      execFileSync("git", ["clone", "--depth", "1", "--branch", pack.ref ?? "main", pack.url, dst], { stdio: "inherit" });
    } else {
      execFileSync("git", ["-C", dst, "pull", "--ff-only"], { stdio: "inherit" });
    }
    const sha = execFileSync("git", ["-C", dst, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    lock.packs[pack.id] = { url: pack.url, ref: pack.ref ?? "main", commit: sha, updatedAt: new Date().toISOString() };
  }
  if (!opts.dryRun) writeFileSync(lockPath, JSON.stringify(lock, null, 2) + "\n", "utf8");
  console.log(`update: completed${opts.dryRun ? " (dry-run)" : ""}`);
}

function cmdCheckUpstream(opts) {
  const { cfg } = loadConfig(opts);
  const lockPath = join(opts.stateDir, "packs.lock.json");
  const lock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, "utf8")) : { packs: {} };
  for (const pack of cfg.packs ?? []) {
    if (pack.kind !== "git") continue;
    const pinned = lock.packs?.[pack.id]?.commit ?? "(unpinned)";
    console.log(`${pack.id}: pinned=${pinned} url=${pack.url}`);
  }
}

function cmdDoctor(opts) {
  const { cfg, path } = loadConfig(opts);
  console.log(`doctor: config=${path} stateDir=${opts.stateDir}`);
  let issues = 0;
  for (const [hName, hCfg] of Object.entries(cfg.harnesses ?? {})) {
    if (!hCfg.enabled) continue;
    const dirs = [expandHome(hCfg.skillsDir), ...(hCfg.extraAuditDirs ?? []).map(expandHome)];
    const seen = new Map();
    for (const d of dirs) {
      if (!existsSync(d)) continue;
      for (const name of readdirSync(d).sort()) {
        if (name.startsWith(".")) continue;
        const p = join(d, name);
        const st = lstatSafe(p);
        if (st?.isSymbolicLink() && !existsSync(p)) {
          console.log(`FAIL [${hName}] broken symlink: ${p} -> ${readlinkSync(p)}`);
          issues++;
          continue;
        }
        if (seen.has(name)) {
          console.log(`WARN [${hName}] duplicate "${name}" in ${seen.get(name)} and ${d}`);
          issues++;
        } else {
          seen.set(name, d);
        }
      }
    }
    if (hCfg.agentsDir) {
      const agentsDir = expandHome(hCfg.agentsDir);
      if (existsSync(agentsDir)) {
        for (const name of readdirSync(agentsDir).sort()) {
          if (name.startsWith(".")) continue;
          const p = join(agentsDir, name);
          const st = lstatSafe(p);
          if (st?.isSymbolicLink() && !existsSync(p)) {
            console.log(`FAIL [${hName}:agent] broken symlink: ${p} -> ${readlinkSync(p)}`);
            issues++;
          }
        }
      }
    }
    if (hCfg.modelsTarget) {
      const modelsDst = expandHome(hCfg.modelsTarget);
      const st = lstatSafe(modelsDst);
      if (st?.isSymbolicLink() && !existsSync(modelsDst)) {
        console.log(`FAIL [${hName}:models] broken symlink: ${modelsDst} -> ${readlinkSync(modelsDst)}`);
        issues++;
      }
    }
  }
  const extModel = expandHome("~/.claude/bin/ext-model");
  if (!existsSync(extModel)) console.log(`NOTE ~/.claude/bin/ext-model not visible in current environment`);
  console.log(`doctor: ${issues} issue(s)`);
  process.exit(issues > 0 ? 1 : 0);
}

const opts = parseArgs(process.argv.slice(2));
switch (opts.cmd) {
  case "help":
    usage();
    break;
  case "update":
    cmdUpdate(opts);
    break;
  case "render":
    cmdRender(opts);
    break;
  case "apply":
    cmdApply(opts);
    break;
  case "check-upstream":
    cmdCheckUpstream(opts);
    break;
  case "doctor":
    cmdDoctor(opts);
    break;
  default:
    console.error(`Unknown command: ${opts.cmd}`);
    usage();
    process.exit(2);
}
