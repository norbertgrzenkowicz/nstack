import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const SCRIPT = resolve(
  import.meta.dirname,
  "..",
  "skills",
  "norb-mode",
  "scripts",
  "worktree-audit.sh",
);

function git(cwd: string, ...args: string[]) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "Test",
      GIT_AUTHOR_EMAIL: "test@example.com",
      GIT_COMMITTER_NAME: "Test",
      GIT_COMMITTER_EMAIL: "test@example.com",
    },
  }).trim();
}

describe("worktree-audit.sh", () => {
  test("holds untracked work, rejects closed-unmerged PRs from safe, handles spaces, and stays read-only", () => {
    const root = mkdtempSync(join(tmpdir(), "nstack-wt-audit-"));
    try {
      const bare = join(root, "origin.git");
      const repo = join(root, "main repo");
      const bin = join(root, "bin");
      mkdirSync(bare, { recursive: true });
      mkdirSync(repo, { recursive: true });
      mkdirSync(bin, { recursive: true });

      git(bare, "init", "--bare", "-b", "main");
      git(repo, "init", "-b", "main");
      git(repo, "remote", "add", "origin", bare);
      writeFileSync(join(repo, "README.md"), "hello\n", "utf8");
      git(repo, "add", "README.md");
      git(repo, "commit", "-m", "initial");
      git(repo, "push", "-u", "origin", "main");

      const wtMerged = join(root, "wt merged");
      git(repo, "worktree", "add", "-b", "feat/merged", wtMerged, "HEAD");

      const wtUntracked = join(root, "wt untracked");
      git(repo, "worktree", "add", "-b", "feat/untracked", wtUntracked, "HEAD");
      writeFileSync(join(wtUntracked, "new-notes.txt"), "important draft\n", "utf8");

      const wtClosedPr = join(root, "wt closed pr");
      git(repo, "worktree", "add", "-b", "feat/closed-pr", wtClosedPr, "HEAD");
      writeFileSync(join(wtClosedPr, "wip.txt"), "abandoned commit\n", "utf8");
      git(wtClosedPr, "add", "wip.txt");
      git(wtClosedPr, "commit", "-m", "unmerged branch");

      const wtMergedPr = join(root, "wt merged pr");
      git(repo, "worktree", "add", "-b", "feat/squash-merged", wtMergedPr, "HEAD");
      writeFileSync(join(wtMergedPr, "sq.txt"), "squashed\n", "utf8");
      git(wtMergedPr, "add", "sq.txt");
      git(wtMergedPr, "commit", "-m", "squash branch");

      const ghMock = join(bin, "gh");
      writeFileSync(
        ghMock,
        `#!/usr/bin/env bash
printf '%s\n' '[{"number":10,"state":"CLOSED","headRefName":"feat/closed-pr"},{"number":11,"state":"MERGED","headRefName":"feat/squash-merged"}]'
`,
        { mode: 0o700 },
      );

      const remoteHeadBefore = git(repo, "rev-parse", "origin/main");
      writeFileSync(join(repo, "README.md"), "updated upstream\n", "utf8");
      git(repo, "add", "README.md");
      git(repo, "commit", "-m", "advance main");
      git(repo, "push", "origin", "main");
      git(repo, "update-ref", "refs/remotes/origin/main", remoteHeadBefore);

      const out = execFileSync("bash", [SCRIPT, "-b", "origin/main", repo], {
        encoding: "utf8",
        env: {
          ...process.env,
          HOME: join(root, "empty-home"),
          PATH: `${bin}:${process.env.PATH}`,
        },
      });

      expect(git(repo, "rev-parse", "origin/main")).toBe(remoteHeadBefore);

      const rows = new Map<string, Record<string, string>>();
      const lines = out.trim().split("\n").filter((l) => !l.startsWith("#"));
      const header = lines[0].split("\t");
      for (const line of lines.slice(1)) {
        const cols = line.split("\t");
        const rec: Record<string, string> = {};
        header.forEach((k, i) => {
          rec[k] = cols[i];
        });
        rows.set(rec.WORKTREE, rec);
      }

      expect(rows.get(wtMerged)?.DIRTY).toBe("clean");
      expect(rows.get(wtMerged)?.BUCKET).toBe("safe");

      expect(rows.get(wtUntracked)?.DIRTY).toBe("untracked:1");
      expect(rows.get(wtUntracked)?.BUCKET).toBe("hold-wip");

      expect(rows.get(wtClosedPr)?.PR).toBe("#10/closed");
      expect(rows.get(wtClosedPr)?.BUCKET).toBe("review");

      expect(rows.get(wtMergedPr)?.PR).toBe("#11/merged");
      expect(rows.get(wtMergedPr)?.BUCKET).toBe("safe");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
