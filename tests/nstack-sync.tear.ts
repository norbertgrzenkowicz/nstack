import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assert, choice, host, test, type Choice } from "@anomaly/tear/mbt";
import {
  applySync,
  makeWritableRecursive,
  renderShims,
  runDoctor,
} from "../scripts/lib/sync-core.mjs";

const PROVIDERS = ["claude-code", "opencode", "codex"] as const;
type Provider = (typeof PROVIDERS)[number];
const PACK_SLUGS = ["alpha", "beta", "gamma"] as const;
type PackSlug = (typeof PACK_SLUGS)[number];
const TIER1_BUDGET = 4;

type Act =
  | { op: "toggleProvider"; provider: Provider; enabled: boolean }
  | { op: "upsertPackSkill"; slug: PackSlug; tier1: boolean; renamed: boolean }
  | { op: "removePackSkill"; slug: PackSlug }
  | { op: "corruptLink"; provider: Provider; slug: string }
  | { op: "sync" };

interface SyncReply {
  ok: true;
  op: "sync";
  doctorOk: boolean;
  brokenLinks: number;
  links: Record<Provider, string[]>;
  firstLinks: Record<Provider, string[]>;
  secondLinks: Record<Provider, string[]>;
  enabled: Record<Provider, boolean>;
  allExpected: string[];
  tier1Expected: string[];
  tier2Expected: string[];
  removedSlugs: string[];
  tier1Count: number;
  tier1Budget: number;
}

interface SimpleReply {
  ok: true;
  op: Exclude<Act["op"], "sync">;
  provider?: Provider;
  enabled?: boolean;
  slug?: string;
  tier1?: boolean;
  renamed?: boolean;
  removed?: boolean;
}

type Reply = SyncReply | SimpleReply;

interface Snap {
  present: PackSlug[];
  removed: PackSlug[];
  enabled: Record<Provider, boolean>;
  links: Record<Provider, string[]>;
  tier1Count: number;
  tier1Budget: number;
  lastSync: SyncReply | null;
}

interface PackEntryState {
  tier1: boolean;
  renamed: boolean;
}

interface App {
  root: string;
  home: string;
  stateDir: string;
  repoSkillsDir: string;
  packSrcDir: string;
  skillsDirs: Record<Provider, string>;
  cfg: any;
  present: Map<PackSlug, PackEntryState>;
  removed: Set<PackSlug>;
  lastSync: SyncReply | null;
}

function skillText(name: string, dmi: boolean): string {
  const dmiLine = dmi ? "disable-model-invocation: true\n" : "";
  return `---\nname: ${name}\n${dmiLine}---\n\n# ${name}\n\nMinimal sandbox skill.\n`;
}

function openApp(): App {
  const root = mkdtempSync(join(tmpdir(), "nstack-tear-sync-"));
  const home = join(root, "home");
  const stateDir = join(root, "state");
  const repoSkillsDir = join(root, "core-skills");
  const packSrcDir = join(root, "pack-src");
  mkdirSync(home, { recursive: true });
  mkdirSync(stateDir, { recursive: true });
  mkdirSync(repoSkillsDir, { recursive: true });
  mkdirSync(packSrcDir, { recursive: true });

  for (const name of ["setup-nstack", "norb-mode"]) {
    const dir = join(repoSkillsDir, name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "SKILL.md"), skillText(name, name === "norb-mode"), "utf8");
  }

  const skillsDirs: Record<Provider, string> = {
    "claude-code": join(home, ".claude", "skills"),
    opencode: join(home, ".config", "opencode", "skills"),
    codex: join(home, ".codex", "skills"),
  };

  const cfg = {
    tier1Budget: TIER1_BUDGET,
    packs: [
      {
        id: "demo",
        kind: "local",
        path: packSrcDir,
        defaultDmi: true,
        tier1: [] as string[],
        rename: {} as Record<string, string>,
      },
    ],
    harnesses: {
      "claude-code": { enabled: true, skillsDir: skillsDirs["claude-code"] },
      opencode: { enabled: true, skillsDir: skillsDirs.opencode },
      codex: { enabled: true, skillsDir: skillsDirs.codex },
    },
  };

  return {
    root,
    home,
    stateDir,
    repoSkillsDir,
    packSrcDir,
    skillsDirs,
    cfg,
    present: new Map(),
    removed: new Set(),
    lastSync: null,
  };
}

function closeApp(app: App): void {
  makeWritableRecursive(app.root);
  rmSync(app.root, { recursive: true, force: true });
}

function linksOf(app: App): Record<Provider, string[]> {
  const out = {} as Record<Provider, string[]>;
  for (const provider of PROVIDERS) {
    const dir = app.skillsDirs[provider];
    out[provider] = existsSync(dir) ? readdirSync(dir).sort() : [];
  }
  return out;
}

function enabledOf(app: App): Record<Provider, boolean> {
  const out = {} as Record<Provider, boolean>;
  for (const provider of PROVIDERS) {
    out[provider] = Boolean(app.cfg.harnesses[provider].enabled);
  }
  return out;
}

