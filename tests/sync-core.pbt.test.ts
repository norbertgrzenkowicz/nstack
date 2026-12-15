import { expect } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gen, property } from "@anomaly/tear/pbt";
import { propTest } from "@anomaly/tear/pbt/bun";
import {
  isValidSkillName,
  parseFrontmatter,
  patchFrontmatter,
  planHarnessSync,
  resolvePackSkills,
} from "../scripts/lib/sync-core.mjs";

const EXISTING_TARGET = fileURLToPath(new URL("../package.json", import.meta.url));
const SLUG_POOL = ["alpha", "beta", "gamma", "demo-skill", "x"];
const BODY_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789".split("");
const LOWER_DIGITS = "abcdefghijklmnopqrstuvwxyz0123456789".split("");

const bodyLine = gen
  .array(gen.constantFrom(...BODY_CHARS), { minLength: 1, maxLength: 12 })
  .map((chars) => `body ${chars.join("")}`);

const bodyGen = gen
  .array(bodyLine, { minLength: 1, maxLength: 4 })
  .map((lines) => lines.join("\n"));

const dmiGen = gen.constantFrom(
  { present: false, value: undefined },
  { present: true, value: "false" },
  { present: true, value: "true" },
);

const sourceSkillGen = gen
  .record({
    origName: gen.constantFrom(...SLUG_POOL),
    dmi: dmiGen,
    body: bodyGen,
  })
  .map(({ origName, dmi, body }) => {
    const dmiLine = dmi.present ? `disable-model-invocation: ${dmi.value}\n` : "";
    return {
      origName,
      body,
      dmiValue: dmi.present ? dmi.value : undefined,
      text: `---\nname: ${origName}\n${dmiLine}---\n\n${body}`,
    };
  });

const patchCaseGen = gen.record({
  source: sourceSkillGen,
  targetName: gen.constantFrom(...SLUG_POOL),
  forceDmi: gen.bool(),
  tier1Orchestrator: gen.bool(),
});

function optionsFor(c: {
  targetName: string;
  forceDmi: boolean;
  tier1Orchestrator: boolean;
}) {
  return {
    targetName: c.targetName,
    forceDmi: c.forceDmi,
    packId: "demo",
    sourcePath: "/pack/demo",
    tier1Orchestrator: c.tier1Orchestrator,
  };
}

function headerBlockFor(tier1Orchestrator: boolean): string {
  const header =
    "<!-- nstack-shim: pack=demo source=/pack/demo (do not edit; re-run nstack-sync render) -->";
  const note = tier1Orchestrator
    ? "<!-- nstack-note: sibling skills in this pack use disable-model-invocation: true; open sibling SKILL.md files with Read directly rather than the Skill tool -->"
    : null;
  return note ? `${header}\n${note}` : header;
}

propTest(
  "patchFrontmatter is idempotent across names, dmi flags, and bodies",
  property(patchCaseGen, (c) => {
    const options = optionsFor(c);
    const once = patchFrontmatter(c.source.text, options);
    const twice = patchFrontmatter(once, options);
    expect(twice).toBe(once);
  }),
);

propTest(
  "patchFrontmatter enforces target name, dmi, and preserves body",
  property(patchCaseGen, (c) => {
    const options = optionsFor(c);
    const out = patchFrontmatter(c.source.text, options);
    const fm = parseFrontmatter(out);

    expect(fm.name).toBe(c.targetName);
    if (c.forceDmi) {
      expect(fm["disable-model-invocation"]).toBe("true");
    } else {
      expect(fm["disable-model-invocation"]).toBe(c.source.dmiValue);
    }

    const headerBlock = headerBlockFor(c.tier1Orchestrator);
    const headerIndex = out.indexOf(headerBlock);
    expect(headerIndex).toBeGreaterThan(-1);
    const afterHeader = out.slice(headerIndex + headerBlock.length).replace(/^\n+/, "");
    expect(afterHeader).toBe(c.source.body);
  }),
);

const validSlugGen = gen.oneOf(
  gen
    .array(gen.constantFrom(...LOWER_DIGITS), { minLength: 1, maxLength: 64 })
    .map((chars) => chars.join("")),
  gen
    .array(
      gen
        .array(gen.constantFrom(...LOWER_DIGITS), { minLength: 1, maxLength: 8 })
        .map((chars) => chars.join("")),
      { minLength: 2, maxLength: 5 },
    )
    .map((segments) => segments.join("-")),
);

const invalidSlugGen = gen.oneOf(
  gen.constantFrom(
    "",
    "Bad",
    "bad_name",
    "bad--name",
    "-bad",
    "bad-",
    "a".repeat(65),
    "a".repeat(80),
  ),
  validSlugGen.map((slug) => `A${slug}`),
  validSlugGen.map((slug) => `${slug}_x`),
  validSlugGen.map((slug) => `${slug}--x`),
  validSlugGen.map((slug) => `-${slug}`),
  validSlugGen.map((slug) => `${slug}-`),
  gen
    .array(gen.constantFrom(...LOWER_DIGITS), { minLength: 65, maxLength: 70 })
    .map((chars) => chars.join("")),
);

const slugCaseGen = gen.oneOf(
  validSlugGen.map((name) => ({ expected: true, name })),
  invalidSlugGen.map((name) => ({ expected: false, name })),
);

