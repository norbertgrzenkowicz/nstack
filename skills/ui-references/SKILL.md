---
name: ui-references
description: Choose a product reference, component, and type treatment for a web or iOS screen. Spot and replace generic UI.
disable-model-invocation: true
---

# UI references

Start with the decision the user needs to make on this screen. Read the project's design rules, tokens, and a nearby screen. Keep established patterns unless they obscure that decision or fail accessibility.

Open only the reference that answers the question.

| Question | Reference |
| --- | --- |
| How do other products handle an inbox, live status, a product demo, or an agent queue? | [Product studies](references/products.md) |
| How should a compact screen group information and respond to touch? | [Layout and interaction](references/layout-and-feel.md) |
| Which control fits this stack? | [Web and iOS components](references/components.md) |
| What distinguishes headlines, controls, prose, and data? | [Type pairings and tests](references/typography.md) |
| What should I remove, reuse, or install? | [Anti-slop and on-demand installation](references/anti-slop.md) |

Borrow one behavior and name its benefit. For example, keep a job's identity fixed while its status changes so the operator can still find it. Leave the reference's branding behind.

For advice, give one concrete choice, its source, and the state that would expose a bad fit. Install nothing. For implementation, [check the source before adding a component](references/anti-slop.md#install-on-demand). Exercise the riskiest state in the rendered screen and report what happened.

## With the Emil Kowalski pack

Use `pick-ui-library` for library selection, `apple-design` for gesture and sheet behavior, and `emil-design-eng` for interaction polish. Use `break-ui` for worst-case data and `learn-taste` for lasting corrections. These are optional. Follow [project and pack precedence](../norb-mode/references/precedence.md) when guidance overlaps.
