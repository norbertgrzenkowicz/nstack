---
name: principle-separate-create-and-publish
description: "Apply when a workflow both produces an artifact and ships it externally (social posting, video uploads, ad spend, production deploys, package publishes, outbound sends). Keep reversible creation separate from irreversible publication."
disable-model-invocation: true
---

# Separate create and publish

**Goal.** Keep reversible artifact creation autonomous and separate from irreversible external publication, spend, or deployment.

**Why.** Mixing generation with publishing turns a minor hallucination, broken render, or bad migration into public damage or real financial loss. Separating the two lets creation run end to end without nagging while ensuring nothing leaves the machine without clear operator sign-off.

## Guidance

- Creation pipelines produce a finished, self-contained package (final media, copy, release notes, checksum or digest, and QA summary) and stop before calling publish, deploy, ad-launch, or send APIs.
- Publishing tools consume an approved package as read-only input, verify the operator's explicit approval for that exact package, make zero content edits during publish, and record the resulting permalink, tag, or receipt.
- For reversible creative drafts (outlines, copy, renders), do not pause mid-pipeline for intermediate sign-off. Present the complete reviewed draft once, then wait for explicit approval before publishing.

## Completion criteria

- Creation finishes with a verified local package and zero external side effects. Publication runs only after explicit operator approval targeting that package.
