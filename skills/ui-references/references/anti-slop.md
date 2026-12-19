# Replace generic UI

## Remove the default composition

Hide the logo and read the first screen. Can someone tell what changed, what they can do, or which product is being demonstrated? Fix the first missing answer.

| Reject | Replace with |
| --- | --- |
| Neon-purple gradient, glowing orb, or glass panel added as filler | A quiet canvas with the strongest contrast on the current result or primary action. Give brand color a specific region or state. |
| Three identical icon cards for unrelated benefits | A real workflow with input and result. For comparable attributes, align rows under shared labels. |
| Every metric in a box with a badge | One grouped readout with aligned values, units, and a clear exception. |
| Fake dashboard, invented social proof, decorative terminal | A verified product state or an explicitly labeled example that exercises a real interaction. |
| Every section fades up as the user scrolls | Show content immediately. Move the item that changed and preserve its final state with reduced motion. |

For example, replace three cards promising speed, automation, and control with one import preview. Show which rows are valid, which need correction, and what the import action will do. Keep the problematic row editable.

## Install on demand

1. **Check the target.** During research or review, link the candidate and stop before installation. During implementation, inspect the package manifest, lockfile, component directory, registry configuration, and an existing usage. On iOS, check the deployment target first.
2. **Reuse working behavior.** Use the project's slider, modal, or card. If missing, pick a [native control or maintained component](components.md). Avoid drag math, custom focus traps, and one-off card shells. If access or licensing blocks a candidate, use a supported local or platform control.
3. **Inspect the exact item.** Check its publisher, license, dependencies, install scripts, files, styles, and compatibility. Review registry entries as source changes. Keep unverified items as references. Use the target project's licensing rules. Keep third-party code, prompts, artwork, and font files out of nstack.
4. **Preview the change.** In an initialized shadcn/ui project, use its configured [CLI](https://ui.shadcn.com/docs/cli). For a missing slider, inspect `shadcn view slider`, then `shadcn add slider --dry-run`. Check the installed CLI's help for available flags. Look for overwritten wrappers, global CSS changes, and duplicate primitive libraries.
5. **Add only what the screen uses.** Run `shadcn add slider` for that example after review. Use the repo's package runner. Review the diff and lockfile, map styles to tokens, and connect real state. Keep keyboard behavior, labels, and focus management intact.

## Try to break the result

- Adjust the [slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) with arrows, Home, End, and touch. Check announced units. Give each range handle its own name.
- Open the [modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) by keyboard. Check initial focus, Tab and Shift+Tab containment, Escape, and return to the opener. Keep the background inert.
- Render a card or row with a missing image, a long title, and a secondary action. Check that the secondary action does not also open the row.
- Check empty, pending, error, and populated states at the narrowest supported width. Test [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), visible focus, and reduced motion. On iOS, include [VoiceOver and larger text](https://developer.apple.com/design/human-interface-guidelines/accessibility).
