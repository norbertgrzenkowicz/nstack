---
name: principle-encode-lessons-in-structure
description: "Apply when you catch yourself writing the same instruction a second time, or notice a recurring correction. Encode the rule as a lint, metadata flag, runtime check, or script instead of more text."
disable-model-invocation: true
---

# Encode Lessons in Structure

If the lesson needs judgment and cannot be encoded, make the instruction more prominent and add an example of the failure mode.

For recurring media, formatting, schema, timing, or link invariants, put a deterministic stdlib script (Python or Node returning exit 0 or non-zero) ahead of LLM review so the model focuses on taste and structure rather than counting characters or checking dimensions.

**Corollary:** If the fix is structural, only use the structural fix. The instruction is the symptom.
