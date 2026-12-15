### Release cut

**Goal.** Prepare, verify, and safely cut a software release across web apps, mobile apps (CalXd), native CLI binaries (`rex`), or Arch Linux packages (Omarchy `PKGBUILD`), with a tested rollback path and post-release health verification.

**Why.** Release mistakes hit real users immediately and are expensive to unwind. Checking blast radius, backward compatibility, build artifacts, and rollback commands before tagging keeps releases boring and reversible.

## Guidance

- **Map blast radius over the exact commit range.** Run [`../../blast-radius/SKILL.md`](../../blast-radius/SKILL.md) across `<last-tag>..HEAD` to surface schema migrations, breaking API or CLI flag changes, config format shifts, and dependency updates.
- **Run deterministic pre-flight checks.** Verify a clean build, full test suite, lockfile integrity, target-specific packaging checks, and `tear test` when present in the repo:
  - Web and services: migration up and backward-compatibility check, env var audit, build artifact check.
  - Mobile apps (CalXd): store metadata and version bump, native build sanity, paywall and crash-reporting config check.
  - Native CLI and Arch packages (`rex`, Omarchy apps): clean binary build, `makepkg` or `PKGBUILD` verification, checksums, and smoke test of the built binary via `rex` or clean shell.
- **Write factual release notes.** Generate changelog entries directly from verified commits and PRs (`../../technical-writing/SKILL.md`, `principle-truth-bank-only`). Do not mention unshipped items.
- **Define rollback and abort triggers before cutting.** Write down the exact rollback command (git revert, previous container or Cloudflare deployment, previous package version, feature-flag kill), note whether data migrations are reversible, and state numeric abort thresholds (error rate, crash rate, p99 latency).
- **Optional cold release check.** For risky schema migrations or major cuts, pass the commit range, migration diff, and rollback steps to `adversarial-reviewer`.
- **Pause at the irreversible boundary.** Stop before tagging, pushing release branches, deploying to production, publishing packages, or submitting to App Store or Google Play (`principle-separate-create-and-publish`).
- **Verify live after cut.** Once Norbert approves and the release ships, confirm real live health (Sentry error rate, Cloudflare status, health endpoints, App Store build processing, or installed CLI binary smoke test) before closing the release.

## Completion criteria

- Pre-flight build, test, and packaging gates pass green, release notes match real commits, rollback steps and abort thresholds are written, and post-release live health is confirmed after operator-approved deployment.

**Reply:** release version and commit range, pre-flight gate results, blast-radius summary, rollback plan, and approval request before cutting (or live verification results after release).
