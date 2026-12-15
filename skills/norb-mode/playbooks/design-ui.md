### Design and UI craft

**Goal.** Build or polish mobile apps in React Native, Expo, or Swift, web apps, landing pages, or native desktop UI with coherent visual craft, accessible defaults, and real rendered verification.

**Why.** AI-built UIs default to generic styling, sloppy easing, broken mid-flight animations, layout shift, and failing contrast. Splitting ownership clearly across existing tokens, Emil Kowalski's motion craft, and Jakub Krehel's accessibility and layout standards removes contradictory edits.

## Guidance

- **Check project tokens and precedence first.** Read existing `DESIGN.md`, theme tokens, and [`../references/precedence.md`](../references/precedence.md) so edits align with the repo and resolve conflicts cleanly (Emil wins motion, choreography, gestures, mobile-web touch, Expo, CLS, and Swift; Jakub `better-*` wins WCAG 2.2 accessibility, OKLCH color contrast, layout, typography, UX copy, static styling, Figma fidelity, and UI diff review).
- **Ground open visual directions before coding.** When starting from a Figma file or screenshot, read external `build-design`. When capturing a reference site, app, or video style, read external `extract-taste` or `explain-interface`. When the UI direction is open, explore live variants via `playbooks/prototype.md` (`emil-prototype` for interactive motion pieces; `variant` for in-page layout, density, or typography).
- **Match tools to the platform.**
  - Web UI and landing pages: `better-*` for structure, type, color, copy, and accessibility; `animate`, `choreograph`, `gestures`, `mobile-native`, `apple-design`, and `pick-ui-library` for interaction craft.
  - Mobile apps in React Native, Expo, or iOS Swift: `animate-expo` (Reanimated 4 worklets, native sheets, haptics) and `write-swift` (Swift 6 concurrency and SwiftUI).
  - Native desktop apps: apply the same frequency and interruption rules (0ms on high-frequency keyboard actions, interruptible transitions) in Qt Quick.
- **Stress test before calling it done.** Check component states (`state-machine`), hostile edge-case data (`break-ui`), layout shift (`fix-layout-shift`), mid-flight interruption (`interrupt-ui`), and frame budget (`animation-performance`) as appropriate to the change.
- **Capture lasting taste lessons.** When the operator corrects visual details during a session, offer to record durable project rules in `DESIGN.md` via external `learn-taste`.

## Completion criteria

- One verification pass on the rendered UI confirms visual and interactive behavior across desktop and mobile viewports (390px where relevant), keyboard and contrast basics hold, and optional `interface-review` or `review-animations` flags no blocking regressions.

**Reply:** what changed visually or interactively, any precedence or tradeoff calls, and the real screenshots or verification results.
