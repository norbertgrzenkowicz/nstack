### Video and YouTube production

**Goal.** Deliver a verified, render-checked video or carousel package (YouTube episode, talking-head reel, short-form slideshow batch, or AI UGC sprint) ready for Norbert to review once and approve before publishing.

**Why.** Video production fails in two places: weak packaging (boring title, thumbnail, or first 3 seconds) and mechanical defects that logs hide (bad audio loudness, dead-air splices, unreadable phone captions, wrong aspect ratio). Putting deterministic media scripts ahead of human eyes keeps Norbert's review time strictly on hooks and storytelling.

## Guidance

- **Reuse existing project pipelines when present.** Check for installed project workflows (`reel-editor`, `calxd-slideshow-farm`, `john-slides`, `ai-ugc-pipeline`, `ai-ugc-persona`) before building from scratch. For general edits, product demos, or explainers, use `mcp-video`, programmatic video tools, and external `teardown` for exploded technical diagrams.
- **Lock packaging and truth before production.** Set the title and thumbnail premise (YouTube) or 3-second hook (short-form) first. For long-form YouTube arcs, [`../../writing-beats/SKILL.md`](../../writing-beats/SKILL.md) keeps pacing and prerequisites tight. Ground every product claim in the truth bank (`principle-truth-bank-only`).
- **Optional hook pre-screen.** When comparing hook or thumbnail options for CalXd or ads, `synthetic-panel` (if installed) provides a fast synthetic prior. Label synthetic scores explicitly as synthetic priors, not real viewer data.
- **Keep mechanical work in deterministic scripts.** Handle cuts, subtitle burn-in, rendering, asset checksums, and manifest checks with deterministic scripts rather than ad-hoc manual steps (`principle-build-the-lever`).
- **Verify the actual rendered media.** Check `ffprobe` resolution, codec, and frame rate, audio loudness (`-14 LUFS` target and splice checks), visual pacing, caption safe-zones, and visually inspect extracted contact sheets or 390px phone-width probe frames (`principle-prove-it-works`).
- **Optional cold review.** For high-stakes reels, UGC sprints, or YouTube cuts, pass the sealed output packet (rendered frames or contact sheet, caption, script, truth bank) to `adversarial-reviewer` with no editing history.
- **Respect the create-and-publish boundary.** Present the complete verified package once (`../references/claims-and-gates.md`). Stop before posting or spending money. Publishing (`reel-poster`, `tiktok-poster`, YouTube upload) runs only on Norbert's explicit approval referencing that package (`principle-separate-create-and-publish`).

## Completion criteria

- One final check confirms the rendered export passes mechanical media specs, keyframes or contact sheets were inspected directly, captions and claims match the truth bank, and zero external publish or spend calls ran.

**Reply:** package paths (video, slides, caption, contact sheet), mechanical QA results, any open packaging tradeoffs, and a clear prompt to approve before publishing.
