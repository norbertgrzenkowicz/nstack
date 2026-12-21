import { describe, expect, test } from "bun:test";
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  GENERATED_GLOBAL_RULES_MARKER,
  syncGlobalRules,
} from "../scripts/lib/sync-core.mjs";

function makeFixture() {
  const root = mkdtempSync(join(tmpdir(), "nstack-global-rules-"));
  const homeDir = join(root, "home");
  const stateDir = join(homeDir, ".config", "nstack");
  mkdirSync(stateDir, { recursive: true });
  writeFileSync(join(stateDir, "global-rules.md"), "# Global Rules\n\nRule A\n", "utf8");
  writeFileSync(join(stateDir, "nstack-models.md"), "feature: deepseek\n", "utf8");
  const cfg = {
    harnesses: {
      "claude-code": { enabled: true },
      opencode: { enabled: true },
      codex: { enabled: true },
    },
  };
  return {
    root,
    homeDir,
    stateDir,
    cfg,
    claudeDst: join(homeDir, ".claude", "rules", "global-rules.md"),
    opencodeDst: join(homeDir, ".config", "opencode", "AGENTS.md"),
    codexDst: join(homeDir, ".codex", "AGENTS.md"),
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

describe("syncGlobalRules", () => {
  test("creates links and generated Codex AGENTS.md on fresh home", () => {
    const fx = makeFixture();
    try {
      const res = syncGlobalRules(fx.cfg, { stateDir: fx.stateDir, homeDir: fx.homeDir });
      expect(res.updated).toEqual(["claude-code", "opencode", "codex"]);
      expect(res.skipped).toEqual([]);
      expect(res.warnings).toEqual([]);

      expect(lstatSync(fx.claudeDst).isSymbolicLink()).toBe(true);
      expect(readlinkSync(fx.claudeDst)).toBe(join(fx.stateDir, "global-rules.md"));
      expect(lstatSync(fx.opencodeDst).isSymbolicLink()).toBe(true);
      expect(readlinkSync(fx.opencodeDst)).toBe(join(fx.stateDir, "global-rules.md"));

      const codex = readFileSync(fx.codexDst, "utf8");
      expect(codex.startsWith(GENERATED_GLOBAL_RULES_MARKER)).toBe(true);
      expect(codex).toContain("Rule A");
      expect(codex).toContain("feature: deepseek");
      expect(readdirSync(join(fx.homeDir, ".codex"))).toEqual(["AGENTS.md"]);
    } finally {
      fx.cleanup();
    }
  });

  test("preserves unmanaged regular files unless force is enabled", () => {
    const fx = makeFixture();
    try {
      for (const dst of [fx.claudeDst, fx.opencodeDst, fx.codexDst]) {
        mkdirSync(join(dst, ".."), { recursive: true });
        writeFileSync(dst, "# My custom personal rules\n", "utf8");
      }

      const res = syncGlobalRules(fx.cfg, { stateDir: fx.stateDir, homeDir: fx.homeDir });
      expect(res.updated).toEqual([]);
      expect(res.skipped).toEqual(["claude-code", "opencode", "codex"]);
      expect(res.warnings.length).toBe(3);

      for (const dst of [fx.claudeDst, fx.opencodeDst, fx.codexDst]) {
        expect(lstatSync(dst).isSymbolicLink()).toBe(false);
        expect(readFileSync(dst, "utf8")).toBe("# My custom personal rules\n");
      }

      const forced = syncGlobalRules(fx.cfg, {
        stateDir: fx.stateDir,
        homeDir: fx.homeDir,
        force: true,
      });
      expect(forced.updated).toEqual(["claude-code", "opencode", "codex"]);
      expect(forced.skipped).toEqual([]);
      expect(lstatSync(fx.claudeDst).isSymbolicLink()).toBe(true);
      expect(lstatSync(fx.opencodeDst).isSymbolicLink()).toBe(true);
      expect(readFileSync(fx.codexDst, "utf8").startsWith(GENERATED_GLOBAL_RULES_MARKER)).toBe(true);
    } finally {
      fx.cleanup();
    }
  });

  test("updates generated Codex AGENTS.md and keeps existing file intact if source read fails", () => {
    const fx = makeFixture();
    try {
      syncGlobalRules(fx.cfg, { stateDir: fx.stateDir, homeDir: fx.homeDir });
      writeFileSync(join(fx.stateDir, "global-rules.md"), "# Global Rules\n\nRule B\n", "utf8");

      const updated = syncGlobalRules(fx.cfg, { stateDir: fx.stateDir, homeDir: fx.homeDir });
      expect(updated.updated).toEqual(["claude-code", "opencode", "codex"]);
      const beforeFail = readFileSync(fx.codexDst, "utf8");
      expect(beforeFail).toContain("Rule B");

      rmSync(join(fx.stateDir, "nstack-models.md"));
      mkdirSync(join(fx.stateDir, "nstack-models.md"));

      expect(() =>
        syncGlobalRules(fx.cfg, { stateDir: fx.stateDir, homeDir: fx.homeDir }),
      ).toThrow();
      expect(readFileSync(fx.codexDst, "utf8")).toBe(beforeFail);
      expect(readdirSync(join(fx.homeDir, ".codex"))).toEqual(["AGENTS.md"]);
    } finally {
      fx.cleanup();
    }
  });

  test("refuses to overwrite existing directories even with force", () => {
    const fx = makeFixture();
    try {
      mkdirSync(fx.codexDst, { recursive: true });
      mkdirSync(fx.opencodeDst, { recursive: true });

      const res = syncGlobalRules(fx.cfg, {
        stateDir: fx.stateDir,
        homeDir: fx.homeDir,
        force: true,
      });
      expect(res.skipped).toEqual(["opencode", "codex"]);
      expect(res.updated).toEqual(["claude-code"]);
      expect(lstatSync(fx.codexDst).isDirectory()).toBe(true);
      expect(lstatSync(fx.opencodeDst).isDirectory()).toBe(true);
    } finally {
      fx.cleanup();
    }
  });
});
