---
name: tech-matching
description: Use when choosing a technology, tech stack, framework, library or tool — "which should we use", "compare options", "top k" — from given documents, requirements, expected input/output and resources (team skills, budget, time). Returns the top k candidates per need, then records the user's own choices.
---

# Tech matching

## Inputs
- The files or text the user names: documents, requirements, expected input, expected output,
  resources (team skills, budget, time).
- `k` — candidates per need (default 3).
- The target file for the result. If none is named, ask for one before writing anything.

## Steps
1. Read every input. List the needs, one line each, with the source line (`file:line` or quoted text):
   what must go in · what must come out · constraints (scope limits, budget, team skills, deadline).
2. For each need, list candidate technologies.
3. Score each candidate against the constraints: fit · cost / effort · maturity · risk.
4. Keep the top k per need. For each: one-line benefit, one-line cost, the source line it relies on,
   and one official link. Fetch the link to confirm it; if you cannot, write "could not fetch" in its
   place — never fill a link in from memory.
5. Show the table. Then ask ONE question at a time with AskUserQuestion: one need per question,
   its k candidates as options, none marked "Recommended". Record each answer before the next question.

## Output — written only to the target file
| Need | Rank | Technology | Benefit | Cost | Source | Link |
|---|---|---|---|---|---|---|

**Decisions** — need → chosen technology (the user's words, with the date).
**Open decisions** — needs the user skipped or deferred, with what is still unclear.

## Rules
- No source line → mark the row "(suggestion)".
- Never choose for the user: no default pick, no ranking presented as a verdict.
- Edit no file except the target.
- Flag with ⚠ any candidate the brief rules out (a paid service, out of scope, a skill the team
  lacks). Keep it in the table so the user sees why it was excluded.

## Done when
- Every need has k candidates, each with a source (or "(suggestion)") and a link (or "could not fetch").
- Every need's choice is under **Decisions** or **Open decisions**.
