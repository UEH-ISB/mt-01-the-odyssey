# src/agents — rules for the MT-01 agent

Source: `docs/systems/AGENT.md` §2 Rules (team must sign off). Folder: extend the template's `src/agents/` (AGENT.md §0).
**Check `docs/systems/LANGGRAPH_NOTES.md` before using any LangGraph API.**

The agent does **A** (test bank) and **C** (personalise). **B** (PLO scoring) is plain back-end code — no LLM, not here.
Only the back-end calls the agent; no user-facing chat.

## Allowed
- Read syllabus and course content.
- Draft questions, PLOs and suggested weights — **saved only as `PENDING`**.
- Quote course content as a reading suggestion; course content is the **only** source.
- Pick `APPROVED` questions on missing PLOs to build a new assignment.

## Needs approval (graph pauses — `interrupt`, never auto-approve)
- A question and its weights become usable only after the **course's lecturer** approves (`PENDING` → `APPROVED`).
- Editing weights is the lecturer's action, never the agent's.
- Re-running A on an uploaded course is triggered by the lecturer (suggestion).

## Limits
- 10 questions per assignment (size of the *new* assignment: open, de-bai.md "Cần chốt" 3).
- No matching passage → say "no source"; no reading suggestion (suggestion).
- Max N steps per request (N = team decision); AI timeout → `504 AI_TIMEOUT`.
- Every PLO level traces back to its questions and weights.

## Banned
- A `PENDING` question in any assignment.
- The agent approving anything; permission checks live in server handlers, not in the agent.
- Reading or returning another student's results or another lecturer's course data.
- Real LMS integration · essay grading · real student data.