function expectedOf(app: App) {
  const packSlugs = [...app.present.keys()].sort();
  const tier1Pack = [...app.present.entries()]
    .filter(([, entry]) => entry.tier1)
    .map(([slug]) => slug)
    .sort();
  const tier2Pack = [...app.present.entries()]
    .filter(([, entry]) => !entry.tier1)
    .map(([slug]) => slug)
    .sort();
  return {
    allExpected: ["norb-mode", "setup-nstack", ...packSlugs].sort(),
    tier1Expected: ["setup-nstack", ...tier1Pack].sort(),
    tier2Expected: ["norb-mode", ...tier2Pack].sort(),
  };
}

function sourceDirFor(app: App, name: string): string {
  return join(app.packSrcDir, name);
}

function upsertPackSkill(
  app: App,
  action: Extract<Act, { op: "upsertPackSkill" }>,
): SimpleReply {
  const { slug, tier1, renamed } = action;
  for (const candidate of [slug, `${slug}-src`]) {
    const dir = sourceDirFor(app, candidate);
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  }

  const pack = app.cfg.packs[0];
  for (const key of Object.keys(pack.rename)) {
    if (key === slug || key === `${slug}-src` || pack.rename[key] === slug) {
      delete pack.rename[key];
    }
  }
  const sourceName = renamed ? `${slug}-src` : slug;
  if (renamed) pack.rename[sourceName] = slug;

  const dir = sourceDirFor(app, sourceName);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "SKILL.md"), skillText(sourceName, false), "utf8");

  const tier1Index = pack.tier1.indexOf(slug);
  if (tier1 && tier1Index < 0) pack.tier1.push(slug);
  if (!tier1 && tier1Index >= 0) pack.tier1.splice(tier1Index, 1);

  app.present.set(slug, { tier1, renamed });
  app.removed.delete(slug);
  return { ok: true, op: "upsertPackSkill", slug, tier1, renamed };
}

function removePackSkill(app: App, action: Extract<Act, { op: "removePackSkill" }>): SimpleReply {
  const { slug } = action;
  if (!app.present.has(slug)) {
    return { ok: true, op: "removePackSkill", slug, removed: false };
  }
  for (const candidate of [slug, `${slug}-src`]) {
    const dir = sourceDirFor(app, candidate);
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  }
  const pack = app.cfg.packs[0];
  for (const key of Object.keys(pack.rename)) {
    if (key === slug || key === `${slug}-src` || pack.rename[key] === slug) {
      delete pack.rename[key];
    }
  }
  const tier1Index = pack.tier1.indexOf(slug);
  if (tier1Index >= 0) pack.tier1.splice(tier1Index, 1);
  app.present.delete(slug);
  app.removed.add(slug);
  return { ok: true, op: "removePackSkill", slug, removed: true };
}

function corruptLink(app: App, action: Extract<Act, { op: "corruptLink" }>): SimpleReply {
  const dir = app.skillsDirs[action.provider];
  mkdirSync(dir, { recursive: true });
  const linkPath = join(dir, action.slug);
  rmSync(linkPath, { recursive: true, force: true });
  symlinkSync(join(app.root, "missing-target"), linkPath);
  return { ok: true, op: "corruptLink", provider: action.provider, slug: action.slug };
}

function syncApp(app: App, bug: string | undefined): SyncReply {
  renderShims(app.cfg, { stateDir: app.stateDir, homeDir: app.home });
  applySync(app.cfg, {
    repoSkillsDir: app.repoSkillsDir,
    stateDir: app.stateDir,
    homeDir: app.home,
  });
  const firstLinks = linksOf(app);

  renderShims(app.cfg, { stateDir: app.stateDir, homeDir: app.home });
  applySync(app.cfg, {
    repoSkillsDir: app.repoSkillsDir,
    stateDir: app.stateDir,
    homeDir: app.home,
  });
  const secondLinks = linksOf(app);

  const removedSlugs = [...app.removed].sort();
  if (bug === "stale-link-leak" && removedSlugs.length > 0) {
    const slug = removedSlugs[0];
    const codexDir = app.skillsDirs.codex;
    mkdirSync(codexDir, { recursive: true });
    const linkPath = join(codexDir, slug);
    rmSync(linkPath, { recursive: true, force: true });
    symlinkSync(join(app.repoSkillsDir, "setup-nstack"), linkPath);
  }

  const doctor = runDoctor(app.cfg, { stateDir: app.stateDir, homeDir: app.home });
  const brokenLinks = doctor.issues.filter((issue: any) => issue.kind === "broken-symlink").length;
  const links = linksOf(app);
  const expected = expectedOf(app);
  const reply: SyncReply = {
    ok: true,
    op: "sync",
    doctorOk: doctor.ok,
    brokenLinks,
    links,
    firstLinks,
    secondLinks,
    enabled: enabledOf(app),
    allExpected: expected.allExpected,
    tier1Expected: expected.tier1Expected,
    tier2Expected: expected.tier2Expected,
    removedSlugs,
    tier1Count: expected.tier1Expected.length,
    tier1Budget: app.cfg.tier1Budget,
  };
  app.lastSync = reply;
  return reply;
}

