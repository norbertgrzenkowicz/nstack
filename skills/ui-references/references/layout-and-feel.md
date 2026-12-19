# Layout and interaction

These observations come from a web landing page and its interactive phone demo. The measurements describe that example. Map the relationships to the target project's tokens.

## Give the page and the app different rhythms

On the page, a centered 1100 px shell pairs a short claim and one action with a working demo. The gap grows from 2 to 5 rem. At 900 px and below, the demo stacks under the copy. A hidden copy of the longest rotating word reserves space so the button stays still.

Inside the demo, a date control stays above a scrolling history. The summary and composer stay within thumb reach. Reserve the composer's height in the layout so the last item remains visible. An empty history gets one centered hint. The controls stay where they will be after the first entry.

## Group by distance

| Relationship | Example in the demo | Apply it |
| --- | --- | --- |
| Label and value | 4 px gap on one baseline | Make the current value stronger than the unit or target. |
| Icon and track | 8 px gap | Repeat the same alignment across related measures. |
| Related totals | Four columns with 10 px gaps inside one rounded panel | Use one shared background and expand the group for detail. |
| Panel and screen | 12 px side insets and 16 px vertical padding | Align neighboring panels. Give the empty state more room, with 24 to 32 px gaps or padding. |

## Give color a job

The dark theme steps from black to charcoal groups to raised controls. The light theme uses a pale canvas and white groups. Keep distinct roles for primary values, supporting text, and hints. Check each pair in both themes.

Green marks the current day and the preferred action. Other hues identify measures and status. Repeat each measure's icon and label beside its track. A target stays readable even when its track is empty. Use a stronger fill for the main action and a quieter outline for alternatives.

## Let a gesture change its mind

- The example compresses a pressed control to 97% over 140 ms, then springs back. A slide off the target cancels activation. Reduced motion skips the scale. Preserve normal click and keyboard activation.
- A sheet follows the finger once a downward drag wins. It cancels the pending tap, leaves inputs alone, and uses release speed and distance to settle. In the embedded summary, a vertical touch scrolls the host page. A tap opens the detail.
- A date change crossfades labels in the same slot. A reversible deletion offers Undo. If the user changes days before undoing, acknowledge restoration even though the row is now offscreen.

**Check the transition from empty to full.** Add an entry, open the keyboard, scroll to the last row, then undo a change from another day. The entry point should stay reachable and the result should be clear without relying on motion or color.
