### Writing an article or guide

**Goal.** Produce a clear, opinionated, publication-ready article, essay, newsletter, or technical guide grounded in verified facts and free of AI writing tells.

**Why.** Jumping straight into prose before finding the core thesis produces padded outlines, while letting an LLM invent statistics or skip prerequisite concepts loses readers. Separating raw exploration from structural shaping keeps the author's real voice intact.

## Guidance

- **Explore before committing to structure when raw thinking is messy.** Use [`../../writing-fragments/SKILL.md`](../../writing-fragments/SKILL.md) or [`../../grill-me/SKILL.md`](../../grill-me/SKILL.md) to pull out concrete stories, complaints, and load-bearing terms before outlining.
- **Ground claims early.** Check the truth bank per [`../references/claims-and-gates.md`](../references/claims-and-gates.md) (`principle-truth-bank-only`). Move unverified stronger claims into a `To make this true` note rather than guessing numbers.
- **Shape to fit the format.**
  - Narrative deep dive or tutorial where reader prerequisites matter: use [`../../writing-beats/SKILL.md`](../../writing-beats/SKILL.md) to track grounded concepts beat by beat.
  - Argumentative essay or X Article where every paragraph earns its space: use [`../../writing-shape/SKILL.md`](../../writing-shape/SKILL.md).
  - Developer documentation site: pair [`../../technical-writing/SKILL.md`](../../technical-writing/SKILL.md) with [`../../perfect-docs/SKILL.md`](../../perfect-docs/SKILL.md).
- **Polish cleanly.** Run [`../../unslop/SKILL.md`](../../unslop/SKILL.md) and [`../../technical-writing/SKILL.md`](../../technical-writing/SKILL.md) on the finished draft. Keep sentences plain, active, and specific.
- **Optional independent critique.** For high-stakes or flagship posts, hand the finished draft and truth bank to `adversarial-reviewer` (cold context, no drafting history) to catch logical jumps, weak openings, or unbacked claims.
- **Keep creation separate from publishing.** Present the complete finished draft and claim notes once. Exporting to Obsidian (`obsidian-cli`) or a publishing platform runs only after explicit approval (`principle-separate-create-and-publish`).

## Completion criteria

- One final pass confirms every metric, citation, and code example in the finished draft is verified (or moved to `To make this true`), AI tells are stripped, and all links resolve.

**Reply:** draft path, summary of thesis and structure, any unverified claims parked in `To make this true`, and readiness for review.
