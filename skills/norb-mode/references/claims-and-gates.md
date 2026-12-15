# Claims, truth banks, and approval gates

Shared conventions for writing, video, marketing, entrepreneurship, and release playbooks.

## Truth bank locations

Look for an owner-verified facts source in this order before writing public copy, scripts, or release notes:
1. Project truth file: `brand/facts.md`, `marketing/claims.md`, or `.agents/product-marketing.md`.
2. Direct measured evidence from the current repo: `git log`, test or benchmark output, App Store metadata, or live analytics exports.

When a stronger claim lacks proof, keep it out of the deliverable and list it under `To make this true` with the exact evidence or product change required.

## Show-once draft review versus explicit publish approval

- **Reversible drafts (articles, video renders, slideshows, ad copy, decision memos).** Do not pause mid-pipeline to ask for approval on outlines, rough cuts, or individual slides. Run generation, deterministic QA scripts, and any final review check end to end, then present one complete package once. For reversible edits, the operator's next message approves everything they do not object to.
- **Irreversible external actions (publishing to Instagram, TikTok, or YouTube, launching paid ads, sending mass emails, production deploys, App Store submissions, force-pushing shared branches).** Implicit approval does not apply. Pause with the exact package path, checksum or commit SHA, target destination, and rollback or abort note, and wait for explicit operator approval referencing that package.

## Deterministic QA before human review

Whenever a deliverable has mechanical invariants (video resolution, frame rate, `-14 LUFS` audio loudness, caption safe zones, dead-air splices, App Store character limits, broken Markdown links, build checksums), check them with a deterministic script before presenting the package so review time goes strictly to hooks, message, and craft.
