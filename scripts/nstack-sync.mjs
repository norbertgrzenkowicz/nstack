#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PROVIDERS,
  applySync,
  buildInitialPacksConfig,
  expandHome,
  initStateDir,
  parseProviderList,
  renderShims,
  runDoctor,
} from "./lib/sync-core.mjs";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_SKILLS = join(REPO_ROOT, "skills");
const REPO_AGENTS = join(REPO_ROOT, "agents");

function parseArgs(argv) {
  const opts = {
    cmd: null,
    dryRun: false,
    provider: null,
    withAntigravity: false,
    withCursor: false,
    force: false,
    configPath: null,
    stateDir: join(homedir(), ".config", "nstack"),
  };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--with-antigravity") opts.withAntigravity = true;
    else if (a === "--with-cursor") opts.withCursor = true;
    else if (a === "--force") opts.force = true;
    else if (a === "--provider" && argv[i + 1]) opts.provider = argv[++i];
    else if (a === "--config" && argv[i + 1]) opts.configPath = expandHome(argv[++i]);
    else if (a === "--state-dir" && argv[i + 1]) opts.stateDir = expandHome(argv[++i]);
    else if (a === "-h" || a === "--help") opts.cmd = "help";
    else if (a.startsWith("-")) {
      console.error(`Unknown option: ${a}`);
      opts.cmd = "help";
    } else rest.push(a);
  }
  if (!opts.cmd) opts.cmd = rest[0] ?? "help";
  if (!opts.configPath) opts.configPath = join(opts.stateDir, "packs.json");
  return opts;
}

function usage() {
  console.log(`Usage: nstack-sync.mjs <command> [options]

Commands:
  init            Create packs.json and nstack-models.md in the state directory
  update          Pull remote git packs and pin commits in packs.lock.json
  render          Build isolated per-pack shadow shims under <state-dir>/shims/<pack-id>/
  apply           Sync nstack skills, agents, model rules, and pack symlinks across configured harnesses
  check-upstream  Check pinned git pack commits against remotes
  doctor          Audit live harness dirs for drift, duplicates, and broken symlinks
  help            Print this message

Options:
  --dry-run            Print planned changes without modifying disk
  --provider <list>    Comma-separated providers (claude-code, opencode, codex, antigravity, cursor) or all
  --with-antigravity   Include optional Antigravity harness for this run
  --with-cursor        Include optional Cursor harness for this run
  --force              Overwrite existing files during init
  --config <path>      Override packs.json path (defaults to ~/.config/nstack/packs.json)
  --state-dir <path>   Override state directory (defaults to ~/.config/nstack)
`);
}

function ensureHarness(cfg, id) {
  const provider = PROVIDERS[id];
  cfg.harnesses = cfg.harnesses ?? {};
  if (!cfg.harnesses[id]) {
    const out = { enabled: true, skillsDir: provider.skillsDir };
    if (provider.agentsDir) out.agentsDir = provider.agentsDir;
    if (provider.configPath) out.configPath = provider.configPath;
    if (provider.modelsTarget) out.modelsTarget = provider.modelsTarget;
    out.dmiSupported = provider.dmiSupported;
    out.exposureMode = provider.exposureMode;
    out.extraAuditDirs = provider.extraAuditDirs ?? [];
    cfg.harnesses[id] = out;
  } else {
    cfg.harnesses[id].enabled = true;
  }
}

function loadConfig(opts) {
  const fallback = join(REPO_ROOT, "templates", "packs.example.json");
  const path = existsSync(opts.configPath) ? opts.configPath : fallback;
  const cfg = JSON.parse(readFileSync(path, "utf8"));
  if (opts.withAntigravity) ensureHarness(cfg, "antigravity");
  if (opts.withCursor) ensureHarness(cfg, "cursor");
  return { cfg, path };
}

function selectedProviders(opts) {
  const list = parseProviderList(opts.provider ?? undefined);
  return list ? new Set(list) : null;
}

