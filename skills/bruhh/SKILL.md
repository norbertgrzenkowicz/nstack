---
name: bruhh
description: Compress text that already exists (your previous reply, a report above, or text pasted from another tool or agent) as short as possible without losing a fact; lists become `git log --oneline`-style lines, prose becomes one sentence a coworker would say. Use it every time the user complains about length, even casually ("too long", "tl;dr?", "shorter pls", "wall of text", "condense", "squash", "not reading all that", /bruhh), including with constraints like "keep the commands". Not for writing new short content (commit messages, a tl;dr section in a doc, UI strings) or shrinking files in a repo.
---

# bruhh

The reader's time is the scarce thing. Report like a sharp colleague giving a status update: concrete, no essay. Shorter is the goal, but every fact must survive. A short answer that drops a path, number or caveat is worse than the long one.

## What to compress

- No argument: your previous message in this conversation.
- Argument or pasted text: that text.

Output only the compressed version. No "here's the short version", no closing line, no note on what you cut.

## Keep exactly

These carry the information, so copy them character for character:
- numbers, units, dates, versions, IDs, hashes, counts
- file paths, `file:line`, URLs, commands, flags, code, error text
- names of things: functions, branches, tools, people, services
- decisions made, what is still open, what the user must do next
- warnings and caveats that change what the user does ("needs restart", "not pushed", "tests skipped")
- negatives: "X did not work" and "Y untested" are facts

Code blocks and commands stay in code blocks, unchanged. Shorten the words around them, never inside them.

## Cut

Preamble, restating the question, recaps of what was just said, transitions ("Next,", "Additionally,"), hedges ("I think", "it seems", "basically"), politeness, offers ("let me know if…", "want me to…?"), explanations of obvious things, duplicate statements of one fact, adjectives that add nothing ("comprehensive", "robust").

## Shape

Pick by the content, not the input's formatting.

**Several items, steps, changes, findings, options**: `git log --oneline` style, inside a fenced `text` block. The fence matters: bare consecutive lines get merged into one paragraph by markdown renderers, which destroys the look. Inside the fence, write commands and paths plain (no backticks; they'd print literally).

```text
1 deps    npm ci
2 env     add STRIPE_KEY to .env.dev; never the sk_live key
3 db      bin/migrate --staging (needs VPN, port 5433)
4 run     restart api; GET /healthz -> {"status":"ok"}
```

- One line per item. An item is one step, one finding, one change: its cause, location, numbers and fix all go on that line, joined with `;`. Never spread one item over several lines with the same key.
- Lead with a short key (step number, file, id, or area like `auth`), padded so the text lines up. Then the point, verb first, lowercase.
- Lines may run long when the item has many facts; that beats splitting. Aim under ~100 chars.
- Order: what the original ordered by, else most important first.

**One idea / prose / explanation / status**: one sentence, said the way you'd say it out loud to a busy teammate. "Fixed the login crash by null-checking `user.token` in `auth.ts:42`; not pushed yet." Contractions fine. Semicolons fine.

**Mixed** (a takeaway plus details): the one sentence first, then the oneline block. Nothing else.

If one sentence can't carry every fact, don't drop facts to fit: keep the sentence for the headline (what happened, current state) and put only the remaining facts in the block. Each fact appears once; a list line that repeats the sentence is wasted.

## Re-pitch when a message did not land

If the user asks to re-pitch an unclear explanation rather than shorten it ("wait what?", "explain plainly"), add the missing context the previous message skipped, use plain ASD-STE100-style sentences, and match the project's `GLOSSARY.md` or `GLOSSARY-MAP.md` terms when present.

## Check before sending

Walk the original once and tick each fact from "Keep exactly". Anything missing goes back in. Then cut: any fact said twice, any two lines that are really one item, any word that loses nothing when removed. The result should be clearly shorter than a plain "make it shorter" rewrite would be.