function sameList(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

function assertSyncInvariants(reply: SyncReply): void {
  assert(
    reply.doctorOk && reply.brokenLinks === 0,
    "doctor-clean-after-sync",
    `doctorOk=${reply.doctorOk} brokenLinks=${reply.brokenLinks}`,
  );

  assert(
    sameList(reply.firstLinks["claude-code"], reply.secondLinks["claude-code"]) &&
      sameList(reply.firstLinks.opencode, reply.secondLinks.opencode) &&
      sameList(reply.firstLinks.codex, reply.secondLinks.codex),
    "idempotent-resync",
    `first=${JSON.stringify(reply.firstLinks)} second=${JSON.stringify(reply.secondLinks)}`,
  );

  for (const provider of PROVIDERS) {
    if (!reply.enabled[provider]) continue;
    const stale = reply.removedSlugs.filter((slug) => reply.links[provider].includes(slug));
    assert(
      stale.length === 0,
      "no-stale-links",
      `${provider} still contains removed skills ${JSON.stringify(stale)}`,
    );
  }

  if (reply.enabled["claude-code"]) {
    assert(
      sameList(reply.links["claude-code"], reply.allExpected),
      "provider-exposure",
      `claude-code links ${JSON.stringify(reply.links["claude-code"])}, expected ${JSON.stringify(reply.allExpected)}`,
    );
  }
  for (const provider of ["opencode", "codex"] as const) {
    if (!reply.enabled[provider]) continue;
    const exposed = reply.links[provider];
    const noTier2 = reply.tier2Expected.every((slug) => !exposed.includes(slug));
    assert(
      sameList(exposed, reply.tier1Expected) && noTier2,
      "provider-exposure",
      `${provider} links ${JSON.stringify(exposed)}, expected only Tier-1 ${JSON.stringify(reply.tier1Expected)}`,
    );
  }

  assert(
    reply.tier1Count <= reply.tier1Budget,
    "tier1-budget",
    `Tier-1 count ${reply.tier1Count} exceeds budget ${reply.tier1Budget}`,
  );
}

const syncHost = host<App, Act, Reply, Snap>({
  open: () => openApp(),
  act: (app, action, ctx) => {
    switch (action.op) {
      case "toggleProvider": {
        app.cfg.harnesses[action.provider].enabled = action.enabled;
        return {
          ok: true,
          op: "toggleProvider",
          provider: action.provider,
          enabled: action.enabled,
        };
      }
      case "upsertPackSkill":
        return upsertPackSkill(app, action);
      case "removePackSkill":
        return removePackSkill(app, action);
      case "corruptLink":
        return corruptLink(app, action);
      case "sync":
        return syncApp(app, ctx.bug);
    }
  },
  observe: (app) => {
    const expected = expectedOf(app);
    return {
      present: [...app.present.keys()].sort() as PackSlug[],
      removed: [...app.removed].sort() as PackSlug[],
      enabled: enabledOf(app),
      links: linksOf(app),
      tier1Count: expected.tier1Expected.length,
      tier1Budget: app.cfg.tier1Budget,
      lastSync: app.lastSync,
    };
  },
  close: (app) => closeApp(app),
});

export default test<Act, undefined, { sync: typeof syncHost }>({
  id: "nstack-sync-model",
  bug: "stale-link-leak",
  maxSteps: 12,
  hosts: { sync: syncHost },
  choices(w): Choice<Act>[] {
    const snap = w.snapshots.sync;
    const present = new Set(snap.present);
    const choices: Choice<Act>[] = [];

    for (const slug of PACK_SLUGS) {
      if (present.has(slug)) continue;
      choices.push(
        choice<Act>(
          {
            op: "upsertPackSkill",
            slug,
            tier1: slug !== "beta",
            renamed: slug === "gamma",
          },
          2,
        ),
      );
    }

    for (const slug of snap.present) {
      choices.push(choice<Act>({ op: "removePackSkill", slug }, 20));
    }

    for (const provider of PROVIDERS) {
      choices.push(
        choice<Act>(
          { op: "toggleProvider", provider, enabled: !snap.enabled[provider] },
          1,
        ),
      );
    }

    for (const provider of PROVIDERS) {
      if (!snap.enabled[provider]) continue;
      const exposed = snap.links[provider];
      if (exposed.length > 0) {
        choices.push(
          choice<Act>({ op: "corruptLink", provider, slug: exposed[exposed.length - 1] }, 1),
        );
      }
    }

    choices.push(choice<Act>({ op: "sync" }, 6));
    return choices;
  },
  act(w, action) {
    w.hosts.sync.send(action);
  },
  reply(_w, sent, reply) {
    if (sent.action.op !== "sync") return;
    assertSyncInvariants(reply as SyncReply);
  },
  check(w) {
    const snap = w.snapshots.sync;
    if (snap.lastSync) assertSyncInvariants(snap.lastSync);
    assert(
      snap.tier1Count <= snap.tier1Budget,
      "tier1-budget",
      `Tier-1 count ${snap.tier1Count} exceeds budget ${snap.tier1Budget}`,
    );
  },
});