function nextStepSnippets(cfg, modelsPath, stateDir) {
  const lines = [];
  const home = homedir();
  for (const id of ["claude-code", "opencode", "codex"]) {
    const hCfg = cfg.harnesses?.[id];
    if (!hCfg?.enabled) continue;
    const provider = PROVIDERS[id];
    const target = expandHome(provider.modelsTarget, home);
    lines.push(`  ${id}:`);
    lines.push("    link model rules (apply also manages this link automatically)");
    lines.push(`      mkdir -p ${JSON.stringify(dirname(target))} && ln -sfn ${JSON.stringify(modelsPath)} ${JSON.stringify(target)}`);
    if (id === "claude-code") {
      lines.push("    add this line to ~/.claude/CLAUDE.md");
      lines.push(`      Read ${target} for agent role model bindings.`);
    } else if (id === "opencode") {
      lines.push(`    set opencode.json instructions to ${target}`);
      lines.push("      or add this line to ~/.config/opencode/AGENTS.md");
      lines.push(`      Read ${target} for agent role model bindings.`);
    } else {
      lines.push("    add this line to ~/.codex/AGENTS.md");
      lines.push(`      Read ${target} for agent role model bindings.`);
    }
    lines.push(`    sync skills, agents, and model rules from ${stateDir}`);
    lines.push(`      node scripts/nstack-sync.mjs apply --provider ${id}`);
  }
  return lines.join("\n");
}

function cmdInit(opts) {
  const res = initStateDir({
    repoRoot: REPO_ROOT,
    stateDir: opts.stateDir,
    providers: opts.provider ?? undefined,
    force: opts.force,
    dryRun: opts.dryRun,
  });
  console.log(`init: stateDir=${opts.stateDir}${opts.dryRun ? " (dry-run)" : ""}`);
  for (const p of res.created) console.log(`  created ${p}`);
  for (const p of res.skipped) console.log(`  skipped ${p} (exists; pass --force to overwrite)`);
  const cfg = existsSync(res.packsPath)
    ? JSON.parse(readFileSync(res.packsPath, "utf8"))
    : buildInitialPacksConfig(REPO_ROOT, opts.provider ?? undefined);
  const snippets = nextStepSnippets(cfg, res.modelsPath, opts.stateDir);
  if (snippets) {
    console.log("next steps");
    console.log(snippets);
  }
}

function cmdRender(opts) {
  const { cfg, path } = loadConfig(opts);
  const shimsRoot = join(opts.stateDir, "shims");
  const res = renderShims(cfg, {
    stateDir: opts.stateDir,
    homeDir: homedir(),
    dryRun: opts.dryRun,
  });
  console.log(`render: config=${path} shims=${shimsRoot}${opts.dryRun ? " (dry-run)" : ""}`);
  if (opts.dryRun) {
    for (const detail of res.details) {
      for (const slug of detail.skills) console.log(`  [shim] ${detail.id}/${slug}`);
    }
  }
  console.log(`render: processed ${res.renderedCount} shimmed skill(s)`);
}

function cmdApply(opts) {
  const { cfg } = loadConfig(opts);
  const only = selectedProviders(opts);
  let res;
  try {
    res = applySync(cfg, {
      repoSkillsDir: REPO_SKILLS,
      repoAgentsDir: REPO_AGENTS,
      stateDir: opts.stateDir,
      homeDir: homedir(),
      dryRun: opts.dryRun,
      onlyProviders: only,
    });
  } catch (err) {
    console.error(`FAIL ${err.message}`);
    process.exit(1);
  }
  if (opts.dryRun) {
    for (const [name, hPlan] of Object.entries(res.harnesses)) {
      for (const link of hPlan.desiredLinks) {
        console.log(`  [${name}] ${link.linkPath} -> ${link.target}`);
      }
      for (const prune of hPlan.toPrune) {
        console.log(`  [${name}] prune ${prune.linkPath}`);
      }
      for (const agent of hPlan.agentLinks ?? []) {
        console.log(`  [${name}:agent] ${agent.dst} -> ${agent.src}`);
      }
      for (const prune of hPlan.agentsToPrune ?? []) {
        console.log(`  [${name}:agent] prune ${prune.linkPath}`);
      }
      if (hPlan.modelAction) {
        const m = hPlan.modelAction;
        if (m.mode === "mdc") {
          console.log(`  [${name}:models] render ${m.target} <- ${m.src}`);
        } else {
          console.log(`  [${name}:models] ${m.target} -> ${m.src}`);
        }
      }
    }
  }
  for (const warning of res.warnings) console.log(`WARN ${warning}`);
  const globalSynced = syncGlobalRules(cfg, opts, only);
  if (globalSynced.length > 0) {
    console.log(
      `apply: global-rules synced (${globalSynced.join(", ")})${opts.dryRun ? " [dry-run]" : ""}`,
    );
  }
  console.log(
    `apply: ${res.desiredCount} skills resolved (${res.tier1.length} Tier-1 ambient, cap ${res.budget})${opts.dryRun ? " [dry-run]" : ""}`,
  );
}