propTest(
  "isValidSkillName accepts valid kebab-case <= 64 chars and rejects invalid shapes",
  property(slugCaseGen, ({ expected, name }, cx) => {
    cx.collect(expected ? "valid" : "invalid");
    expect(isValidSkillName(name)).toBe(expected);
  })
    .example([{ expected: true, name: "a".repeat(64) }])
    .example([{ expected: false, name: "a".repeat(65) }]),
);

const SLUGS = ["alpha", "beta", "gamma", "delta"];

const subsetGen = gen
  .array(gen.constantFrom(...SLUGS), { minLength: 0, maxLength: 4 })
  .map((slugs) => [...new Set(slugs)].sort());

const catalogGen = gen
  .array(
    gen.record({
      slug: gen.constantFrom(...SLUGS),
      isTier1: gen.bool(),
    }),
    { minLength: 0, maxLength: 5 },
  )
  .map((entries) => {
    const bySlug = new Map<string, boolean>();
    for (const entry of entries) bySlug.set(entry.slug, entry.isTier1);
    return [...bySlug.entries()].sort(([a], [b]) => a.localeCompare(b));
  });

const planCaseGen = gen.record({
  catalog: catalogGen,
  budget: gen.int({ min: 0, max: 5 }),
  prevClaude: subsetGen,
  prevOpencode: subsetGen,
  prevCodex: subsetGen,
});

propTest(
  "planHarnessSync enforces provider exposure modes and pruning across claude-code, opencode, and codex",
  property(planCaseGen, (c) => {
    const desired = new Map(
      c.catalog.map(([slug, isTier1]) => [
        slug,
        {
          target: EXISTING_TARGET,
          isTier1,
          origin: "nstack",
          needsShim: false,
        },
      ]),
    );
    const cfg = {
      tier1Budget: c.budget,
      packs: [],
      harnesses: {
        "claude-code": { enabled: true, skillsDir: "~/.claude/skills" },
        opencode: { enabled: true, skillsDir: "~/.config/opencode/skills" },
        codex: { enabled: true, skillsDir: "~/.codex/skills" },
      },
    };
    const prevLedger = {
      harnesses: {
        "claude-code": c.prevClaude,
        opencode: c.prevOpencode,
        codex: c.prevCodex,
      },
    };

    const plan = planHarnessSync(cfg, desired, prevLedger, { homeDir: "/home/tester" });
    const allSlugs = c.catalog.map(([slug]) => slug).sort();
    const tier1 = c.catalog.filter(([, isTier1]) => isTier1).map(([slug]) => slug).sort();

    expect(plan.tier1).toEqual(tier1);
    expect(plan.budgetExceeded).toBe(tier1.length > c.budget);
    expect(plan.harnesses["claude-code"].exposureMode).toBe("all-symlinks");
    expect(plan.harnesses.opencode.exposureMode).toBe("tier1-only-symlink");
    expect(plan.harnesses.codex.exposureMode).toBe("tier1-only-symlink");

    expect(plan.harnesses["claude-code"].managed).toEqual(allSlugs);
    expect(plan.harnesses.opencode.managed).toEqual(tier1);
    expect(plan.harnesses.codex.managed).toEqual(tier1);

    for (const provider of ["claude-code", "opencode", "codex"] as const) {
      const managed = plan.harnesses[provider].managed;
      const prevManaged = prevLedger.harnesses[provider];
      const expectedPrune = prevManaged.filter((slug) => !managed.includes(slug)).sort();
      const pruned = plan.harnesses[provider].toPrune.map((item) => item.slug).sort();
      expect(pruned).toEqual(expectedPrune);
      for (const item of plan.harnesses[provider].toPrune) {
        expect(managed.includes(item.slug)).toBe(false);
      }
    }
  }),
);

const entriesPackCaseGen = gen.record({
  hasDmiInSource: gen.bool(),
  dmiFlag: gen.constantFrom(true, false, undefined),
  defaultDmi: gen.bool(),
  renamed: gen.bool(),
});

propTest(
  "resolvePackSkills derives isTier1 and needsShim for entries-based packs",
  property(entriesPackCaseGen, (c) => {
    const root = mkdtempSync(join(tmpdir(), "nstack-sync-core-"));
    try {
      const src = join(root, "alpha");
      mkdirSync(src, { recursive: true });
      const dmiLine = c.hasDmiInSource ? "disable-model-invocation: true\n" : "";
      writeFileSync(
        join(src, "SKILL.md"),
        `---\nname: alpha\n${dmiLine}---\n\nbody alpha\n`,
        "utf8",
      );

      const pack = {
        id: "demo-pack",
        defaultDmi: c.defaultDmi,
        rename: c.renamed ? { alpha: "beta" } : {},
        entries: [{ path: src, name: "alpha", dmi: c.dmiFlag }],
      };

      const resolved = resolvePackSkills(pack, { stateDir: root, homeDir: root });
      expect(resolved.length).toBe(1);
      const [skill] = resolved;

      const isTier1 =
        c.dmiFlag === false || (c.dmiFlag === undefined && c.defaultDmi === false);
      expect(skill.name).toBe("alpha");
      expect(skill.targetName).toBe(c.renamed ? "beta" : "alpha");
      expect(skill.isTier1).toBe(isTier1);
      expect(skill.needsShim).toBe(c.renamed || (!isTier1 && !c.hasDmiInSource));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }),
);
