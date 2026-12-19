# Choose a component by behavior

Start with the project's working controls. If a capability is missing, choose one source below. [Inspect it before installation](anti-slop.md#install-on-demand). The links are references. No code, fonts, icons, or registry items ship with this skill.

## Web

| Need | Start here | Decision |
| --- | --- | --- |
| Simple browser controls | [Range input](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range), [dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) | Use a labeled range for approximate values. Use a number field for exact entry. Open a native modal with `showModal()` and provide an explicit close action. |
| Styled React components | shadcn/ui [Slider](https://ui.shadcn.com/docs/components/slider), [Dialog](https://ui.shadcn.com/docs/components/dialog), [Card](https://ui.shadcn.com/docs/components/card) | Add only the missing part. Match the project's Base UI or Radix variant. Use Card for a self-contained object with a heading and related actions. Use rows for comparisons. |
| Unstyled React controls | Base UI [Slider](https://base-ui.com/react/components/slider), [Dialog](https://base-ui.com/react/components/dialog), [Drawer](https://base-ui.com/react/components/drawer) | Use the slider for a range with two handles. Choose a drawer when users need a temporary side panel and a dialog for a focused decision. |
| Existing Radix project | Radix [Slider](https://www.radix-ui.com/primitives/docs/components/slider), [Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) | Keep the local wrappers, portal, and focus conventions. Style the exposed parts without replacing their input handling. |
| Search or commands | [Base UI Combobox](https://base-ui.com/react/components/combobox), [cmdk](https://cmdk.paco.me/) | A combobox selects a field value. A command menu runs an action. Show the difference in the result labels. |
| Localized date ranges | [React Aria DateRangePicker](https://react-aria.adobe.com/DateRangePicker) | Use for editable date segments plus a calendar. Test typing both dates and crossing a month boundary. |
| Feedback after a reversible action | [Sonner](https://sonner.emilkowal.ski/) | Reuse one toaster. Offer Undo for a reversible change. Keep validation errors by the field. |
| Movement between states | [Motion layout animations](https://motion.dev/docs/react-layout-animations) | Track an item across a reorder or expansion. A simple hover fade needs only CSS. |
| Vue or Svelte | [Reka UI Slider](https://reka-ui.com/docs/components/slider), [Bits UI Dialog](https://bits-ui.com/docs/components/dialog) | Use the framework's own bindings and focus handling. Keep React examples as visual references. |

### Find a specific interaction

- [21st.dev](https://21st.dev/community/components) has community previews. Search by behavior, such as a file tree with inline rename. Check the original author, source, and terms for the individual item.
- [Magic UI Animated List](https://magicui.design/docs/components/animated-list) can demonstrate events arriving in sequence. For a live queue, preserve focus and scroll position when an event arrives.
- [beUI Expandable Tabs](https://beui.dev/components/blocks/expandable-tabs) demonstrate revealing the active label in a narrow toolbar. Keep accessible names on collapsed tabs. Use persistent text for unfamiliar icons.

## Native iOS

Use the [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) and SwiftUI controls supported by the deployment target.

| Need | SwiftUI starting point | Check |
| --- | --- | --- |
| Inbox and detail | [NavigationStack](https://developer.apple.com/documentation/swiftui/navigationstack) and [List](https://developer.apple.com/documentation/swiftui/list) with `swipeActions` | Preserve row identity on return. Make actions reachable without swiping. |
| Settings or a summary | [Form](https://developer.apple.com/documentation/swiftui/form) with sections or [GroupBox](https://developer.apple.com/documentation/swiftui/groupbox) | Let labels wrap at accessibility sizes. Keep related values together. |
| Adjust a value | [Slider](https://developer.apple.com/documentation/swiftui/slider), [Stepper](https://developer.apple.com/documentation/swiftui/stepper), [Picker](https://developer.apple.com/documentation/swiftui/picker) | Slide for a continuum, step for exact increments, pick for named options. Announce the value and unit. |
| Temporary task | `sheet` with [presentation detents](https://developer.apple.com/documentation/swiftui/presentationdetent) | Try the keyboard and large text at each height. Allow expansion when content needs room. |
| Glanceable status | [Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities) and [SF Symbols](https://developer.apple.com/sf-symbols/) | Choose a symbol available on the oldest supported OS. Pair state with text, label icon-only actions, and test with VoiceOver. |
