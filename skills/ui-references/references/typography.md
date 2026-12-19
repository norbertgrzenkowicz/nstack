# Choose type by role

Keep the project's deliberate type choices. If it already uses Inter, fix hierarchy, measure, and spacing first. For an open brief, skip the automatic Inter stack. Try the hardest real heading, a control label, and a changing value before choosing a family.

## Web pairings

These are starting points for different reading tasks. Use one pairing at most. A single family often covers a whole workspace.

| Screen | Pairing | Where the contrast helps |
| --- | --- | --- |
| Reading and analysis | [Newsreader](https://fonts.google.com/specimen/Newsreader) with [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) | Set the article title and long paragraphs in the serif. Use the sans for navigation, filters, and figure labels. |
| Developer tools | [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans) with [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) | Keep questions and actions in the sans. Reserve mono for commands, identifiers, and aligned output. |
| Consumer product launch | [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) with [Source Sans 3](https://fonts.google.com/specimen/Source+Sans+3) | Use the expressive face for a short headline. Let the quieter face handle explanation, forms, and small labels. |

## Fit the text

- For a new reading layout, try 1 rem body text with 1.5 line height and a measure near 60 characters. Start a short display heading around 1.1 line height. Check accents and descenders before tightening. Keep controls at natural tracking.
- Distinguish the current value by size or weight. Keep the unit close and the target quieter. Use [tabular figures](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric) for changing times and comparable totals. Reserve enough width for the longest formatted value. Equal-width digits alone cannot absorb an extra digit.
- On iOS, start with [Dynamic Type styles](https://developer.apple.com/design/human-interface-guidelines/typography) and `monospacedDigit()` for counters. Let a trailing value drop below its label at large sizes. Keep the native text styles when translating a web reference.
- Before loading a web font, verify usage rights and language coverage. Load only the weights and scripts in use. Compare [fallback metrics](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-size-adjust) and [font loading](https://web.dev/articles/font-best-practices) on a cold visit.

**Render a stress sample.** Compare `Łódź`, `Żółć`, `0O 1Il`, and `9:59` changing to `10:00` with the project's longest translation. Check the fallback and loaded face at phone width and [200% text size](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html). Look for clipping, missing glyphs, moving actions, or a label separated from its value.
