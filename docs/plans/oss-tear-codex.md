# nstack open-source, multi-provider, and tear testing plan

Goal: turn `nstack` into a clean, MIT-licensed open-source skill and workflow kit that runs across Claude Code, opencode, and Codex, integrates `anomalyco/tear` as its testing system (both as a bundled skill and as `nstack`'s own executable test suite), and adopts the interaction, safety, and communication model from OpenAI's Skydive release.

## Operating rules

- Work exclusively in an isolated sibling git worktree and branch from `main` (`2736e41`).
- Never modify the main checkout, live harness directories (`~/.claude`, `~/.gemini`, `~/.config/opencode`, `~/.codex`, `~/.config/nstack`), or push to any remote.
- Role split: Gemini 4 Neon designs, orchestrates, reviews every diff, runs gates, and commits; implementing subagents run on `opencode` with `opencode-go/deepseek-v4.1-flash`.

## Verifiable units

### Unit 1. Scaffold testing runtime and open-source repo metadata
- Add root `package.json` (`@anomaly/tear` devDependency plus `check`, `test:pbt`, `test:tear`, `test:watch-pr`, and `test:all` scripts), `.gitignore` (`node_modules/`, `.tear-failures/`), `AGENTS.md`, `CONTRIBUTING.md`, and `.github/workflows/ci.yml`.
- Gate: `bun install`, `bunx tear --version`, `bunx tear doctor`, `node scripts/check-nstack.mjs`, and `watch-pr` tests all exit 0.

### Unit 2. Multi-provider sync core (Claude Code, opencode, Codex)
- Extract pure catalog, frontmatter, collision, and provider-planning logic into `scripts/lib/sync-core.mjs` and keep `scripts/nstack-sync.mjs` as a thin CLI with `init`, `update`, `render`, `apply`, `check-upstream`, and `doctor` across `claude-code`, `opencode`, and `codex` (plus optional `antigravity` and `cursor`).
- Add `docs/harness/codex.md`, update `docs/harness/{claude-code,opencode,antigravity}.md`, add the Codex column and DeepSeek Flash worker guidance to `templates/nstack-models.template.md` and `skills/setup-nstack/SKILL.md`, and split `templates/packs.example.json` (MIT public defaults only) from `templates/packs.local.example.json`.
- Update `skills/norb-mode/scripts/worktree-audit.sh` for Codex and opencode transcript paths, and extend `scripts/check-nstack.mjs` Gate 8 (require `codex.md`) and Gate 9 (open-source privacy scan blocking personal paths and private project names).
- Gate: `node scripts/check-nstack.mjs` exits 0, and `nstack-sync.mjs render` plus `apply` plus `doctor` pass in an isolated `/tmp` state directory across `claude-code`, `opencode`, and `codex`.

### Unit 3. Integrate `anomalyco/tear` skill and executable test suite
- Vendor MIT `skills/tear/SKILL.md` from `anomalyco/tear` (`86a1528ad6c895945787f10aef2d164fb58bf18c`, MIT) with full attribution in `NOTICE.md`.
- Wire `tear` into `skills/tdd/SKILL.md`, `skills/norb-mode/SKILL.md`, `skills/norb-mode/playbooks/{feature,bug-fix,refactoring,release-cut}.md`, `skills/norb-help/SKILL.md`, and `docs/guide/06-verify-and-ship.md`.
- Add `tests/sync-core.pbt.test.ts` (`@anomaly/tear/pbt/bun`) and `tests/nstack-sync.tear.ts` (`@anomaly/tear/mbt`, driving real `nstack-sync` operations over temporary directories with a `--plant-bug` variant).
- Gate: `bun test` exits 0, `tear test tests/nstack-sync.tear.ts --plant-bug` exits 1 with a shrunk trace and `tpbt1_` replay token, `--replay <token> --twice` reproduces identically, and `tear test tests/nstack-sync.tear.ts --fixed --runs 100` exits 0.

### Unit 4. Open-source scrub and OpenAI Skydive design reference
- Replace personal workstation assumptions in core skills, playbooks, references, and agents with portable open-source guidance while keeping MIT attributions intact.
- Add `docs/guide/11-skydive-reference.md` and update `docs/guide/02-norb-mode.md`, `docs/guide/README.md`, and `README.md` using OpenAI's Skydive launch (`https://x.com/OpenAI/status/2132557293476823050`) as the interaction and presentation reference: continuous execution feedback, human-steered direction, real-time safety pauses, explicit speed tiers, measured verification proof, and honest limitations.
- Gate: `node scripts/check-nstack.mjs` passes every gate with 0 failures and 0 warnings.

### Unit 5. Full verification and cross-model trail audit
- Run `bun run test:all` plus isolated 3-provider sync smoke tests, verify `/home/norbert/Projects/nstack` is untouched, and run an independent cross-model audit over the diff and decision trail.