function syncGlobalRules(cfg, opts, only) {
  const globalRules = join(opts.stateDir, "global-rules.md");
  if (!existsSync(globalRules)) return [];
  const modelsPath = join(opts.stateDir, "nstack-models.md");
  const home = homedir();
  const updated = [];
  const enabled = (id) =>
    Boolean(cfg.harnesses?.[id]?.enabled) && (!only || only.has(id));

  const linkFile = (target, dst) => {
    if (opts.dryRun) return;
    mkdirSync(dirname(dst), { recursive: true });
    try {
      lstatSync(dst);
      unlinkSync(dst);
    } catch {
      // absent
    }
    symlinkSync(target, dst);
  };

  if (enabled("claude-code")) {
    linkFile(globalRules, join(home, ".claude", "rules", "global-rules.md"));
    updated.push("claude-code");
  }
  if (enabled("opencode")) {
    linkFile(globalRules, join(home, ".config", "opencode", "AGENTS.md"));
    updated.push("opencode");
  }
  if (enabled("codex")) {
    const out = join(home, ".codex", "AGENTS.md");
    if (!opts.dryRun) {
      mkdirSync(dirname(out), { recursive: true });
      try {
        lstatSync(out);
        unlinkSync(out);
      } catch {
        // absent
      }
      const chunks = [
        "<!-- Generated by nstack-sync; edit ~/.config/nstack/global-rules.md or nstack-models.md -->\n",
        readFileSync(globalRules, "utf8").trimEnd(),
      ];
      if (existsSync(modelsPath)) {
        chunks.push("---", readFileSync(modelsPath, "utf8").trimEnd());
      }
      writeFileSync(out, `${chunks.join("\n\n")}\n`, "utf8");
    }
    updated.push("codex");
  }
  return updated;
}

function cmdUpdate(opts) {
  const { cfg } = loadConfig(opts);
  const lockPath = join(opts.stateDir, "packs.lock.json");
  const lock = existsSync(lockPath)
    ? JSON.parse(readFileSync(lockPath, "utf8"))
    : { lockVersion: 1, packs: {} };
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
      execFileSync(
        "git",
        ["clone", "--depth", "1", "--branch", pack.ref ?? "main", pack.url, dst],
        { stdio: "inherit" },
      );
    } else {
      execFileSync("git", ["-C", dst, "pull", "--ff-only"], { stdio: "inherit" });
    }
    const sha = execFileSync("git", ["-C", dst, "rev-parse", "HEAD"], {
      encoding: "utf8",
    }).trim();
    lock.packs[pack.id] = {
      url: pack.url,
      ref: pack.ref ?? "main",
      commit: sha,
      updatedAt: new Date().toISOString(),
    };
  }
  if (!opts.dryRun) {
    mkdirSync(opts.stateDir, { recursive: true });
    writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`, "utf8");
  }
  console.log(`update: completed${opts.dryRun ? " (dry-run)" : ""}`);
}

function cmdCheckUpstream(opts) {
  const { cfg } = loadConfig(opts);
  const lockPath = join(opts.stateDir, "packs.lock.json");
  const lock = existsSync(lockPath)
    ? JSON.parse(readFileSync(lockPath, "utf8"))
    : { packs: {} };
  for (const pack of cfg.packs ?? []) {
    if (pack.kind !== "git") continue;
    const pinned = lock.packs?.[pack.id]?.commit ?? "(unpinned)";
    console.log(`${pack.id}: pinned=${pinned} url=${pack.url}`);
  }
}

function cmdDoctor(opts) {
  const { cfg, path } = loadConfig(opts);
  let doctorCfg = cfg;
  const only = selectedProviders(opts);
  if (only) {
    const harnesses = {};
    for (const [name, hCfg] of Object.entries(cfg.harnesses ?? {})) {
      if (only.has(name)) harnesses[name] = hCfg;
    }
    doctorCfg = { ...cfg, harnesses };
  }
  const res = runDoctor(doctorCfg, {
    stateDir: opts.stateDir,
    homeDir: homedir(),
  });
  console.log(`doctor: config=${path} stateDir=${opts.stateDir}`);
  for (const issue of res.issues) {
    const tag = issue.level === "error" ? "FAIL" : "WARN";
    console.log(`${tag} [${issue.harness}] ${issue.message}`);
  }
  console.log(`doctor: ${res.issues.length} issue(s)`);
  process.exit(res.ok ? 0 : 1);
}

const opts = parseArgs(process.argv.slice(2));
switch (opts.cmd) {
  case "help":
    usage();
    break;
  case "init":
    cmdInit(opts);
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
