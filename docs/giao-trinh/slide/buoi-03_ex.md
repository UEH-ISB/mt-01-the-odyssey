# Session 03 — Exercises: from the 5-block map to the first skeletons of MT-01

**Exercise book** · companion to the slide deck [`buoi-03.html`](buoi-03.html) (exercise slides `#ex1-brief` … `#ex4-steps`) and the lecture note [`buoi-3_lecture_note.md`](buoi-3_lecture_note.md) · course: *Mentoring for AI-aided Projects* · The Odyssey

> **How to use this file.** The slides carry the short version of each exercise. This file carries the full version.
> Every exercise has the same parts, in the same order as its two slides:
>
> | Slide 1 — the brief | Slide 2 — the steps |
> |---|---|
> | **Task** — the problem, the requirements, what goes in and what must come out | **Main steps** — high-level, each with an AI-aided method (a prompt, plan mode, a skill) and, for the first steps, the **manual** way |
> | **Input & tools** — knowledge, tools, files | **Manual — no AI** — sensitive or security steps a person must do |
> | **Expected output** — the files, with a figure or table of what is in them | **Keywords** — terms to look up for self-study |
>
> Each exercise ends with a **Done when** check you run yourself.
> Shell commands are written for **Git Bash** (the repo's default shell on Windows).
>
> **Gate 1 runs through every exercise.** Besides its files in `docs/systems/`, each exercise fills specific sections of the two Gate 1 documents — the **1-page brief** (`docs/brief.md`) and the **PRD** (`docs/prd.md`) — and Exercise 1.2 produces the **wireframe / UI flow** (`docs/ui-flow.md`). Read [§0.5](#05-gate-1--brief-prd-and-ui-flow-built-by-the-four-exercises) first; the source is [`docs_sp/gate-1-chot-de-tai.md`](../docs_sp/gate-1-chot-de-tai.md). In the Vietnamese deck [`buoi-03_vi.html`](buoi-03_vi.html) these are slides `#g1-brief-prd` and `#g1-map`.

---

## Contents

| # | Exercise | After slides | Today | Continues in |
|---|----------|--------------|-------|--------------|
| 0 | [Before you start — the rules of the game](#0--before-you-start--the-rules-of-the-game) — incl. **0.5 Gate 1: brief vs PRD** | — | read | — |
| 1.1 | [5-block map and stack](#exercise-11--5-block-map-and-stack) | 3 – 8 | steps 1 – 7 | every later exercise |
| 1.2 | [Front-end pages and APIs](#exercise-12--front-end-pages-and-apis) | 12 – 15 | steps 1 – 3 | buổi 4: steps 4 – 8 |
| 1.3 | [Back-end components and APIs](#exercise-13--back-end-components-and-apis) | 18 – 21 | steps 1 – 3 | buổi 4: steps 4 – 7 · DevOps: step 8 |
| 1.4 | [Agent job, rules and flow](#exercise-14--agent-job-rules-and-flow) | 27 – 29 | steps 1 – 2 | next chapter: steps 3 – 8 |
| G1 | [Gate 1 — assemble and submit](#gate-1--assemble-and-submit) | — | after 1.4 | deadline: end of week 2 |
| A | [Appendix — self-learning prompts](#appendix--self-learning-prompts-with-claude-code) | — | any time | — |

Exercise slides in the deck: Ex 1.1 = slides 9 – 10 · Ex 1.2 = 16 – 17 · Ex 1.3 = 22 – 23 · Ex 1.4 = 30 – 31.

---

## 0 · Before you start — the rules of the game

### 0.1 One project, four exercises

Every exercise produces a file the next one reads. Nothing is a throw-away drill.

```
docs/de-bai.md ──► Ex 1.1  docs/systems/ARCHITECTURE_5BLOCK.md      (5 blocks + a technology each)
                     │
                     ├──► Ex 1.2  SPEC.md · UX.md · FE_PLAN.md + src/app …   (pages, components, API list)
                     │            │
                     │            └──► Ex 1.3  API.md · BACKEND_PLAN.md · tasks.json + src/api …  (endpoints, contract, auth)
                     │                        │
                     └────────────────────────┴──► Ex 1.4  AGENT.md · LANGGRAPH_NOTES.md + src/agent/  (job, rules, flow)
                                                          │
                                                          └──► buổi 4: build, wire, test

Gate 1, built along the way (§0.5):
  Ex 1.1 ──► creates docs/brief.md + docs/prd.md, fills the foundation
  Ex 1.2 ──► docs/ui-flow.md (wireframe + UI flow) · brief "Giải pháp" · PRD §3 §4 §5 §6
  Ex 1.3 ──► brief "Đo thành công" · PRD §2 §3 §5 §6 §7 (the server side)
  Ex 1.4 ──► brief "Vì sao cần AI" · PRD §5 §6 §7 §8 §9 (the agent side) ──► Gate 1 submit
```

**Rule:** the first lines of every document you write in `docs/systems/` say which earlier files it is based on.

### 0.2 Who decides what

The repo's agent rules ([`.agents/rules/hoc-cung-ai.md`](../../../.agents/rules/hoc-cung-ai.md)) apply to these exercises:

| Claude does | **You** do |
|---|---|
| reads files, drafts documents, proposes options, scaffolds boilerplate | choose users, scope, framework, thresholds, what to keep or drop |
| explains terms, finds and summarises docs (with links) | open at least one link and check the summary is right |
| suggests a check | **run the check yourself** — "Claude said it works" is not a check |

If Claude in this repo answers "which do you prefer?" or "what did the `ERROR` line say?", that is the rules working, not Claude being unhelpful.

### 0.3 Four Claude Code ideas you need today

| Idea | What it is | Where it lives | When it acts |
|---|---|---|---|
| **CLAUDE.md** | Project memory: conventions, commands, rules. *Advice.* | repo root; a folder can have its own (`src/agent/CLAUDE.md`) | loaded at the start of every session (folder ones when Claude works there) |
| **Plan mode** | Claude reads and proposes, but **does not edit** until you approve | `Shift+Tab` until the status line shows plan mode | while you design |
| **Skill** | A reusable "how we do X here" package: instructions, optionally scripts and templates | `.claude/skills/<name>/SKILL.md` | **loaded when relevant** — Claude matches your request against the skill's `description`; you can also call it as `/<name>` |
| **Hook** | A shell command the Claude Code harness runs on an event (`PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`, …) | `.claude/settings.json` (view with `/hooks`) | **always**, every time the event fires — Claude cannot "forget" it |

Rule of thumb: *if it is a preference, put it in CLAUDE.md; if it is know-how for one kind of task, make it a skill; if it must never be broken, make it a hook.*

> **This repo already has hooks.** `.claude/settings.json` runs `scripts/log_hook.py` on `UserPromptSubmit`, `PostToolUse` and `Stop` to log AI usage, and a separate **Git** pre-push hook ships the log. Do **not** call `scripts/log_*` by hand ([`.agents/rules/ai-log-hook.md`](../../../.agents/rules/ai-log-hook.md)). When you add a hook, **add** to the `hooks` object — never replace it.

### 0.4 Where the exercises sit — the software development life cycle (SDLC)

Slide 8 of the deck shows the six steps every software project walks through. **All exercises in this chapter (1.1 – 1.4) are about steps 1, 2 and 3** — nobody tests or deploys today.

| # | SDLC step | What happens | In this chapter |
|---|---|---|---|
| 1 | **Planning / Requirement** | Write down the business — the **Business Flow** file. You need it before you can tell the AI what you want. | `docs/de-bai.md`, the 5-block map, the agent's job and rules (Ex 1.1, 1.4) |
| 2 | **Design** | Draw the interface + dummy data, to see what the project will look like. | pages, UX and the API list (Ex 1.2, 1.3) |
| 3 | **Code** | Choose the tech stack, set up skills, put `CLAUDE.md` in. | step 1 of each exercise: project memory, skills, hooks, skeletons |
| 4 | Testing | Test all the code, security and performance — no testing, no production. | later chapters |
| 5 | Deploy | Move to the real environment. Usually buy a **VPS**; serverless only for a small landing page or a personal project. | later chapters (DevOps) |
| 6 | Maintain | Monitor the running application and fix bugs. | later chapters |

Each document you write in `docs/systems/` is a step 1 – 3 artifact; steps 4 – 6 need a running system, which comes after these skeletons exist. The Gate 1 documents of §0.5 sit in the same steps: the **brief** and the **PRD** are step 1 (requirement), the **wireframe / UI flow** is step 2 (design).

### 0.5 Gate 1 — brief, PRD and UI flow, built by the four exercises

**Gate 1 (G1)** is the first of six gates: *settle the problem and the design before writing logic* ([`gate-1-chot-de-tai.md`](../docs_sp/gate-1-chot-de-tai.md), "G1 là gì"). Deadline: end of week 2. It checks four deliverables:

| # | Deliverable | File | Made in |
|---|---|---|---|
| 1 | 1-page brief | `docs/brief.md` | created in Ex 1.1, every exercise fills sections |
| 2 | PRD | `docs/prd.md` | created in Ex 1.1, every exercise fills sections |
| 3 | Wireframe / UI flow | `docs/ui-flow.md` | **Exercise 1.2**, step 2d |
| 4 | GitHub repo + AI log | the repo, `.ai-log/` hooks | buổi 01 — only re-check the list in "Gate 1 — assemble and submit" |

Nothing here is extra work at the end: each exercise already reads `de-bai.md` and writes a `docs/systems/` file; its **Gate 1 step** turns that work into the sections below. The brief and the PRD **link** to `docs/systems/` — they never copy it.

#### Brief vs PRD — two documents, two different questions

| | **1-page brief** — `docs/brief.md` | **PRD** — `docs/prd.md` |
|---|---|---|
| **Purpose** | Prove the team **understands the problem**: problem, users and solution on one page | Open the brief into something you **can code**: who may do what, how the system reacts |
| **Answers** | Who has which problem? What does the product do? **Why does it need AI?** What do we deliberately **not** do? Which numbers say we succeeded? | What may each role do? The main flow? Where is a risky action **confirmed**? What does the user see on errors? Where does data come from? Which stack? What is **not decided yet**? |
| **Readers** | coach, judges, the whole team — read in 2 minutes | the team's developers **and the AI coding agent** — read every day as context |
| **Shape** | exactly **1 page**, 6 sections; about people, not technology | 9 sections, not long; each links to `docs/systems/` |
| **Life cycle** | settled at G1; changes only when the scope changes | **living document** — updated **in the same PR as the code**; open points in §9 |
| **Graded at** | **A1** Problem–Solution fit | **A2** Product thinking; §5 and §6 return at Demo Day as **B1, B3** |
| **Self-test** | *Cannot fit it on one page → the problem is not settled yet.* | *PRD wrong = code wrong* — the agent reads the PRD, trusts it, and generates code from it. |

The same MT-01 idea at the two levels:

| Idea | Brief — one line, for people | PRD — enough to code and to test |
|---|---|---|
| Approving questions | Questions enter an assignment only after the lecturer approves them. | §5: only the course's lecturer may call `POST /questions/{id}/approve`; the confirmation screen shows the question, its PLOs and weights before the click; any other role → the server returns **403**. |
| Reading suggestion | Why AI: find the right passage to read in the course content. | §6: no matching passage → say "no source", suggest nothing · §7: the course content is the **only** source; every suggestion carries its citation. |

Templates: the brief and the PRD use **exactly** the headings in [`gate-1-chot-de-tai.md`](../docs_sp/gate-1-chot-de-tai.md) sections "1 · 1-page brief" and "2 · PRD" (keep the Vietnamese headings — the checks below grep for them). A section not written yet holds `TODO (Ex 1.x)` with the exercise that will write it.

#### Which exercise fills which section

**W** = writes the section first · **+** = adds to it. After Ex 1.4 every section has a draft.

| Document · section | Ex 1.1 · 5 blocks | Ex 1.2 · Front-End | Ex 1.3 · Back-End | Ex 1.4 · Agent |
|---|---|---|---|---|
| **brief** · Bài toán | **W** from "Vấn đề" | | | |
| · Người dùng mục tiêu (≥ 2 roles) | **W** from "Hai vai…" | | | |
| · Giải pháp | **W** the one sentence | **+** 3–5 bullets: pages per role | | |
| · Vì sao cần AI | | | | **W** the five questions, question 2 |
| · Không làm (Non-goals) | **W** from "Phạm vi cố tình loại khỏi đề" | | | **+** the "Banned" row |
| · Đo thành công bằng gì | | | **W** acceptance numbers (403 …) | **+** eval: golden ≥ 45 cases |
| **PRD** · §1 Bối cảnh & Mục tiêu | **W** | | | |
| · §2 User personas | **W** role · goal | | **+** permissions = role matrix | |
| · §3 User stories P0/P1/P2 | | **W** MUST → P0 | **+** acceptance criteria | |
| · §4 Luồng chính | | **W** from the UI flow | | |
| · §5 Human-in-the-loop | | **W** confirmation screen | **+** server check, 403 | **+** graph interrupt |
| · §6 Xử lý lỗi & giới hạn | | **W** processing · empty · error | **+** status codes, error format | **+** "no source", step limit, bad LLM output |
| · §7 Dữ liệu | | | **W** entities, mock data only | **+** citation contract |
| · §8 Tech stack | **W** the 5 blocks | **+** ADR-001 | **+** layers | **+** pinned versions |
| · §9 Known Ambiguities | **W** "Cần chốt" + open decisions | **+** | **+** | **+** |
| **ui-flow.md** · ≥ 6 screens + Mermaid | | **W** — the output of Ex 1.2 | | |

#### Rules for the Gate 1 steps

- **Claude drafts, the team decides.** Non-goals, success metrics and their thresholds are the team's choice (`.agents/rules/hoc-cung-ai.md`): every Gate 1 prompt lists candidates with their source and asks you one at a time.
- **Every line cites its source** — a `de-bai.md` section or a `docs/systems/` file. A line with no source is marked `(assumed)` or moved to §9.
- **Through a pull request, never pushed straight.** One branch per exercise (`feature/g1-ex11-brief-prd`, …) → PR into `develop` → one other member reviews → merge. G2 needs **≥ 10 merged PRs**, and they cannot be made up the night before — today's four PRs are the start (gate doc, "Pull Request — bắt đầu từ tuần 1").
- **When the team changes direction, change the PRD in the same PR as the code.** 9/12 Cohort 1 teams left a stale PRD unflagged and their AI agent generated code for the wrong stack.

---

## Exercise 1.1 · 5-block map and stack

**Slides:** `#ex1-brief`, `#ex1-claude` (9 – 10) · **Theory:** slides 3 – 8 · **Time:** 40 – 60 min

### Task

Read [`docs/de-bai.md`](../../de-bai.md) and design MT-01 as the five blocks of slide 3 — overview only, no endpoints, tables or code:

- the **general function** of each block (Front-End, Back-End, AI Agent, Database, DevOps);
- what **flows** between blocks, and where the **two roles** (student, lecturer) enter;
- a **technology** for each block, with a short **reason taken from `de-bai.md`** (an application requirement or a scope limit).

### Input & tools

| | |
|---|---|
| **Knowledge** | 5-block architecture (slides 3 – 8) · client–server · roles and permissions |
| **Tools** | Claude Code — plan mode, CLAUDE.md, skills, hooks · Mermaid for the diagram |
| **Files** | `docs/de-bai.md` — *Ba năng lực*, *Hai vai và ranh giới quyền*, *Yêu cầu đầu ra*, *Phạm vi cố tình loại khỏi đề* · `docs/architecture_diagram.md` (template picture) |

### Expected output — `docs/systems/ARCHITECTURE_5BLOCK.md`

Two parts: a **block diagram** and a **table** — block · general function · potential technology · reason from `de-bai.md`. The stack this course uses is shown below as the *potential* answer; the team may choose differently, as long as each reason points to `de-bai.md`.

| Block | General function | Potential technology | Reason (from `de-bai.md`) |
|---|---|---|---|
| Front-End | pages per role: assignment, PLO result, test-bank review | **React** | 2-role login (*Hai vai…*); web app usable at 360 px (*Yêu cầu đầu ra*); scalable and production-ready (slide 13) |
| Back-End | checks the role, applies the rules, calls the agent | **FastAPI** | friendly language — Python, like the agent; `async` / `await` serves many requests at once; the server must refuse "approve" from the student → 403 (*Hai vai…*, *Acceptance demo*) |
| AI Agent | drafts the test bank with PLO weights; suggests the part to read for a missing PLO | **LangGraph** | several steps — read, draft, find, cite — and a pause until the lecturer approves (*A · Ngân hàng câu hỏi gắn PLO*, *C · Cá nhân hoá*) |
| Database | users, courses, questions + PLO weights, submissions, PLO results; optional cache + job queue (Redis / SQS) — only if needed | **PostgreSQL** | free; linked records and a `PENDING` status; no paid vector DB (*Phạm vi*) |
| DevOps | build, test, deploy, monitor | **AWS** | professional and reliable cloud for "Web app deploy công khai" (*Yêu cầu đầu ra*) |

> **Open decision.** `de-bai.md`, *Phạm vi cố tình loại khỏi đề*, says "Streamlit trước, đẹp sau" for the basic version. React now or later is the **team's** decision — write it under *Open decisions* (and, if React, in `ADR-001-frontend.md` in Exercise 1.2).

*Shape of the file (fill in your own words):*

````markdown
# MT-01 — 5-block architecture (overview)
Based on: docs/de-bai.md · slides 3–8 of buoi-03.html

## Block diagram
```mermaid
flowchart LR
  SV([Student]) & GV([Lecturer]) --> FE[Front-End · React]
  FE <-->|HTTP + JSON| BE[Back-End · FastAPI]
  BE <-->|task / result| AG[AI Agent · LangGraph]
  AG <-->|prompt / tokens| LLM[(LLM provider)]
  BE <--> DB[(Database · PostgreSQL)]
  AG -->|approved material| DB
  OPS[DevOps · AWS] -.-> FE & BE & AG & DB
```

## Blocks
| Block | General function | Technology | Reason (de-bai.md section) |
|---|---|---|---|
| Front-End | … | … | … |
| Back-End | … | … | … |
| AI Agent | … | … | … |
| Database | … | … | … |
| DevOps | … | … | … |

## Open decisions (team to decide)
- Streamlit first or React now? (de-bai.md "Phạm vi cố tình loại khỏi đề")
- …
````

### Main steps

The repo, the team and `git clone` were set up in buổi 01 — run `git pull` and start from step 1.

| # | Step | AI-aided — Claude Code | Manual way |
|---|---|---|---|
| 1 | **Start + project memory** (once per repo) | `claude` · `/model` · `/init` drafts or updates CLAUDE.md → record the project's main information (prompt a, below) · set up the important skills and hooks — recommended skills: **`tech-matching`**, **`learn-by-keywords`** (create them with the prompts in section B) | write CLAUDE.md yourself |
| 2 | **Read the brief** | prompt b | read `de-bai.md` with a pen: underline every role, every must / must not, every status (`PENDING`), every number (403, 360 px, 45 cases) |
| 3 | **Draw the diagram** — plan mode `Shift+Tab` | prompt c | draw the five boxes on paper, one sentence inside each, label every arrow |
| 4 | **Propose technologies** — the **`tech-matching`** skill | prompt d — the skill finds the top 3 technologies per block, then interviews you; **you** choose | list 2 options per block, tick the one each `de-bai.md` line supports |
| 5 | **Check against `de-bai.md`** | prompt e — a plain prompt, no skill: rule · section · where in the file · OK / MISSING / CONFLICT | tick each rule of `de-bai.md` against the file |
| 6 | **Keep context small** | `/compact` in a long chat · `/clear` between tasks · `/context` to see what fills it | — |
| 7 | **Gate 1 — create the brief and the PRD** | prompt f — creates `docs/brief.md` + `docs/prd.md` from the templates and fills only the foundation sections; asks you to pick the non-goals | copy the two templates from the gate doc, fill the same sections by hand from your underlined `de-bai.md` |

`/init` **writes or updates CLAUDE.md** by scanning the repo — it does *not* explain the repo to you. This repo already has a CLAUDE.md with the course rules: `/init` will propose changes; keep the rules, review, then share it with the team. To *understand* the repo, ask Claude: `I am new to this repository. Without editing anything, list the top-level folders with one line each, and quote the files that describe the course and the brief.`

**Prompt a — CLAUDE.md, the project's main information** (more in section A below)

```text
Analyze docs/de-bai.md and record the main information for the project — main tasks, input,
output — in an "MT-01" section of CLAUDE.md. Cite the de-bai.md section for each line.
Keep every existing line unchanged. Show me the diff before saving.
```

Then set up the skills and hooks the team will reuse — sections A, B and C below.

### CLAUDE.md, skills and hooks — create, use, when

Slide 10 puts these three side by side, from softest to hardest. **Every next exercise uses all three**, so learn them now. Set them up in this order: **A · CLAUDE.md** (the facts) → **B · skills** (the procedures) → **C · hooks** (the rules that must never break). Recommended starter skills: **`tech-matching`**, **`learn-by-keywords`**; recommended starter hooks: protect `data/`, protect secrets, format + lint after each edit.

| | **CLAUDE.md** — advice | **Skill** — know-how | **Hook** — enforcement |
|---|---|---|---|
| **What** | project memory: conventions, commands, rules | a step-by-step procedure for one kind of task | a shell command Claude Code runs on an event; Claude cannot skip it |
| **Where** | `./CLAUDE.md`; a folder can have its own (`src/agent/CLAUDE.md`) | `.claude/skills/<name>/SKILL.md` | `.claude/settings.json` → `"hooks"` |
| **Create** | `/init` drafts it from the repo → edit with `/memory` or ask Claude → review → commit | write the file by hand, or ask “create a skill that…”. There is **no** `/skill` command | `/hooks`, or edit the JSON. **Add, never replace** — this repo already has 3 logging hooks |
| **Use** | automatic — loaded when a session starts (folder files when Claude works there) | Claude loads it when your request matches its `description`; or type `/<name>` | automatic on `PreToolUse`, `PostToolUse`, `Stop`, …; for `PreToolUse`, exit code 2 blocks the action |
| **When** | facts and preferences true for the whole project | a task you repeat with the same steps (review a design, add an endpoint) | a rule that must never break (protect `data/`, format after every edit) |
| **MT-01 example** | “Role checks live on the server” · “Never edit files in `data/`” | `tech-matching` — top-k technologies for a block, from the brief · `learn-by-keywords` — a primer for a list of terms | `protect_data.py` — block edits to `data/` |
| **Next exercises** | a Front-end section (Ex 1.2) · a Back-end section (Ex 1.3) · `src/agent/CLAUDE.md` (Ex 1.4) | `ui-component` (Ex 1.2) · `add-endpoint` (Ex 1.3) · `add-node` (Ex 1.4) | format + type-check after each edit (Ex 1.2 – 1.3) · block edits to `data/` and reading `.env` |

Rule of thumb: **preference → CLAUDE.md · repeated procedure → skill · must never break → hook.** The Git pre-push hook that logs AI use is a different mechanism — leave it alone.

#### A · CLAUDE.md — what to write by hand

`/init` scans the repo and drafts the **what** (stack, commands, folders). It cannot know the **why**, the team's agreements, or what must never happen. Those you write yourself. The test for every line: *"if this line were deleted, would Claude probably make a mistake?"* If not, delete it.

| # | Put in CLAUDE.md | Why Claude cannot infer it | MT-01 example |
|---|---|---|---|
| 1 | **Project in 3 – 5 lines**: what it is, who uses it, what is *out* of scope | code shows what exists, not what was ruled out | “Course-support app for 3 roles. No multi-agent, no fine-tuning, no paid vector DB.” (*Phạm vi cố tình loại khỏi đề*) |
| 2 | **Stack and versions** | several valid choices; versions move | Python 3.x · FastAPI · React + Vite · PostgreSQL · `langgraph==X.Y.Z` |
| 3 | **Exact commands**: run, test, lint, build, run one test | a wrong guess wastes a turn | `uvicorn src.main:app --reload` · `pytest -q` · `ruff check .` · `npm run build` |
| 4 | **Folder layout** — where each kind of file goes | Claude would invent its own | `src/api` routers · `src/server/services` rules · `docs/systems` design docs · `data/` read-only |
| 5 | **Team conventions and decisions, with the reason** | agreements live in heads, not code | “Error format `{detail, code}`” · “All HTTP calls go through `src/lib/api.ts`” |
| 6 | **Hard rules — never / always** (security, data, secrets) | Claude optimises for “works”, not “allowed” | “Never edit `data/`” · “Never print or commit `.env` values” · “Role checks live on the server” |
| 7 | **Workflow rules** | how *you* want to work | “Plan first (`Shift+Tab`) when a change touches > 3 files” · “Run the tests before saying done” · “Ask before adding a library” · “Cite the `de-bai.md` section” |
| 8 | **Domain words and invariants** | not in any single file | roles student / lecturer · status `PENDING` until the lecturer approves |
| 9 | **Pointers to documents**, not copies | copies go stale and fill the context | “Brief: `docs/de-bai.md` · Design: `docs/systems/`” (`@path` imports a file into every session — only for short files) |
| 10 | **Gotchas** | learned the hard way | “Shell is Git Bash on Windows” · “port 8000 already used → `--port 8001`” |

**Do not put in:** secrets or API keys · whole documents (link them) · what a linter or formatter already enforces · things that change daily (use `tasks.json` or issues) · vague advice (“write clean code”). Keep it short — a long CLAUDE.md is read less carefully.

> **Note — how CLAUDE.md is loaded (why it must be short)**
> - **Loaded in full** when you start `claude`: `./CLAUDE.md`, parent-folder `CLAUDE.md`, `~/.claude/CLAUDE.md`, and any file pulled in with `@path`. A sub-folder `CLAUDE.md` loads only when Claude works in that folder.
> - **Links are not followed**: `[text](.agents/rules/x.md)` is just a pointer, so Claude must open the file itself. Use `@.agents/rules/x.md` if a short file must be loaded every session.
> - **Read once from disk, sent on every prompt.** The model has no memory between turns: each request sends the whole conversation again, CLAUDE.md included. Every line costs context on every turn, so keep it concise.
> - **Edits mid-session**: the session keeps the copy it read at startup. Restart `claude` to be sure an edit takes effect. After `/compact`, CLAUDE.md is loaded again.
> - **Check**: `/memory` lists the loaded files · `/context` shows how many tokens “Memory files” use.

*Skeleton to fill in (add under the course rules already in this repo's CLAUDE.md):*

````markdown
## MT-01
<3–5 lines: what it is, who uses it, what is out of scope — cite de-bai.md>

### Stack
Back-end: … · Front-end: … · Agent: … · Database: …

### Commands
- run: `…`   - test: `…`   - lint/format: `…`   - build: `…`

### Layout
- `src/api/` … · `src/server/services/` … · `docs/systems/` … · `data/` read-only

### Rules
- Never edit `data/`. Never print or commit `.env` values.
- Role checks live on the server, not in the UI.
- Plan first when a change touches more than 3 files. Ask before adding a library.
- Every requirement cites its `de-bai.md` section.

### Read first
- `docs/de-bai.md` · `docs/systems/ARCHITECTURE_5BLOCK.md`
````

**Prompt A1 — add the MT-01 rules**

```text
Open CLAUDE.md. Propose (do not save yet) a short "MT-01 rules" section with 3–5 lines taken
from docs/de-bai.md — e.g. read de-bai.md before any design, role checks live on the server,
never edit data/. Cite the de-bai.md section for each line. Keep every existing line unchanged.
```

Review the diff, then **add by hand** what only the team knows (rows 5, 7 and 10 above), and commit. Teammates get it with `git pull`.

#### B · Skills — a general prompt, then the two starter skills

**What a skill is:** a folder `.claude/skills/<name>/` containing `SKILL.md` (plus, if you want, templates or scripts next to it). The YAML header has a `name` and a `description`; the **description is what Claude matches** to decide when to load the skill, so write it as “Use when …” with the words a user would really say. The body is the procedure. There is no `/skill` command to create one — you create the file (by hand, or ask Claude to). Once it exists you can call it explicitly as `/<name>`; to check, type `/` and look for the name in the list.

*General shape of a `SKILL.md`:*

````markdown
---
name: <kebab-case-name>
description: Use when <situation and trigger words>. <What it produces, in one sentence>.
---
# <Title>
Goal: <one sentence — the output>
1. <step — a verb first: read / list / ask / write / check>
2. …                                   (3–7 steps)
Output: <file path or table shape>
Rules: <never … · always ask before … · cite the source · mark "(assumed)">
Done when: <a check the user can run or read>
````

*General format of the prompt that creates a skill — fill the `<…>` and delete nothing else:*

```text
Create a project skill at .claude/skills/<name>/SKILL.md.
Purpose: <the one task it does again and again>.
Trigger: the description starts with "Use when" and names <situations / words a user would say>.
Inputs: <what I give it — a file, a topic, an argument>.
Steps: 1) <…> 2) <…> 3) <…>   (3–7 steps, one verb each)
Output: <file path, or the shape of the table>.
Rules: <never … / always ask before … / cite the source / mark "(assumed)">.
Done when: <a check I can run or read>.
Keep SKILL.md under 60 lines; long templates go in a separate file in the same folder.
Do not touch other skills. Show me the file before saving.
```

**Starter skill 1 — `tech-matching`.** Based on the documents, requirements, input, output and resources you give it, it finds the suitable technologies / frameworks / tools and returns the **top k** (default 3), with a benefit, a cost and a source for each. Claude proposes, **you** choose.

```text
Create a project skill at .claude/skills/tech-matching/SKILL.md.
Purpose: given documents, requirements, expected input and output, and available resources (team skills,
budget, time), find the suitable technologies / frameworks / tools and return the top k for each need.
Trigger: the description starts with "Use when" and names: choose a technology, tech stack, framework,
library, tool, "which should we use", "compare options", "top k".
Inputs: the files or text I name (documents / requirements / input / output / resources), and k (default 3).
Steps: 1) read the inputs and list the needs — what must go in, what must come out, the constraints
(scope limits, budget, team skills, deadline) — one line each, with the source line;
2) for each need, list candidate technologies;
3) score each candidate against the constraints: fit · cost / effort · maturity · risk;
4) keep the top k per need — each with one-line benefit, one-line cost, the source line it relies on,
and one official link (if you cannot fetch it, say so — do not fill in from memory);
5) show the result as a table, then ask me ONE question at a time (AskUserQuestion) to pick — never choose for me.
Output: a table — need · rank · technology · benefit · cost · source · link — and a "Decisions" list
with my choices, saved only into the file I name.
Rules: no source → mark "(suggestion)"; never choose for me; edit no file except the target; flag anything
the brief rules out (e.g. a paid service).
Done when: every need has k candidates with a source and a link, and every choice is recorded or left under "Open decisions".
Keep SKILL.md under 50 lines. Show me the file before saving.
```

Result to expect (about this):

```markdown
---
name: tech-matching
description: Use when choosing a technology, framework, library or tool from documents, requirements, input/output and resources — returns the top k per need with benefit, cost, source and link. Words: "which should we use", "tech stack", "compare options", "top k".
---
# Tech matching
Goal: top-k technologies per need, chosen by the user.
1. Read the named inputs; list needs (input, output, constraints, resources), each with its source line.
2. List candidates per need; score: fit · cost/effort · maturity · risk.
3. Keep top k (default 3): one-line benefit, one-line cost, source line, official link.
4. Show a table; ask ONE question at a time with AskUserQuestion. Never choose for the user.
Output: table (need · rank · technology · benefit · cost · source · link) + "Decisions".
Rules: no source → "(suggestion)". No link fetched → say so. Edit only the target file.
Done when: every need has k candidates and every choice is recorded or listed under "Open decisions".
```

Use it (step 4): `/tech-matching` with the prompt d below. Reuse it in Exercises 1.2 – 1.4 — a UI library, a database driver, an LLM SDK — by changing only the input.

**Starter skill 2 — `learn-by-keywords`.** You give it a list of keywords; it gives back the overall introduction, background, main theories, applications and examples — a primer to study from. It replaces the "Keywords — self-study" lists with a reading you can ask for at any time.

```text
Create a project skill at .claude/skills/learn-by-keywords/SKILL.md.
Purpose: given a list of keywords, explain each one as a short primer so a beginner can start studying.
Trigger: the description starts with "Use when" and names: explain these keywords / terms, "teach me",
"what is", "background of", "primer", "I do not know X".
Inputs: a list of keywords (1 – 10) and, optionally, the project context (default: docs/de-bai.md).
Steps: for each keyword, in this order:
1) Introduction — what it is, in 3 lines, for someone who has never coded;
2) Background — why it exists, which problem it solved, the date or version it appeared;
3) Main theories / core ideas — 3 – 5 bullets, each one line;
4) Applications — where it is used, with one example from MT-01 (cite the de-bai.md section);
5) Example — the smallest runnable or readable example (3 – 10 lines);
6) Next — one official documentation link and 1 – 2 related keywords.
Then end with a suggested study order for the whole list.
Output: a Markdown answer in chat; save to docs/notes/learn-<topic>.md only when I ask.
Rules: say "I am not sure" instead of guessing; every official link must be one you fetched, else write
"link not checked"; no invented versions or dates; keep each keyword under 25 lines.
Done when: every keyword has the six parts and a study order is given.
Keep SKILL.md under 50 lines. Show me the file before saving.
```

Result to expect (about this):

```markdown
---
name: learn-by-keywords
description: Use when the user gives keywords or terms to learn — returns introduction, background, main theories, applications with an MT-01 example, a small example and an official link per keyword. Words: "explain these keywords", "teach me", "primer".
---
# Learn by keywords
Goal: a beginner-level primer for each keyword, in a fixed shape.
For each keyword:
1. Introduction (3 lines)  2. Background (why it exists, when)  3. Main theories (3–5 bullets)
4. Applications + one MT-01 example (cite de-bai.md)  5. Smallest example (3–10 lines)
6. Next: one official link + 1–2 related keywords
End: a study order for the whole list.
Rules: say "not sure" instead of guessing; unfetched link → "link not checked". Chat output; save only on request.
Done when: every keyword has the six parts and a study order is given.
```

Use it: `/learn-by-keywords LangGraph StateGraph, checkpointer, interrupt, human-in-the-loop` — or paste the *Keywords — self-study* list of any exercise. **Open one link and check it** (the Manual rule below).

Other skills the next exercises add the same way: `ui-component` (Ex 1.2) · `add-endpoint` (Ex 1.3) · `add-node` (Ex 1.4).

#### C · Hooks — they run on events, not on your prompts

**Do hooks run for every prompt without me calling them? Yes — with one precision.** You never call a hook, and a prompt cannot switch it off: once it is in `.claude/settings.json`, Claude Code runs it **every time its event happens** in a session of this project (start a new session after editing the file, and check with `/hooks`). But a hook is tied to an **event**, not to “every prompt”:

| Event | Fires | Exit code 2 does | Typical use |
|---|---|---|---|
| `SessionStart` | a session starts or resumes | — (its output is added as context) | print branch, open tasks, reminders |
| `UserPromptSubmit` | **every** prompt you send | blocks the prompt | log usage (this repo), reject a prompt that pastes a secret |
| `PreToolUse` | **before** each tool call that matches the `matcher` (`Edit\|Write`, `Bash`, `Read`, …) | **blocks** the call; stderr goes to Claude | protect files, block secrets and dangerous commands |
| `PostToolUse` | **after** each matching tool call succeeds | cannot undo; stderr goes to Claude, which fixes it | format, lint, type-check, run the quick test |
| `Stop` | Claude finishes its answer | makes Claude **keep working** | run the tests before “done” |

So `protect_data.py` (matcher `Edit|Write`) does **not** run on a prompt that only asks a question — it runs on every file edit, whatever the prompt said. Three limits to remember: hooks guard **Claude's tool calls**, not what you type in your own terminal or editor; a hook runs with **your** permissions, so read it first; project hooks live in `.claude/settings.json` (shared through git) — personal ones go in `.claude/settings.local.json` or `~/.claude/settings.json`.

*General format of the prompt that creates a hook:*

```text
Add a <Event> hook to .claude/settings.json.
Event and matcher: <PreToolUse | PostToolUse | Stop | UserPromptSubmit | SessionStart> · matcher "<Edit|Write | Bash | Read>".
Rule: <what must always (or never) happen — one sentence>.
Action: <block with exit 2 and a clear message | run a command and send its errors back to Claude | add context>.
Script: .claude/hooks/<name>.py — reads the JSON event from stdin; exit 0 = allow, exit 2 = block,
message on stderr; run it with "bash scripts/_pyrun.sh", like the existing hooks.
Keep every existing hook in settings.json unchanged. Show me the diff before saving.
Then give me two commands to test it by hand: one that must be blocked (exit=2), one that must pass (exit=0).
```

**Example 1 — block edits to `data/`** (`PreToolUse`). `data/` holds the course's training data (syllabus with deliberate errors, PLO, rubric). Nobody — including Claude — should edit it during these exercises. CLAUDE.md can *ask*; a hook *enforces*.

`.claude/hooks/protect_data.py`:

```python
"""PreToolUse hook: refuse Edit/Write on anything under data/."""
import json
import os
import sys

event = json.load(sys.stdin)
path = (event.get("tool_input") or {}).get("file_path", "")
rel = os.path.relpath(path, event.get("cwd") or os.getcwd()).replace("\\", "/")

if rel == "data" or rel.startswith("data/"):
    print("Blocked: data/ is course data — see docs/de-bai.md, 'Dữ liệu và giới hạn'.", file=sys.stderr)
    sys.exit(2)  # exit code 2 = block the tool call and show stderr to Claude
sys.exit(0)
```

Add **one new key** to the existing `hooks` object in `.claude/settings.json` (keep the three logging hooks):

```json
"PreToolUse": [
  {
    "matcher": "Edit|Write",
    "hooks": [
      {
        "type": "command",
        "command": "bash scripts/_pyrun.sh .claude/hooks/protect_data.py",
        "shell": "bash"
      }
    ]
  }
]
```

**Prompt (AI-aided):** `Add a PreToolUse hook that blocks Edit and Write on files under data/. Keep every existing hook in .claude/settings.json unchanged. Show me the diff of settings.json before saving.`

**More fundamental hooks for a software project**

| # | Hook | Event · matcher | Action | Needed from |
|---|---|---|---|---|
| 1 | **Protect files** — `data/`, lock files, applied migrations | `PreToolUse` · `Edit\|Write` | exit 2 | Ex 1.1 |
| 2 | **Protect secrets** — never read, write or `cat` `.env` | `PreToolUse` · `Read\|Edit\|Write\|Bash` | exit 2 | Ex 1.1 |
| 3 | **Block dangerous commands** — `rm -rf`, `git push --force`, `git reset --hard`, `DROP TABLE` | `PreToolUse` · `Bash` | exit 2 | Ex 1.3 |
| 4 | **Format after edit** — `ruff format`, `prettier` | `PostToolUse` · `Edit\|Write` | run the formatter | Ex 1.2 – 1.3 |
| 5 | **Lint / type-check after edit** — `ruff check`, `npx tsc --noEmit` | `PostToolUse` · `Edit\|Write` | exit 2 with the errors → Claude fixes them | Ex 1.2 – 1.3 |
| 6 | **Tests before “done”** — `pytest -q` | `Stop` | exit 2 with the failures → Claude keeps working | buổi 4 |
| 7 | **Scan for secrets before a commit** — `gitleaks` or a `grep` for keys | `PreToolUse` · `Bash` (command contains `git commit`) | exit 2 | buổi 4 |
| 8 | **Log AI usage** — already in this repo (`log_hook.py`) | `UserPromptSubmit` · `PostToolUse` · `Stop` | log only — **do not touch** | already there |
| 9 | **Start-of-session context** — current branch, open tasks | `SessionStart` | print text, exit 0 | optional |

The `.claude/hooks/` scripts for 2, 5 and 6 (3 and 7 follow the same shape as 2):

```python
# .claude/hooks/block_secrets.py — PreToolUse, matcher "Read|Edit|Write|Bash"
import json, re, sys
event = json.load(sys.stdin)
tool, inp = event.get("tool_name", ""), event.get("tool_input") or {}
text = inp.get("command", "") if tool == "Bash" else inp.get("file_path", "")
if re.search(r"(^|[\\/\s])\.env(\.|\s|$)", text) and ".env.example" not in text:
    print("Blocked: .env holds secrets. Ask the user to edit it by hand.", file=sys.stderr)
    sys.exit(2)
sys.exit(0)
```

```python
# .claude/hooks/lint_after_edit.py — PostToolUse, matcher "Edit|Write"
import json, subprocess, sys
event = json.load(sys.stdin)
path = (event.get("tool_input") or {}).get("file_path", "")
if not path.endswith(".py"):
    sys.exit(0)
subprocess.run(["ruff", "format", path], check=False)            # fix the style silently
r = subprocess.run(["ruff", "check", path], capture_output=True, text=True)
if r.returncode != 0:                                            # real problems → tell Claude
    print(r.stdout + r.stderr, file=sys.stderr)
    sys.exit(2)                                                  # the edit already happened; Claude sees the errors and fixes them
sys.exit(0)
```

```python
# .claude/hooks/tests_before_done.py — Stop (use from buổi 4, when tests exist)
import json, subprocess, sys
event = json.load(sys.stdin)
if event.get("stop_hook_active"):        # Claude already continued once because of this hook → do not loop
    sys.exit(0)
r = subprocess.run([sys.executable, "-m", "pytest", "-q", "-x"], capture_output=True, text=True)
if r.returncode not in (0, 5):           # 5 = no tests collected
    print(r.stdout[-1500:], file=sys.stderr)
    sys.exit(2)                          # Claude must keep working until the tests pass
sys.exit(0)
```

How they sit in `.claude/settings.json` — **add** entries to the arrays that already exist (`PostToolUse` and `Stop` already carry the logging hook), never replace them:

```json
"PreToolUse": [
  { "matcher": "Edit|Write",
    "hooks": [{ "type": "command", "command": "bash scripts/_pyrun.sh .claude/hooks/protect_data.py", "shell": "bash" }] },
  { "matcher": "Read|Edit|Write|Bash",
    "hooks": [{ "type": "command", "command": "bash scripts/_pyrun.sh .claude/hooks/block_secrets.py", "shell": "bash" }] }
],
"PostToolUse": [
  { "matcher": "Edit|Write",
    "hooks": [{ "type": "command", "command": "bash scripts/_pyrun.sh .claude/hooks/lint_after_edit.py", "shell": "bash" }] }
]
```

**Prompt (AI-aided)** — the general format, filled in:

```text
Add a PostToolUse hook to .claude/settings.json.
Event and matcher: PostToolUse · matcher "Edit|Write".
Rule: every edited .py file is formatted and linted.
Action: run "ruff format" on the file, then "ruff check"; if it fails, exit 2 with the errors on stderr.
Script: .claude/hooks/lint_after_edit.py — reads the JSON event from stdin; ignores non-.py files;
run it with "bash scripts/_pyrun.sh", like the existing hooks.
Keep every existing hook in settings.json unchanged. Show me the diff before saving.
Then give me two commands to test it by hand: one that must exit 2 (a .py file with a lint error), one that must exit 0 (a .md file).
```

Test a hook **by hand** before you trust it: feed it a fake event, as in *Done when* below.

### Main steps (continued) — prompts b, c, d, e

**Prompt b — read the brief**

```text
Read @docs/de-bai.md. List the 2 roles, what each may and may not do, and the three capabilities A, B, C —
each with the section it comes from. Do not edit anything.
```

**Prompt c — draw the diagram (plan mode)**

```text
Read @docs/de-bai.md and slides 3–8 of docs/giao-trinh/slide/buoi-03.html (#overview to #sdlc).
Plan docs/systems/ARCHITECTURE_5BLOCK.md at OVERVIEW level only:
a Mermaid flowchart with the five blocks (Front-End, Back-End, AI Agent, Database, DevOps),
the two roles and the external LLM provider; a one-line general function per block;
each arrow labelled with what flows. No endpoints, no table schemas, no code.
```

**Prompt d — propose technologies with the `tech-matching` skill**

The `tech-matching` skill (`.claude/skills/tech-matching/SKILL.md`, created in section B) finds the top 3 candidates per block and then asks **you** one question at a time instead of deciding.

```text
/tech-matching Input: docs/de-bai.md — "Ba năng lực", "Yêu cầu đầu ra", "Phạm vi cố tình loại khỏi đề".
Needs: one technology for each of the five blocks (Front-End, Back-End, AI Agent, Database, DevOps).
Resources: a student team, 15 sessions, free or low-cost tools only. k = 3.
For each block, return the top 3 with benefit, cost, the de-bai.md section it relies on, and an official link.
Then ask me one question at a time. Do not choose for me. When all five are answered,
add the "Blocks" table (block · general function · technology · reason) to ARCHITECTURE_5BLOCK.md.
```

**Prompt e — check against `de-bai.md`** (a plain prompt, no skill)

```text
Read docs/de-bai.md and docs/systems/ARCHITECTURE_5BLOCK.md. For every rule in "Hai vai và ranh giới quyền",
"Yêu cầu đầu ra", "Phạm vi cố tình loại khỏi đề" and "Dữ liệu và giới hạn", output a table:
rule | de-bai.md section | where in the file | OK / MISSING / CONFLICT.
Do not fix anything. For each CONFLICT show both sides and ask me which one to change.
```

### Step 7 · Gate 1 — create the brief and the PRD, fill the foundation

| Document | Sections this exercise writes | From |
|---|---|---|
| `docs/brief.md` | **Bài toán** · **Người dùng mục tiêu** (both roles) · **Giải pháp** (the one sentence only) · **Không làm (Non-goals)** | `de-bai.md` "Vấn đề", "Hai vai và ranh giới quyền", "Ba năng lực", "Phạm vi cố tình loại khỏi đề" |
| `docs/prd.md` | **§1** Bối cảnh & Mục tiêu · **§2** User personas (role · description · main goal; permissions come in Ex 1.3) · **§8** Tech stack · **§9** Known Ambiguities | the same sections + the "Blocks" table and "Open decisions" of `ARCHITECTURE_5BLOCK.md` + `de-bai.md` "Cần chốt" |

Why these: they are what you just read and decided — the problem, the two roles, the scope, the five blocks. Everything else waits for the exercise that produces it (map in §0.5).

**Prompt f — Gate 1 foundation**

```text
Read docs/giao-trinh/docs_sp/gate-1-chot-de-tai.md (sections "1 · 1-page brief" and "2 · PRD"),
docs/de-bai.md and docs/systems/ARCHITECTURE_5BLOCK.md.
Create docs/brief.md and docs/prd.md with exactly the headings of the two templates.
Fill ONLY these sections, every line citing its de-bai.md section:
- brief "Bài toán": who has which problem, in which situation, how they cope today — 2–3 sentences about people, not technology;
- brief "Người dùng mục tiêu": the 2 roles of "Hai vai và ranh giới quyền" — what each needs;
- brief "Giải pháp": ONE sentence only;
- brief "Không làm (Non-goals)": list candidates from "Phạm vi cố tình loại khỏi đề" — do not choose;
- prd §1, §2 (role · description · main goal), §8 (from the Blocks table), §9 (the 6 items of "Cần chốt"
  + the "Open decisions" of ARCHITECTURE_5BLOCK.md, each with "decide by: <when>").
Put "TODO (Ex 1.2)", "TODO (Ex 1.3)" or "TODO (Ex 1.4)" in every other section, following the map in §0.5 of
docs/giao-trinh/slide/buoi-03_ex.md. Then ask me ONE question at a time to pick 3–5 non-goals.
```

*Manual — the team decides:* the 3–5 non-goals, and how each role's need is "measured" (brief template: "cần gì, đo bằng gì"). Read the brief aloud: if a sentence names a framework, it belongs in the PRD, not the brief.

Open a PR `docs(g1): tạo brief và PRD — phần nền (Ex 1.1)` from `feature/g1-ex11-brief-prd` into `develop`; another member reviews it.

### Keep context small

| Command | Does | Does **not** |
|---|---|---|
| `/context` | shows how full the context window is | — |
| `/compact` | summarises **this conversation** to free space | summarise the project; edit CLAUDE.md |
| `/clear` | starts a fresh conversation | delete files or memory |
| `/memory` | opens CLAUDE.md files for editing | — |

### Manual — do these yourself, no AI

- Put API keys in `.env` yourself — **never paste a key** into the chat.
- Read and edit CLAUDE.md after `/init` — Claude follows it every session. The team's decisions, "never" rules and gotchas (section A) are written **by hand**.
- Choose the technologies **as a team** — Claude compares, you decide.
- Read a hook command before enabling it — it runs with **your** permissions. Test it with a fake event before trusting it.
- Read every skill Claude writes before saving it — a skill is instructions Claude will follow later.
- **Choose the non-goals** as a team — Claude only lists candidates (Gate 1, step 7).

### Keywords — self-study

5-tier / layered architecture · C4 model · Mermaid flowchart · tech-stack trade-offs · Architecture Decision Record (ADR) · Claude Code memory (CLAUDE.md) · Agent Skills (SKILL.md) · Claude Code hooks (PreToolUse, PostToolUse, Stop, exit code 2, matcher) · plan mode · one-page product brief · PRD (product requirements document) · non-goals

### Done when — run it yourself

```bash
# the 5-block file
ls docs/systems/ARCHITECTURE_5BLOCK.md
grep -c '```mermaid' docs/systems/ARCHITECTURE_5BLOCK.md        # ≥ 1
grep -cE '^\| *(Front-End|Back-End|AI Agent|Database|DevOps) *\|' docs/systems/ARCHITECTURE_5BLOCK.md   # 5 — one row per block
grep -ci 'de-bai' docs/systems/ARCHITECTURE_5BLOCK.md           # ≥ 5 — every reason cites de-bai.md
# CLAUDE.md, skill, hook
grep -c 'MT-01 rules' CLAUDE.md                                 # ≥ 1
python -c "import json; json.load(open('.claude/settings.json'))"   # no error = valid JSON
grep -c 'log_hook' .claude/settings.json                        # 3 — logging hooks still there
echo '{"tool_input":{"file_path":"data/plo.md"},"cwd":"."}' | python .claude/hooks/protect_data.py; echo "exit=$?"   # exit=2
echo '{"tool_input":{"file_path":"docs/x.md"},"cwd":"."}'   | python .claude/hooks/protect_data.py; echo "exit=$?"   # exit=0
# skills and the secrets hook
ls .claude/skills/{tech-matching,learn-by-keywords}/SKILL.md      # 2 files, no "No such file"
grep -c '^description: Use when' .claude/skills/*/SKILL.md          # 1 per file
echo '{"tool_name":"Read","tool_input":{"file_path":".env"}}'        | python .claude/hooks/block_secrets.py; echo "exit=$?"   # exit=2
echo '{"tool_name":"Read","tool_input":{"file_path":"README.md"}}'   | python .claude/hooks/block_secrets.py; echo "exit=$?"   # exit=0
# Gate 1 — foundation (step 7)
grep -cE '^## ' docs/brief.md                                    # 6 — the six brief sections
grep -cE '^## [1-9]\. ' docs/prd.md                              # 9 — the nine PRD sections
grep -c 'TODO (Ex 1.1)' docs/brief.md docs/prd.md                # 0 in each file — this exercise's part is done
grep -ci 'de-bai' docs/brief.md                                  # ≥ 3 — lines cite their source
```

### Common mistakes (mentor watch-list)

- Putting the role check in the Front-End box. → Ask: "what happens if someone calls the API with curl?"
- A technology with no reason, or a reason not from `de-bai.md` ("it's popular"). → Every reason cites a section.
- Letting Claude pick the stack. → Prompt d says "do not choose — ask me".
- Drawing a vector DB with a paid service. → de-bai.md excludes paid vector DBs.
- Writing endpoints or table columns. → That is Exercise 1.3 / buổi 4. Overview only.
- Replacing `.claude/settings.json` instead of adding to it. → `grep -c log_hook` drops below 3.
- A skill `description` that says what the skill *is* instead of *when to use it*. → Rewrite it as "Use when …" with the words a user would say.
- A CLAUDE.md that is a copy of `de-bai.md`, or full of vague advice. → Keep only lines that prevent a mistake; link the documents.
- A `Stop` hook that runs the tests with no `stop_hook_active` check. → Claude can loop forever on a failing test.
- Expecting a hook to stop *you*. → Hooks only guard Claude's tool calls; your own terminal and editor are not covered.
- A brief that talks about React, FastAPI and LangGraph. → The brief is about people and the problem; the stack goes in PRD §8.
- One role in the brief. → The programme requires **≥ 2 roles**; MT-01 has student and lecturer — both go in "Người dùng mục tiêu".
- Writing every brief and PRD section now "to be done". → Fill only this exercise's sections; the rest stays `TODO (Ex 1.x)` until the exercise that produces it.

---

## Exercise 1.2 · Front-end pages and APIs

**Slides:** `#ex2-brief`, `#ex2-steps` (16 – 17) · **Theory:** slides 12 – 15 · **Today:** steps 1 – 3 · **Buổi 4:** steps 4 – 8

### Task

From [`docs/de-bai.md`](../../de-bai.md) + the 5-block map of Exercise 1.1, propose the main **pages and components** for each user role → write the **UI-UX documents** and the **list of APIs** the pages need from the back-end → draw the **wireframe and UI flow** — Gate 1 deliverable 3 (`docs/ui-flow.md`) — → turn the wireframe into **clickable HTML drafts** of the main pages and walk through them to settle the **UI components and API functions** → fill the user-facing sections of the brief and the PRD.

### Input & tools

| | |
|---|---|
| **Knowledge** | React basics — components, props, state, routing (self-learn with Claude, see the Appendix) · file types, the move from HTML/CSS/JS to React and Next.js, and where each MT-01 front-end file lives: [`buoi-03_vi.html`](buoi-03_vi.html) slides `#fe-files`, `#fe-map`, `#fe-mt01` · the chat and dashboard patterns (slide 12) — MT-01 uses the dashboard-style one |
| **Tools** | Claude Code · a web browser + DevTools (HTML drafts, 360 px) · React + Vite + TypeScript · React Router · optional `frontend-design` plugin / Figma |
| **Files** | `docs/de-bai.md` · `docs/systems/ARCHITECTURE_5BLOCK.md` (Ex 1.1) |

> `docs/de-bai.md`, *Phạm vi cố tình loại khỏi đề*, says "Streamlit trước, đẹp sau" for the basic version. If the team chose React in Exercise 1.1, write it down in `docs/systems/ADR-001-frontend.md` (5 lines: context · options · decision · why · cost).

### Expected output

**① Draft pages, components and the APIs they call** (the figure on slide 16):

| Role | Page | Functions (what the user can do) | Components (draft) | APIs |
|---|---|---|---|---|
| All | **Login** | pick one of the 2 roles · works at 360 px | LoginForm · RolePicker | `POST /auth/login` |
| Lecturer | **Upload course** | upload syllabus + course content · see progress and errors | FileDrop · ProgressBar | `POST /courses` |
| Lecturer | **Test bank** ★ key page | questions with PLO and suggested weights · edit a weight · `PENDING` → **Approve** | QuestionTable · WeightEditor · StatusBadge · ApproveButton | `GET /courses/{id}/questions` · `PATCH /questions/{id}` · `POST /questions/{id}/approve` |
| Lecturer | **Class results** | see the PLO results of own class | ClassTable · PloBar | `GET /courses/{id}/results` |
| Student | **Assignment** | 10 questions per session (approved ones only) · submit | QuestionCard · AnswerOptions · SubmitBar | `GET /sessions/{id}/assignment` · `POST /assignments/{id}/submit` |
| Student | **My PLO result** ★ key page | level per PLO · missing PLOs · trace to question and weight · reading suggestion with its source · start a new assignment | PloBars · TraceList · ReadingCard · SourceChip | `GET /me/results` · `GET /me/recommendations` · `POST /me/assignments/next` |

The two key pages: **Test bank** (review and approve — the lecturer's gate: table, edit, status) and **My PLO result** (watching — one bar per PLO, what is missing, where to read; a dashboard-style view, slide 12). MT-01 has no chat page. The API column is the **input of Exercise 1.3**. Hiding the Approve button from students is UX; the **server** still has to refuse (Ex 1.3).

**② Docs and code structure**

| Kind | Path → main content |
|---|---|
| Docs | `docs/systems/SPEC.md` → roles, pages, components, functions, **API list** (MUST / later) · `UX.md` → flows, states, 360 px, accessibility · `FE_PLAN.md` → route tree, component tree, data per page · `ADR-001-frontend.md` |
| Gate 1 | `docs/ui-flow.md` → **wireframes of ≥ 6 screens** (both roles' main screens, confirmation, processing, error, empty) + **Mermaid UI flow** · `docs/brief.md` "Giải pháp" · `docs/prd.md` §3 §4 §5 §6 |
| Code | `src/app/` → pages + routes · `src/components/` → reusable UI pieces · `src/lib/api.ts` → one typed function per API · `src/styles/tokens.css` → colours, type, spacing |
| Drafts | `docs/mockups/` → clickable HTML drafts of the main pages (③ below) — throwaway, not the product |
| Rules | a "Front-end" section in `CLAUDE.md` |

**③ Visual drafts of the main pages → `docs/mockups/`** (step 2e) — plain HTML + CSS + JS with mock data, opened by double-clicking `index.html`. Each page has a dark **DRAFT** bar naming its role and the `api.ts` functions it would call, and buttons `ok · loading · empty · error` that switch it to each state screen.

| File | Page · role | What you can click | States (`?state=`) | Gate 1 screen it shows |
|---|---|---|---|---|
| `style.css` · `mock.js` | shared look (the properties of `tokens.css`) · invented mock data + the DRAFT bar and top bar | — | — | — |
| `index.html` | list of all pages, grouped by role | links to every page | — | — |
| `login.html` | **Login** · both | pick a role → lands on that role's first page | `ok · loading · error` | wrong password |
| `test-bank.html` | **Test bank** ★ · lecturer | edit a weight · **Approve** one, or tick several → **Approve selected** → confirmation dialog → `APPROVED` | `ok · loading · empty · error` | ① lecturer main · ③ confirm approve · ⑥ no course yet · ⑤ save failed |
| `upload.html` | **Upload course** · lecturer | choose syllabus + content → submit → wait → **Open Test bank** | `ok · loading · done · error` | ④ generating the test bank · ⑤ specific error + Retry |
| `class-results.html` | **Class results** · lecturer (later) | — | `ok · loading · empty` | ⑥ no submissions yet |
| `assignment.html` | **Assignment** · student | choose a session · answer 10 questions (approved only) · submit → confirmation → My PLO result | `ok · loading · empty · error` | ⑥ no approved questions · ③ confirm submit · ⑤ submit failed |
| `my-plo.html` | **My PLO result** ★ · student | bar per PLO · trace to question + weight · reading with its source · new assignment | `ok · loading · empty` | ② student main · ④ loading · ⑥ nothing submitted yet |
| `forbidden.html` | **No permission (403)** · both | back to the role's first page | `student · lecturer` | ⑤ permission error |

*What it looks like* — the drafts produced by running prompts e1 and e2 on this repo's `docs/systems/SPEC.md`, `UX.md` and `src/styles/tokens.css` (open them: [`docs/mockups/index.html`](../../mockups/index.html)). The dark bar on top is the DRAFT bar, not part of the product. ① – ⑥ are the Gate 1 screens of step 2d.

<table>
<tr><td width="50%" valign="top"><img src="img/buoi-03-ex12/02-test-bank.png" width="100%" alt="<b>Test bank</b> ★ · lecturer — ① main: PLO + weights, <code>PENDING</code> / <code>APPROVED</code>, edit, approve one or the selected ones"><br><sub><b>Test bank</b> ★ · lecturer — ① main: PLO + weights, <code>PENDING</code> / <code>APPROVED</code>, edit, approve one or the selected ones</sub></td><td width="50%" valign="top"><img src="img/buoi-03-ex12/03-test-bank-confirm.png" width="100%" alt="<b>Test bank</b> — ③ confirmation before Approve: the questions, their PLOs and weights, what happens next"><br><sub><b>Test bank</b> — ③ confirmation before Approve: the questions, their PLOs and weights, what happens next</sub></td></tr>
<tr><td width="50%" valign="top"><img src="img/buoi-03-ex12/09-my-plo.png" width="100%" alt="<b>My PLO result</b> ★ · student — ② main: bar per PLO, "Đang thiếu" in text + icon, trace, reading with its source"><br><sub><b>My PLO result</b> ★ · student — ② main: bar per PLO, "Đang thiếu" in text + icon, trace, reading with its source</sub></td><td width="50%" valign="top"><img src="img/buoi-03-ex12/07-assignment.png" width="100%" alt="<b>Assignment</b> · student — choose a session, 10 approved questions, counter, submit (asks to confirm)"><br><sub><b>Assignment</b> · student — choose a session, 10 approved questions, counter, submit (asks to confirm)</sub></td></tr>
<tr><td width="50%" valign="top"><img src="img/buoi-03-ex12/05-upload-loading.png" width="100%" alt="<b>Upload course</b> · lecturer — ④ processing: "Đang sinh test bank…", stay on the page"><br><sub><b>Upload course</b> · lecturer — ④ processing: "Đang sinh test bank…", stay on the page</sub></td><td width="50%" valign="top"><img src="img/buoi-03-ex12/06-upload-error.png" width="100%" alt="<b>Upload course</b> — ⑤ a specific error, chosen files kept, Retry"><br><sub><b>Upload course</b> — ⑤ a specific error, chosen files kept, Retry</sub></td></tr>
<tr><td width="50%" valign="top"><img src="img/buoi-03-ex12/08-assignment-empty.png" width="100%" alt="<b>Assignment</b> — ⑥ empty: no approved question yet, no start button (correct behaviour)"><br><sub><b>Assignment</b> — ⑥ empty: no approved question yet, no start button (correct behaviour)</sub></td><td width="50%" valign="top"><img src="img/buoi-03-ex12/04-test-bank-empty.png" width="100%" alt="<b>Test bank</b> — ⑥ empty: no course yet → Upload course"><br><sub><b>Test bank</b> — ⑥ empty: no course yet → Upload course</sub></td></tr>
<tr><td width="50%" valign="top"><img src="img/buoi-03-ex12/12-upload-done.png" width="100%" alt="<b>Upload course</b> — done: questions are <code>PENDING</code> → Open Test bank"><br><sub><b>Upload course</b> — done: questions are <code>PENDING</code> → Open Test bank</sub></td><td width="50%" valign="top"><img src="img/buoi-03-ex12/10-forbidden.png" width="100%" alt="<b>No permission (403)</b> · both roles — ⑤ the page every 403 lands on"><br><sub><b>No permission (403)</b> · both roles — ⑤ the page every 403 lands on</sub></td></tr>
<tr><td width="50%" valign="top"><img src="img/buoi-03-ex12/01-login-error.png" width="100%" alt="<b>Login</b> · both roles — wrong password, user name kept"><br><sub><b>Login</b> · both roles — wrong password, user name kept</sub></td><td width="50%" valign="top"><img src="img/buoi-03-ex12/11-class-results.png" width="100%" alt="<b>Class results</b> · lecturer (later) — PLO levels of own class only"><br><sub><b>Class results</b> · lecturer (later) — PLO levels of own class only</sub></td></tr>
<tr><td colspan="2"><img src="img/buoi-03-ex12/13-mobile-360.png" width="100%" alt="Test bank, Assignment and My PLO result at 360 px"><br><sub><b>360 px</b> — Test bank (table → cards), Assignment, My PLO result: no horizontal scroll (<code>de-bai.md</code> "dùng được trên màn hình 360 px")</sub></td></tr>
</table>

> **For mentors:** these drafts are a worked answer — show them **after** teams have built their own; their pages follow *their* `SPEC.md`. Values that `de-bai.md` "Cần chốt" leaves open (the threshold for a missing PLO, whether weights sum to 100 %, how many questions a new assignment has, how "đã đọc xong" is checked) appear as *chưa chốt* — a draft must not decide them. `docs/ui-flow.md` did not exist yet when the prompts ran, so the state messages come from `UX.md` "States".

### The eight steps at a glance

| Step | What · why | AI-aided — Claude Code (· manual) | Output → main content |
|---|---|---|---|
| **1 Scaffold + rules** · today | **What:** an empty React app + FE rules · **Why:** every later prompt follows the same folders, names and API file · **How:** Vite template → rules in CLAUDE.md | Prompt (below) · *manual:* `npm create vite@latest` → `npm run dev` | `CLAUDE.md` → folders, naming, TS strict · `api.ts` → one typed stub per API |
| **2 Pages, UX, APIs** · today | Roles → pages → components → APIs; flows, states, look; **wireframe + UI flow** (Gate 1); **clickable HTML drafts** → walk through → settle components and APIs | Draft prompt that marks the MUST APIs + interview with AskUserQuestion; one prompt per draft page; review prompt; optional `frontend-design` plugin · *manual:* sketch on paper, click through the drafts as each role | `SPEC.md` → roles, pages, components, API list · `UX.md` · `tokens.css` · **`ui-flow.md`** → 6 screens + Mermaid · **`docs/mockups/*.html`** |
| **3 Plan** · today | Routes, components, data per page | `Shift+Tab` plan mode → approve → placeholder pages · *manual:* draw the trees | `FE_PLAN.md` |
| **4 Guardrails** · buổi 4 | Make rules automatic before the big build | `/hooks`: format + type-check after every edit; permissions | `.claude/settings.json` → `PostToolUse` hooks |
| **5 Design system** · buổi 4 | Base components from the tokens | Skill `ui-component`: how we build one component | `src/components/ui/` · `.claude/skills/ui-component/SKILL.md` |
| **6 Features** · buổi 4 | Fill the pages: Assignment, My PLO result, Test bank… | One page per prompt, with its acceptance check in the prompt | `src/app/` pages working on mock data |
| **7 Browser check** · buổi 4 | See it as users do | Claude in Chrome / Playwright: 360 px, keyboard only, back-end stopped (slide 15) | `docs/systems/FE_CHECK.md` → checklist, screenshots |
| **8 Review + ship** · buổi 4 · **manual** | Harden and deploy | `/code-review` · `/security-review` · `npm run build` · *manual:* deploy settings, domain | review notes · deployed URL |

### Step 1 · Scaffold the app and write the rules

| | |
|---|---|
| **What** | an empty React app that runs, plus a short "Front-end" section in CLAUDE.md |
| **Why** | without written rules, every prompt invents its own folders and its own way of calling the server; with them, every file Claude writes later looks the same |
| **How** | create the app from the Vite template **by hand** and check it runs → ask Claude to write the rules and the `api.ts` stubs |

**Manual**

```bash
npm create vite@latest web -- --template react-ts    # scaffold in a new folder
cd web && npm install && npm install react-router-dom
```

Where the front-end lives (its own `web/` folder, or merged into the repo's `src/`) is a **team decision** — write it in CLAUDE.md. The Python back-end already uses `src/`, so a separate folder is the simpler choice.

**AI-aided** — after you ran the scaffold yourself (you see the real output):

```text
Read docs/systems/ARCHITECTURE_5BLOCK.md and docs/systems/ADR-001-frontend.md.
Add a "Front-end" section to CLAUDE.md with: folder layout (src/app, src/components, src/lib),
naming rules, TypeScript strict, React Router for pages, and the rule "all HTTP calls go through src/lib/api.ts".
Then create src/lib/api.ts with one typed function STUB per API in the "API list" of docs/systems/SPEC.md
(no real URLs yet), with a comment at the top:
"Shared API contract — must match docs/systems/API.md (Exercise 1.3)".
Ask me before adding any library.
```

*Expected:* a CLAUDE.md diff of 15 – 30 lines; `api.ts` with functions such as `login`, `uploadCourse`, `getQuestions`, `updateWeight`, `approveQuestion`, `getAssignment`, `submitAssignment`, `getMyResults`, `getRecommendations`, `nextAssignment`, each returning a typed placeholder.

### Step 2 · Pages, UX and look

**2a — `SPEC.md`: a draft of pages, components and APIs** — the most important prompt of the exercise

*Manual:* sketch each page on paper (boxes and labels are enough), photograph into `docs/systems/img/`, and write `SPEC.md` — one section per page: role, purpose, components, functions, API.

*AI-aided — draft in the shape of the expected output, then interview:*

```text
Read docs/de-bai.md and docs/systems/ARCHITECTURE_5BLOCK.md (and my sketches in docs/systems/img/ if any).
Draft docs/systems/SPEC.md in this shape:
1. A table: role · page · functions · components · API (method + route) — one row per page.
2. Give Test bank and My PLO result the most detail — they are the key pages.
3. An "API list": one row per API with method, route, which page calls it, which role may call it.
   Mark as MUST every API the "Acceptance demo" of de-bai.md needs (login, upload, questions, edit weight,
   approve, assignment, submit, results, recommendations, next assignment); mark the others "later".
Mark anything not in de-bai.md or my sketch with "(assumed)".
Then ask me ONE question at a time to keep, drop or rename each page and API.
```

*Expected:* the table on this page's "Expected output" (your names may differ) and an API list of 8 – 10 rows, most of them MUST.

*Optional, for a complex UI:* install design plugins and let the `frontend-design` skill guide visuals.

```text
/plugin install frontend-design@claude-plugins-official
claude plugin install figma@claude-plugins-official      # only if the team designs in Figma
```

Check with `/plugin` that they are listed. If the marketplace is not available on your machine, skip — the exercise does not depend on it.

**2b — `UX.md` through an interview**

The key technique: **Claude asks, you answer.** `AskUserQuestion` is the Claude Code tool that shows a multiple-choice question in the terminal.

```text
Read docs/systems/SPEC.md. Interview me with AskUserQuestion — ONE question at a time, max 10 —
about: user flows per role, what happens on errors and empty states, the 360 px layout,
keyboard use and contrast. Then write docs/systems/UX.md with sections:
Page list · User flows (one per role, numbered steps) · States (loading/empty/error) ·
Accessibility targets (WCAG 2.2 AA, contrast ≥ 4.5:1, keyboard-only) · Open questions.
```

*Expected `UX.md` shape:*

```markdown
## User flows
### Lecturer — review and approve the test bank
1. Log in as lecturer → Upload course → progress → "Test bank ready (PENDING)"
2. Open Test bank → change one weight → Approve → status APPROVED
### Student — assignment and PLO result
1. Log in as student → Assignment: 10 questions (approved ones only) → submit
2. My PLO result → a PLO is still missing → reading suggestion with its source → new assignment
3. Try to open a PENDING question or another student's result → refused
## States
| Page | Loading | Empty | Error |
…
## Accessibility targets
…
```

**2c — Visual direction → `tokens.css`**

```text
Based on docs/systems/UX.md (and the frontend-design skill if installed), propose 3 visual directions
for MT-01 — each with typography, colour palette (with contrast ratios), spacing scale, radius, motion, light/dark.
Present them side by side. After I pick one, write src/styles/tokens.css as CSS custom properties only.
```

*Manual:* pick a palette and font yourself, check contrast with a contrast checker, write the CSS variables.

**2d — Wireframe + UI flow → `docs/ui-flow.md`** (Gate 1 deliverable 3)

`SPEC.md` says *what* is on each page; `UX.md` says how it behaves. `ui-flow.md` is the picture a coach reads in one minute: **enough screens** and the **right flow**. It need not be pretty — a photographed hand sketch, Figma, Excalidraw or ASCII boxes are all accepted (gate doc, "3 · Wireframe / UI Flow"). It is also the first draft of the architecture diagram of G2 — don't redraw it from scratch later.

The six screens Gate 1 requires, applied to MT-01:

| # | Required screen | MT-01 screen (your names may differ) | Why it is required |
|---|---|---|---|
| 1 | Main screen of **role 1** | **Test bank** (lecturer) — questions with PLO + weight, `PENDING` / `APPROVED`, edit weight, Approve | minimum product requirement: ≥ 2 roles |
| 2 | Main screen of **role 2** | **My PLO result** (student) — level per PLO, missing PLOs, trace, reading with its source, new assignment | a missing second role fails the product condition |
| 3 | **Confirmation** before a risky action | **Approve question** — shows the question, its PLOs and weights, "students will get it in assignments" · Cancel / Approve | human-in-the-loop, graded at B1 and B3 |
| 4 | **Processing** state | "Generating the test bank…" after upload · "Finding what to read for PLO3…" | the agent runs 5 – 20 s; without it users think the app froze |
| 5 | **Error / cannot answer** | "No passage in the course content covers PLO3 — no reading suggested" · generation failed → retry · 403 "only the lecturer of this course can approve" | "handle errors and state the limits clearly" — required |
| 6 | **Empty** state | student: "No approved questions yet — your lecturer has not approved the test bank" (`de-bai.md`: this is the *correct* behaviour) · lecturer: "No course yet — upload a syllabus" | the first screen a user sees; affects B3 directly |

*Manual:* sketch the six screens on paper (boxes and labels), photograph them into `docs/img/`, then draw the arrows between them and write the condition on every arrow.

*AI-aided:*

```text
Read docs/systems/SPEC.md, docs/systems/UX.md, the section "3 · Wireframe / UI Flow" of
docs/giao-trinh/docs_sp/gate-1-chot-de-tai.md, and my sketches in docs/img/ if any.
Write docs/ui-flow.md:
1. One "### n · <screen>" section for each of the 6 required screens: the lecturer's main screen, the student's
   main screen, the confirmation before Approve, processing, error / no source, empty. For each: a low-fidelity
   wireframe (ASCII boxes, or a link to my photo), what it shows, the user's actions, the api.ts function it calls,
   and the de-bai.md line it serves.
2. A "## UI flow" Mermaid flowchart that joins every screen; label every arrow with its condition
   (role, OK / error, approved questions yes / no, passage found yes / no).
Write empty and error states in the words the user will read. Mark anything not in SPEC.md or UX.md "(assumed)".
Ask me before adding a screen that is not in SPEC.md.
```

*Expected `ui-flow.md` shape (the start — the rest is yours):*

````markdown
# MT-01 — Wireframe & UI flow
Based on: docs/systems/SPEC.md · docs/systems/UX.md · de-bai.md

## Screens
### 1 · Test bank — lecturer, main
+-- Test bank · Course X ----------------------------+
| [PENDING] Q1 · PLO1 0.6 · PLO3 0.4  [Edit] [Approve] |
+----------------------------------------------------+
Shows: … · Actions: … · API: getQuestions, updateWeight, approveQuestion · de-bai.md "A"
### 2 · My PLO result — student, main
### 3 · Confirm approve
### 4 · Processing
### 5 · Error / no source
### 6 · Empty — no approved questions yet

## UI flow
```mermaid
flowchart LR
  L[Login] --> R{Role?}
  R -->|Lecturer| TB[Test bank]
  R -->|Student| Q{Approved questions?}
  Q -->|No| EM[Empty: not approved yet]
  TB -->|Approve| CF[Confirm: question · PLO · weights]
  …
```
````

Check yourself: every screen of the table appears in the flow; every flow arrow has a label; both roles are reachable from Login.

**2e — Clickable drafts of the main pages → `docs/mockups/`**

| | |
|---|---|
| **What** | one small HTML page per page of `SPEC.md`, with mock data, real buttons and the state screens of `ui-flow.md` |
| **Why** | a table in `SPEC.md` hides gaps that a screen shows at once: a missing button, data no API returns, a state nobody wrote. Clicking through a draft costs minutes; finding the same gap in React costs hours |
| **How** | pick a format (below) → one prompt for the shared base → one prompt per page → open in the browser → step 2f |

*Which format?* — pick the one the team can **open in one click** and **change with a short prompt**.

| Format | How you view it | Token cost | Good for | Weak at |
|---|---|---|---|---|
| **Static HTML + CSS + JS** ★ recommended | double-click the file — any browser, no install | **low** — shared CSS and mock data written once; each page 60 – 120 lines; small edits later | clickable buttons, dialogs, the four states, a real 360 px test in DevTools; component names carry over to React | it is not the product — it will drift if you keep editing it after step 3 |
| ASCII / Mermaid in `ui-flow.md` (step 2d) | Markdown preview, GitHub | lowest | which screens, which arrows | no look, no click, no 360 px |
| One single-file HTML with every page | double-click | medium — every change rewrites part of a long file | sharing one link | grows past what one prompt can edit cleanly |
| React placeholder pages (step 3) | `npm run dev` | high — routes, types, build errors | the real code | too early: you debug the build before you agree on the screens |
| Figma (`figma` plugin) | Figma account | high — design data travels through the plugin | a team with a designer | needs an account and a designer; Claude cannot click it for you |
| Paper / Excalidraw | photo | none | the first sketch (step 2d) | not clickable |

**Rules that keep the drafts cheap:** no library and no CDN (the file must open offline by double-click) · shared `style.css` + `mock.js` written **once**, every page reuses them · **one page per prompt** · ask Claude to reply with a short summary, not the file content · fix by asking for one change ("make the weight input 64 px"), not "redo the page" · mock data only — invented names, no real students.

*Manual first:* list your pages from `SPEC.md` with, for each: the role, the actions to make clickable, the states, the `api.ts` functions (table ③ of the Expected output is the MT-01 shape). This list is the input of every page prompt below.

*AI-aided — prompt e1, the shared base (once):*

```text
Read docs/systems/SPEC.md, docs/systems/UX.md, docs/ui-flow.md and src/styles/tokens.css.
Create clickable low-fidelity drafts of the MT-01 pages in docs/mockups/ — plain HTML + CSS + JS,
no library, no CDN, no build step; every page must open by double-clicking the file.
This prompt: ONLY the shared base.
1. docs/mockups/style.css — the custom properties of tokens.css, then small classes for: card, table,
   badge (PENDING / APPROVED), button, progress bar, the state boxes (loading, empty, error), a <dialog>;
   a media query for 360 px.
2. docs/mockups/mock.js — invented mock data: 1 course, the PLOs of data/plo.md, 5 questions with PLO weights
   (some PENDING), one student's PLO result with a trace to question + weight, one reading suggestion with
   its location in the course content, 3 fake students. Plus a helper that reads ?state=ok|loading|empty|error
   from the URL and draws a dark "DRAFT" bar: page name, role, the api.ts functions it would call, a link per state.
3. docs/mockups/index.html — every page of SPEC.md, grouped by role, with the ui-flow.md screens each one shows.
No real names or student data. A value that de-bai.md "Cần chốt" leaves open is shown as "chưa chốt" —
do not invent a threshold or a rule. Each file under 120 lines. Stop after these three files.
```

*AI-aided — prompt e2, one per page (fill the `<…>` from your page list):*

```text
Using docs/mockups/style.css and docs/mockups/mock.js (do not change them; if you must, tell me why first),
create docs/mockups/<file>.html for the page "<Page>" of docs/systems/SPEC.md.
- Show the components SPEC.md lists for this page, filled with mock data.
- Clickable: <actions>. A risky action (approve, submit, upload) opens a confirmation <dialog> first.
- States via ?state=: <states> — use the messages of docs/ui-flow.md word for word.
- DRAFT bar: role "<role>", api.ts functions <functions>.
- Works at 360 px and with the keyboard only (real <button>, <label> on every input).
Under 120 lines. Reply with the path and a 3-line summary — not the file content.
```

Filled in for the key lecturer page:

```text
... create docs/mockups/test-bank.html for the page "Test bank" of docs/systems/SPEC.md.
- Clickable: filter by status, edit a PLO weight (PENDING only), Approve → confirmation dialog showing the
  question, its PLOs and weights and "students will get it in assignments" → Cancel / Approve → status APPROVED.
- States: ok · loading · empty ("No course yet — upload a syllabus") · error (403 "only the lecturer of this
  course can approve").
- DRAFT bar: role "lecturer", api.ts functions getQuestions, updateWeight, approveQuestion.
```

Order: `login` → `test-bank` and `my-plo` (the two key pages) → `upload`, `assignment`, `class-results`. Six pages ≈ seven short prompts.

*View them — no server needed:*

```bash
start docs/mockups/index.html            # Windows   (macOS: open … · Linux: xdg-open …)
# if the browser blocks a script from a file:// page, serve the folder instead:
python -m http.server 5500 -d docs/mockups   # then open http://localhost:5500
```

- **360 px:** `F12` → device toolbar (`Ctrl+Shift+M`) → width 360 → no horizontal scroll, every button reachable.
- **States:** click `ok · loading · empty · error` in the DRAFT bar of each page.
- **Keyboard:** `Tab` through a page — every action reachable, focus visible, `Esc` closes the dialog.
- **Gate 1:** screenshot each state screen into `docs/img/` and link it from the matching section of `docs/ui-flow.md` — screenshots of the drafts are accepted as wireframes.
- Optional: VS Code "Live Preview" to see changes as Claude writes them; Claude in Chrome takes the screenshots for you (step 7, buổi 4).

**2f — Walk through the drafts: settle the UI components and the API functions**

| | |
|---|---|
| **What** | the team clicks through the drafts as each role, following the `de-bai.md` "Acceptance demo", and decides which components and which APIs the real app needs |
| **Why** | `SPEC.md` was written before anyone could see a page; this is the first time the list of APIs meets real screens |
| **How** | 15 minutes, one person clicks, the others note → review prompt → the team decides → `SPEC.md` and `api.ts` updated |

*Manual — the walk-through:* lecturer: Login → Upload → Test bank → edit a weight → Approve (dialog) → Class results; then student: Login → Assignment → submit → My PLO result → reading → new assignment; then every `empty` and `error` state. For each screen write down: what data is shown, which action, which `api.ts` function, and anything that felt missing or unclear.

*AI-aided — prompt f, review (Claude reports, the team decides):*

```text
Read docs/mockups/*.html, docs/systems/SPEC.md, docs/systems/UX.md and src/lib/api.ts. Do not edit anything yet.
1. Components: list every UI piece the drafts use on more than one page (for example a status badge, a PLO bar,
   a confirmation dialog, a state box) with its props → candidates for src/components/ui/ (step 5).
2. APIs: one row per action or piece of data on each page:
   page · action / data · api.ts function · in the SPEC.md API list? · in api.ts? · roles allowed
   (de-bai.md "Hai vai và ranh giới quyền").
3. Gaps: functions the drafts need that SPEC.md lacks; SPEC.md APIs no draft uses; data a page shows that no API returns.
Then ask me ONE question at a time (AskUserQuestion): keep, drop or rename each gap.
After my answers, update the API list and the components of SPEC.md and the stubs in src/lib/api.ts. Show me the diff.
```

*Expected:* a components table of 5 – 8 rows and an API table with a few gaps — for example, the Class results draft needs `getClassResults`, which is not among the step 1 stubs. Then `SPEC.md` and `api.ts` updated, so the API list Exercise 1.3 starts from has been checked against real screens.

*Manual — the team decides:* which gaps become MUST and which wait ("later"); which components to build first. **Stop editing the drafts after this step** — from step 3 the React pages are the truth; the drafts stay as the picture of what was agreed.

### Step 3 · Plan in plan mode

*Manual:* draw the route tree (`/login`, `/lecturer/upload`, `/lecturer/test-bank`, `/lecturer/results`, `/student/assignment`, `/student/results` — your names may differ), the component tree for each page, which `api.ts` function each needs, and where state lives (URL, server, component).

*AI-aided (plan mode):*

```text
Read CLAUDE.md, docs/systems/SPEC.md, docs/systems/UX.md and src/lib/api.ts.
Propose a front-end plan: route tree (React Router), component tree per page, data each component needs
(which api.ts function), where each piece of state lives and why, loading/error handling, and the top 5 risks.
Save it as docs/systems/FE_PLAN.md. After I approve, create ONLY placeholder pages and components
(each renders its name and role) — no styling beyond tokens.css, no real data.
```

### Steps 4 – 8 (buổi 4)

Starting points to reuse next session:

- **4 Guardrails** — `Add PostToolUse hooks that run the formatter and "npx tsc --noEmit" after every edit to a .ts/.tsx file. Keep every existing hook. Show me the settings.json diff.`
- **5 Design system** — `Create a skill .claude/skills/ui-component/SKILL.md: how we build one component in this repo (tokens only, props typed, one story/example, keyboard accessible).`
- **6 Features** — one page per prompt: `Build the Test bank page per SPEC.md and UX.md using api.ts stubs. Done when: questions list with PLO and weight, a weight can be edited, Approve works, the page is for the lecturer only, works at 360 px.`
- **7 Browser check** — open every page at 360 px; keyboard-only pass; stop the back-end and watch the errors (slide 15). Record results in `FE_CHECK.md`.
- **8 Review + ship** — `/code-review`, `/security-review`, check no secrets in the bundle, deploy with the DevOps section.

### Gate 1 — the user-facing sections of the brief and the PRD

| Document | Sections this exercise writes | From |
|---|---|---|
| `docs/brief.md` | **Giải pháp** — keep the one sentence of Ex 1.1, add 3 – 5 bullets on *how*, in user words | `SPEC.md` pages, `ui-flow.md`, `docs/mockups/` |
| `docs/prd.md` | **§3** User stories (P0 / P1 / P2) · **§4** Luồng chính (happy path) · **§5** Human-in-the-loop — the *screen* side · **§6** Xử lý lỗi & giới hạn — what the user *sees* · **§8** + ADR-001 · **§9** + new open questions | `SPEC.md` API list (MUST → P0), `UX.md`, `ui-flow.md`, `de-bai.md` "Acceptance demo" |

```text
Read docs/systems/SPEC.md, docs/systems/UX.md, docs/ui-flow.md and docs/de-bai.md ("Acceptance demo").
Update ONLY these sections and replace their "TODO (Ex 1.2)":
- docs/brief.md "Giải pháp": keep the one sentence; add 3–5 bullets on how the product does it,
  one per key page, in the words a lecturer or a student would use — no framework names.
- docs/prd.md §3: one story "Là <vai>, tôi muốn <hành động>, để <kết quả>" per page function;
  P0 = every MUST API in SPEC.md, P1 = "later", P2 = nice to have; each story names its SPEC.md page.
- §4: the numbered happy path of the Acceptance demo, one step per screen of ui-flow.md.
- §5: one row per risky action (approve a question, edit a weight, submit an assignment, upload a course):
  the screen where the user confirms and what they see before clicking. Leave "server side: TODO (Ex 1.3)".
- §6: the processing, empty and error screens — the exact message the user reads.
- §8: add the front-end choice and link docs/systems/ADR-001-frontend.md. §9: add any new open question.
Link to SPEC.md, UX.md and ui-flow.md instead of copying them. Show me the diff.
```

*Manual — the team decides:* which stories are P0 (the MVP) — P0 is a promise for Demo Day; keep the list short.

PR: `docs(g1): wireframe, UI flow, user stories (Ex 1.2)` from `feature/g1-ex12-ui-flow` into `develop`.

### Manual — do these yourself, no AI

- Run `npm create` / `npm install` yourself — **check each package name** before installing.
- **No API key in front-end code** — every `VITE_*` value ships to the browser.
- Review `SPEC.md` against `de-bai.md` — **you own** the page and API list.
- Mock data only — no real student data. Deploy settings and domain are set by hand.
- **Sketch the six screens yourself** before asking Claude — the wireframe shows what the *team* thinks the product is.
- **Click through every draft yourself** as each role (step 2f) — and decide every gap Claude finds; the API list is yours.

### Keywords — self-study

React components · props & state · React Router · Vite · TypeScript strict · wireframe · user flow · design tokens · responsive design (360 px) · WCAG 2.2 · fetch / REST client · empty / loading / error states · user story · MoSCoW / P0–P2 priority · Mermaid flowchart · low-fidelity prototype · clickable mockup · `<dialog>` element · mock data · DevTools device toolbar

### Done when — run it yourself

```bash
ls docs/systems/{SPEC,UX,FE_PLAN,ADR-001-frontend}.md          # 4 files, no "No such file"
grep -c 'MUST' docs/systems/SPEC.md                            # ≥ 8 — the APIs the acceptance demo needs
grep -c '360' docs/systems/UX.md                               # ≥ 1
grep -c 'api.ts' CLAUDE.md                                     # ≥ 1
npm run build                                                  # exits 0
npm run dev                                                    # open each page in DevTools device mode at 360 px:
                                                               # renders, no horizontal scroll, no red console error
# Gate 1 — wireframe, UI flow, user-facing sections
grep -cE '^### ' docs/ui-flow.md                               # ≥ 6 — one section per required screen
grep -c '```mermaid' docs/ui-flow.md                           # ≥ 1 — the UI flow
grep -ciE 'lecturer|giảng viên' docs/ui-flow.md                # ≥ 1 } both roles
grep -ciE 'student|sinh viên' docs/ui-flow.md                  # ≥ 1 }
grep -c 'P0' docs/prd.md                                       # ≥ 1 — prioritised user stories
grep -c 'TODO (Ex 1.2)' docs/brief.md docs/prd.md              # 0 in each file
# HTML drafts (step 2e – 2f)
ls docs/mockups/*.html | wc -l                                 # = your pages in SPEC.md + 1 (index.html)
grep -lE 'cdn|https?://' docs/mockups/*.html                   # prints nothing — no library, opens offline
grep -c 'state' docs/mockups/test-bank.html                    # ≥ 1 — the state screens can be switched
grep -c '<dialog' docs/mockups/*.html | grep -v ':0'           # ≥ 1 file — the confirmation before Approve
```

Then open `docs/ui-flow.md` on GitHub (or in a Mermaid preview) and check the diagram **renders**. Open `docs/mockups/index.html`: every page opens, every state button works, the Approve dialog appears, and at 360 px nothing scrolls sideways.

### Common mistakes

- Only the happy path in the wireframe. → The four state screens (confirmation, processing, error, empty) are where Cohort 1 lost most B3 points.
- An empty state that apologises. → "No approved questions yet" is correct MT-01 behaviour (`de-bai.md` "Vòng lặp theo từng sinh viên"); say what happens next.
- A UI flow with unlabeled arrows. → Every arrow carries its condition (role, OK / error, yes / no).
- Drafts written as React, or with Tailwind / Bootstrap from a CDN. → They stop opening by double-click and cost many more tokens; plain HTML is enough to decide screens and APIs.
- Polishing the drafts for days. → They are throwaway: stop after step 2f and build the real pages from step 3.
- A draft that shows a number nobody decided ("PLO missing below 50 %"). → Show *chưa chốt* and put the question in PRD §9.
- Skipping step 2f. → The drafts only pay off when the API list is checked against them; otherwise Ex 1.3 builds the old list.
- Calling `fetch` inside components instead of `src/lib/api.ts`. → `grep -rn "fetch(" src/app src/components` should print nothing.
- Hiding the Approve button and calling it "permission". → Fine for UX, but Exercise 1.3 must still return 403.
- A student page that shows a `PENDING` question or another student's result, or a lecturer page that shows another lecturer's course. → Both break `de-bai.md`.

---

## Exercise 1.3 · Back-end components and APIs

**Slides:** `#ex3-brief`, `#ex3-steps` (22 – 23) · **Theory:** slides 18 – 21 · **Today:** steps 1 – 3 · **Buổi 4:** steps 4 – 7 · **DevOps:** step 8

### Task

From [`docs/de-bai.md`](../../de-bai.md) + the 5-block map (Ex 1.1) + the pages and API list (Ex 1.2), propose the main back-end components:

- **APIs** — endpoints + HTTP methods;
- **contract** — JSON in / out, status codes;
- **auth** — login, token, the role allowed per endpoint;
- **layers** — routers, services, data;
- **connections** — Front-End ↔ Back-End ↔ AI agent.

### Input & tools

| | |
|---|---|
| **Knowledge** | Python, HTTP / REST, FastAPI basics (self-learn with Claude, see the Appendix) · the endpoint pattern (slide 21) |
| **Tools** | Claude Code · FastAPI · Pydantic · Uvicorn · Swagger UI at `/docs` |
| **Files** | `docs/de-bai.md` · `docs/systems/ARCHITECTURE_5BLOCK.md` (Ex 1.1) · `docs/systems/SPEC.md` — API list (Ex 1.2) |

### Every endpoint in five parts (slide 21)

| Part | Example (`POST /api/v1/assignments/{id}/submit`) |
|---|---|
| ① Request — method + route + JSON body | `POST /api/v1/assignments/{id}/submit` · `{"answers": [{"question_id": 3, "choice": "B"}, …]}` |
| ② Input class — checks the body | `class SubmitRequest(BaseModel): answers: list[Answer]` → wrong shape: **422** |
| ③ Async function — does the work | `async def submit(id, req)` · scores the answers with the approved weights (plain code); the agent's `await agent.ainvoke(...)` is for generation and reading suggestions — it waits for the LLM without blocking other users |
| ④ Output class — shapes the reply | `class SubmitResponse(BaseModel): plo_levels: dict[str, float]; missing: list[str]; trace: list[TraceItem]` |
| ⑤ Response — status + JSON body | `200 OK` · `{"plo_levels": {"PLO1": 0.8}, "missing": ["PLO3"], "trace": [...]}` · errors: 401 · 403 · 404 · 422 · 500 |

`API.md` describes every MT-01 endpoint with these five parts plus **allowed roles**.

### Expected output

**① BE block diagram + main APIs** (the figure on slide 22)

```
FE page (Ex 1.2)        API endpoint (API.md)            who may call        Back-end layers
──────────────        ─────────────────────            ────────────        ───────────────
Login           ──►   POST  /auth/login                     any             ┐
Upload course   ──►   POST  /courses                        lecturer        │    Routers   check the JSON (schemas) → 422
Test bank ★     ──►   GET   /courses/{id}/questions         lecturer (own)  ├──►           auth: token → who + role (deps.py)
                      PATCH /questions/{id}                 lecturer (own)  │              not logged in → 401 · role not allowed → 403
                      POST  /questions/{id}/approve         lecturer only   │       ▼
Assignment      ──►   GET   /sessions/{id}/assignment       student         │    Services  MT-01 rules: PENDING until approved,
                      POST  /assignments/{id}/submit        student         │              PLO level from approved weights, own data only
My PLO result ★ ──►   GET   /me/results · /me/recommendations   student     ┘              ▼
                                                                  Data (PostgreSQL)  ·  AI Agent (Ex 1.4)
```

The endpoints are an example — each team derives its own from the API list in `SPEC.md`. **Acceptance tests from `de-bai.md`:** a student calls `POST /questions/{id}/approve` → the **server** refuses with **403**; a student asks for a `PENDING` question or another student's result → refused; a lecturer asks for another lecturer's course → refused.

**② The contract of one endpoint** — one row per endpoint in `API.md`:

| Method + route | Who | JSON in | JSON out | Status codes |
|---|---|---|---|---|
| `POST /api/v1/questions/{id}/approve` | lecturer of the course | — (id in the route) | `{"id": 7, "status": "APPROVED"}` | 200 · 401 · 403 · 404 |

**③ Code, docs and rules**

| Kind | Path → main content |
|---|---|
| Code | `src/api/routers/*.py` → one file per resource · `src/api/schemas/*.py` → request / response classes · `src/server/services/*.py` → MT-01 business rules · `src/server/deps.py` → who is calling? role check |
| Docs | `docs/systems/API.md` → endpoint table, schemas, role matrix · `BACKEND_PLAN.md` → layers, entities, request flows · `tasks.json` → `{id, title, files, test}` |
| Rules | a "Back-end" section in `CLAUDE.md` → layers, error format, "role checks on the server" |

> **Tip:** the template already has `src/main.py` (FastAPI app, router at `/api/v1`), `src/api/routes.py`, `src/models/schemas.py`, `src/services/llm.py`. Ask Claude to explain them first; the team decides whether to extend them or reorganise, and writes the choice in `BACKEND_PLAN.md`.

### The eight steps at a glance

Steps tagged **manual** contain a sub-step a person must do by hand (see "Manual — no AI" below).

| Step | What | AI-aided — Claude Code (· manual) | Output → main content |
|---|---|---|---|
| **1 Scaffold + rules** · today | Folders, empty routers, BE rules | Prompt: explain existing `src/`, then add a Back-end section · *manual:* one router file per resource | `CLAUDE.md` → layers, error format · `routers/*.py` → empty routers registered in `main.py` |
| **2 Define the API** · today · **manual** | Endpoints from the FE pages + the role matrix | Prompt: from SPEC.md + the roles table, draft API.md · *manual:* **the team decides and signs off the role matrix** | `API.md` → endpoint table, role matrix · `schemas/*.py` → request / response classes |
| **3 Plan** · today | Layers, data model, request flow | `Shift+Tab` plan mode → approve → stubs · *manual:* draw layers + one request path | `BACKEND_PLAN.md` → layers, entities, flows · `tasks.json` |
| **4 Guardrails** · buổi 4 | Rules that always run | `/hooks`: `ruff format` + `ruff check` after each `.py` edit; block reading `.env` | `.claude/settings.json` → hooks, permissions |
| **5 Foundations** · buổi 4 · **manual** | Config, database, errors, auth | Skill `add-endpoint`: router → schema → service → test · *manual:* secrets in `.env`, read every line of the auth code | `config.py` · `db.py` · `deps.py` · `.claude/skills/add-endpoint/SKILL.md` |
| **6 Build endpoints** · buổi 4 | One resource at a time | One `tasks.json` item per prompt, using the skill | `services/*.py` → rules implemented |
| **7 Test vs contract** · buổi 4 · **manual** | Every API.md row is tested | Prompt: one test per row and per 403 cell · *manual:* run the 403 test yourself | `tests/test_*.py` → pytest green |
| **8 Secure + deploy** · DevOps · **manual** | Secrets, CORS, deploy | `/security-review` · Docker · CI · *manual:* cloud / CI credentials, CORS origins | `Dockerfile` · deploy notes · live URL |

### Step 1 · Scaffold and write the rules

*Manual:* create `src/api/routers/`, `src/api/schemas/`, `src/server/services/`; one empty `APIRouter` per resource (auth, courses, questions, assignments, results); include each in `src/main.py`.

*AI-aided:*

```text
Without editing: explain src/main.py, src/api/routes.py and src/models/schemas.py in 10 lines total.
Then propose (do not write yet) a "Back-end" section for CLAUDE.md:
- routers only handle HTTP (parse, validate, call a service, map errors to status codes);
- services hold MT-01 rules (approval flow, PLO scoring from approved weights, own-data-only) and never import FastAPI;
- every role check happens on the server, in a dependency, before the handler body;
- one error format: {"detail": "...", "code": "..."}.
Show me the diff before saving.
```

### Step 2 · Define the API → `docs/systems/API.md`

*Manual:* walk the API list in `SPEC.md`. For every API write one row in the five-part format above, plus allowed roles. Cross-check each row against the *Hai vai và ranh giới quyền* table in `de-bai.md`. **The role matrix is always signed off by the team** — even when Claude drafted it.

*AI-aided:*

```text
Read docs/systems/SPEC.md, docs/systems/UX.md, src/lib/api.ts and the "Hai vai và ranh giới quyền" table in docs/de-bai.md.
Write docs/systems/API.md:
1. A table, one row per endpoint: method · route (under /api/v1) · allowed roles · input class · output class · success code · error codes.
2. For each class, a field list with types.
3. A section "Role matrix": endpoints × (student, lecturer) with ✓ / 403, and "own data only" where it applies.
Every endpoint must map to at least one function in src/lib/api.ts — list any mismatch at the end.
Then create the matching Pydantic classes in src/api/schemas/.
```

*Shape of a good row (one example — the rest is yours):*

| Method | Route | Roles | Input | Output | OK | Errors |
|---|---|---|---|---|---|---|
| POST | `/api/v1/questions/{id}/approve` | lecturer (owner of the course) | — | `Question` | 200 | 401 not logged in · **403 wrong role / not owner** · 404 · 409 already approved |

Check yourself (all must be "no" in the role matrix): Can a student read a `PENDING` question? Can a student read another student's result? Can a lecturer read or edit another lecturer's course?

### Step 3 · Plan in plan mode → `BACKEND_PLAN.md` + `tasks.json`

*Manual:* draw the layers (router → service → data / agent, slide 22), the data model (e.g. User, Course, Question, QuestionPlo with its weight, Submission, PloResult — names are yours), and the full path of one request ("lecturer approves question 7").

*AI-aided (plan mode):*

```text
Read CLAUDE.md and docs/systems/API.md.
Plan the back-end: layers and what each may import; data model (entities, key fields, relations — no SQL yet);
the request flow for "lecturer approves question" and "student calls approve" step by step.
Save as docs/systems/BACKEND_PLAN.md.
Also write docs/systems/tasks.json: a list of small tasks, each {"id","title","files","test"},
where "test" is a command that fails before the task and passes after.
After I approve: create the skeleton — every endpoint in API.md exists and returns 501 Not Implemented,
EXCEPT the role dependency, which reads the X-Role header and returns 403 when the role is not allowed.
```

*Expected `tasks.json` shape:*

```json
[
  {"id": "BE-01", "title": "Role dependency reads X-Role, 403 on wrong role",
   "files": ["src/server/deps.py", "src/api/routers/questions.py"],
   "test": "pytest tests/test_roles.py -q"},
  {"id": "BE-02", "title": "POST /courses stores upload, returns id", "files": ["…"], "test": "…"}
]
```

> `X-Role` is a **placeholder** for authentication so the 403 test works today. Real login replaces it in buổi 4 — note this in `BACKEND_PLAN.md` under "Known shortcuts".

### Steps 4 – 8 (buổi 4 / DevOps)

- **4 Guardrails** — `Add PostToolUse hooks that run "ruff format" and "ruff check" on every edited .py file, and a PreToolUse hook that blocks edits to .env. Keep every existing hook.`
- **5 Foundations + skill** — config, DB session, error handler, auth dependency; then `Create a skill add-endpoint: router → schema → service → test, following CLAUDE.md.`
- **6 Build endpoints** — `Do task BE-0N from tasks.json using the add-endpoint skill. Run its test.` One task per prompt.
- **7 Test vs contract** — `Write one test per row of API.md and one per 403 cell of the role matrix.`
- **8 Secure + deploy** — secrets, CORS, rate limits, `/security-review`, deploy — with the DevOps section.

### Gate 1 — what the server guarantees: brief metrics and PRD §2 §3 §5 §6 §7

| Document | Sections this exercise writes | From |
|---|---|---|
| `docs/brief.md` | **Đo thành công bằng gì** — 2 – 3 product numbers the acceptance demo can show | `de-bai.md` "Yêu cầu đầu ra", "Acceptance demo" |
| `docs/prd.md` | **§2** + the *Quyền hạn* column = the role matrix · **§3** + acceptance criteria per P0 story · **§5** + the *server* side · **§6** + status codes and the error format · **§7** Dữ liệu · **§8** + layers · **§9** + open points | `API.md` (role matrix), `BACKEND_PLAN.md`, `tasks.json` |

Why here: Cohort 1 had 11/12 teams that blocked risky actions **only in the prompt** — no guard in code. §5 must name *where in the code* the check lives (the role dependency, before the handler), not just "the agent won't do it".

```text
Read docs/systems/API.md, docs/systems/BACKEND_PLAN.md, docs/systems/tasks.json and docs/de-bai.md
("Yêu cầu đầu ra", "Acceptance demo", "Hai vai và ranh giới quyền"). Replace every "TODO (Ex 1.3)":
- docs/brief.md "Đo thành công bằng gì": list 4–6 CANDIDATE metrics, each with a number and the de-bai.md line
  it comes from (e.g. a student calling approve gets 403; every API.md row has a passing test). Do not choose —
  ask me one at a time to keep 2–3 and set the numbers.
- docs/prd.md §2: fill "Quyền hạn" from the role matrix in API.md; link it.
- §3: under every P0 story, one acceptance criterion that a test can check, naming its tasks.json id.
- §5: for every risky action already listed, add the server side: endpoint, allowed role, where the check runs
  (role dependency, before the handler), the status code for any other role.
- §6: the status codes the user can meet (401, 403, 404, 422, 501 while skeleton) and the error format
  {"detail","code"}; what the screen shows for each.
- §7: the entities of BACKEND_PLAN.md, where each comes from (file upload, simulated data) — public,
  simulated or anonymised data only, no real student data.
- §8: add the back-end layers; §9: add BACKEND_PLAN.md "Known shortcuts" (e.g. X-Role instead of real login).
Link to API.md and BACKEND_PLAN.md instead of copying them. Show me the diff.
```

*Manual — the team decides:* which 2 – 3 metrics, and their numbers. *Check:* the role matrix in PRD §2 and in `API.md` are the **same** table (a link, not a copy).

PR: `docs(g1): role matrix, acceptance criteria, data (Ex 1.3)` from `feature/g1-ex13-prd-server` into `develop`.

### Manual — do these yourself, no AI

- Write secrets yourself — `.env`, JWT secret, DB password: **never in the chat, never in git**.
- **Decide the role matrix** as a team; read every line of the auth / role-check code.
- Run the 403 test yourself: student → `POST /questions/{id}/approve`.
- Cloud and CI credentials, CORS origins — **set by hand** in the console.

### Keywords — self-study

REST · HTTP methods · HTTP status codes (401 vs 403, 422) · FastAPI `APIRouter` · Pydantic `BaseModel` · dependency injection (`Depends`) · OAuth2 password flow + JWT · RBAC · OpenAPI · pytest + `TestClient` · CORS

### Done when — run it yourself

```bash
uvicorn src.main:app --reload
# in a second terminal:
curl -s localhost:8000/openapi.json | python -c "import json,sys; print(len(json.load(sys.stdin)['paths']))"
#   = number of distinct routes in your API.md
curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:8000/api/v1/questions/1/approve -H "X-Role: student"
#   403   (adjust the route to your API.md — keep the test)
curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:8000/api/v1/questions/1/approve -H "X-Role: lecturer"
#   501   (skeleton: allowed, not implemented yet)
python -c "import json; t=json.load(open('docs/systems/tasks.json')); print(len(t), all('test' in x for x in t))"
#   N True
# Gate 1 — server side of the PRD
grep -c 'TODO (Ex 1.3)' docs/brief.md docs/prd.md
#   0 in each file
grep -c '403' docs/prd.md
#   ≥ 1 — §5 says who the server refuses
grep -c 'API.md' docs/prd.md
#   ≥ 1 — the role matrix is linked, not copied
```

### Common mistakes

- "Đo thành công" without numbers ("users are happy"). → Every metric has a number the acceptance demo can show.
- A guard written only as an instruction to the agent. → PRD §5 names the code that refuses (role dependency → 403).
- Role check inside the service or, worse, only in the UI. → It belongs in a server dependency that runs before the handler.
- Business rules in routers (`if report.status == ...` inside the route). → Move to the service.
- `tasks.json` items with no runnable `test`. → A task you cannot check is not a task.

---

## Exercise 1.4 · Agent job, rules and flow

**Slides:** `#ex4-brief`, `#ex4-steps` (30 – 31) · **Theory:** slides 27 – 29 · **Today:** steps 1 – 2 · **Next chapter:** steps 3 – 8

### Task — decide the agent before you build it

Answer five plain questions for MT-01. They work for any AI project.

| # | Question | Think about |
|---|---|---|
| 1 | **What agent?** | Which capability first — test-bank generation (A), PLO assessment (B), personalised reading (C), or all three? |
| 2 | **Why an AI agent?** | Does the job need several steps and decisions — read, draft, find, cite, refuse? If plain code or a single LLM call does it, use that instead. Is scoring (B) a job for an LLM? |
| 3 | **Where is it applied?** | Which pages show its results (Test bank, My PLO result); which block calls it — the back-end, never users directly. |
| 4 | **What does it do — and not do?** | Sort every behaviour: allowed · needs approval · limited · banned. |
| 5 | **Should we use LangGraph?** | Yes if the work needs state, branches, loops or a pause for human approval (MT-01's lecturer approval). No if it is one call. `de-bai.md`: no multi-agent. |

### Input & tools

| | |
|---|---|
| **Knowledge** | ML / DL / LLM basics · what an AI agent is: tools, memory, loop · LangGraph as a graph (slides 27 – 29) — self-learn with Claude (see the Appendix) |
| **Tools** | Claude Code · LangGraph · an LLM API |
| **Files** | `docs/de-bai.md` · `ARCHITECTURE_5BLOCK.md` (Ex 1.1) · `SPEC.md` (Ex 1.2) · `API.md` (Ex 1.3) · `data/plo.md` |

### Expected output

| File | Main content |
|---|---|
| `docs/systems/AGENT.md` | ① **Job** table · ② **Rules** table (allowed / needs approval / limit / banned) · ③ **Flow** — a high-level directed graph per capability (slide 28: *a flowchart the program follows*) · open decisions — every row cites its source in `de-bai.md`, `SPEC.md` or `API.md` |
| `docs/systems/LANGGRAPH_NOTES.md` | *only if LangGraph is chosen* — installed version, official links, a few general notes. Graph details come next chapter. |
| `src/agent/CLAUDE.md` | agent rules for Claude, copied from the Rules table |
| `requirements.txt` | `langgraph` pinned to the installed version |

> The template already has `src/agents/` (plural) with a placeholder graph used by `src/api/routes.py`. Read it first; decide whether to extend it or create `src/agent/`, and record the choice in `AGENT.md`.

**Expected `AGENT.md` (shape — formal and short):**

```markdown
# MT-01 agent — job and rules
Based on: de-bai.md · SPEC.md · API.md · ARCHITECTURE_5BLOCK.md

## 1. Job
| Capability | Agent does | Done when | Source |
|---|---|---|---|
| A · test bank | from syllabus + course content, drafts questions, each with PLO(s) and suggested weights | every question saved as PENDING, with ≥ 1 PLO and a weight | de-bai.md "A · Ngân hàng câu hỏi gắn PLO" |
| B · PLO assessment | scores a submission per PLO from the approved weights — **plain code, no LLM** (question 2) | level per PLO + trace to each question and weight | de-bai.md "B · Đánh giá learning outcome theo PLO" |
| C · personalise | for a missing PLO, finds the part of the course content to read and cites it; builds a new assignment from approved questions | reading cites the exact place; assignment has only approved questions | de-bai.md "C · Cá nhân hoá theo sinh viên" |

## 2. Rules
| Kind | Rule | Source |
|---|---|---|
| Allowed        | read syllabus and course content · draft questions and suggested weights as PENDING · compute PLO levels from approved weights · quote course content | … |
| Needs approval | a question or weight enters an assignment — only the course's lecturer approves | de-bai.md "Hai vai…" |
| Limit          | no matching passage → say so, no reading suggestion · max N steps per request (N = team decision) · 10 questions per assignment | de-bai.md "Cần chốt" 3 |
| Banned         | a PENDING question in an assignment · another student's results · LMS integration · essay grading · multi-agent · fine-tuning · paid vector DB · real student data | de-bai.md "Phạm vi cố tình loại khỏi đề", "Dữ liệu và giới hạn" |

## 3. Flow (boxes and arrows only — state and nodes come next chapter)
```mermaid
flowchart LR
  subgraph A [A · test bank]
    A0([START]) --> A1[read syllabus + content] --> A2[draft questions + PLO weights] --> A3[save as PENDING]
    A3 --> A4[/pause: lecturer approves/] --> A9([END])
  end
  subgraph C [C · personalise]
    C0([START]) --> C1[take the missing PLOs from B] --> C2[find the passage in course content] --> C3{passage found?}
    C3 -->|yes| C4[reading + source] --> C5[pick approved questions on those PLOs] --> C6[new assignment] --> C9([END])
    C3 -->|no| C7[say no source] --> C9
  end
```

## 4. Open decisions
- The six items in de-bai.md "Cần chốt" — the team decides: threshold for a missing PLO · weights sum to 100%? · size and stop of the loop · "finished reading" · ESL · programme manager.
- …
```

The dashed "pause" in the flow is LangGraph's **interrupt** (human-in-the-loop): the graph stops and waits for the lecturer. Nothing approves automatically.

**Expected `LANGGRAPH_NOTES.md` (general notes only):**

```markdown
# LangGraph — notes for MT-01
Installed: langgraph==X.Y.Z (pip show langgraph, <date>)

- Graph = state + nodes + edges (slide 28). Nodes are functions that return only what changed.
- Checkpointer = saves the state between steps/requests → conversations can resume.
- Interrupt = pause the graph and wait for a human → our "lecturer approves" point.
- Details (state schema, nodes, tools) → next chapter.

Sources: <official URL 1> · <official URL 2> · <official URL 3>
```

### The eight steps at a glance

| Step | What | AI-aided — Claude Code (· manual) | Output → main content |
|---|---|---|---|
| **1 Job, rules, flow** · today · **manual** | Answer the five questions; sketch the flow | Prompt: list candidates with their source line, draw the flow, then interview me · *manual:* **the team fills and signs off the Rules table** | `AGENT.md` → Job table, Rules table, Flow |
| **2 Install + docs** · today | LangGraph + current official docs | Prompt: check my version, fetch the official docs, summarise with URLs · *manual:* `pip install langgraph`, read the quickstart | `requirements.txt` (pinned) · `LANGGRAPH_NOTES.md` · `src/agent/CLAUDE.md` |
| **3 Design the graph** · next | Flow → state, nodes, edges, tools — before code | `Shift+Tab` plan mode, starting from the Flow in `AGENT.md` | `AGENT_GRAPH.md` → state schema, Mermaid graph |
| **4 Tools + nodes** · next | One tool or node at a time | Skill `add-node`; one per prompt | `src/agent/tools/`, `nodes/` + unit tests |
| **5 Memory + approval** · next · **manual** | Save state; pause for the lecturer | Prompt with the approval box from the Flow · *manual:* no auto-approve | `graph.py` → checkpointer, interrupt |
| **6 Connect** · next | Expose via FastAPI, show in React | Use the Ex 1.3 endpoints + the Ex 1.2 Test bank and My PLO result pages | `routers/questions.py` · `routers/me.py` · pages show agent output |
| **7 Test + evaluate** · next · **manual** | Golden dataset, eval round 1, traces | Prompt: cases for generate + weights, scoring by PLO, cited reading, refusing a PENDING question · *manual:* people write and check the expected answers | `eval/` → ≥ 45 cases, results table (`de-bai.md` *Yêu cầu đầu ra*) |
| **8 Guardrails + ship** · next | Refusals, step limits, review | `/code-review` · hooks · refusal tests | `tests/test_guardrails.py` · review notes |

### Step 1 · Job, rules and flow → `AGENT.md`

*Manual:* answer the five questions in a few lines each, fill the Job and Rules tables, and draw the flow on paper (boxes and arrows, one row per capability). For each tool, note input, output, and **read-only or write** — every write needs a row under "Needs approval".

*AI-aided — extract, then interview:*

```text
Read docs/de-bai.md, docs/systems/SPEC.md and docs/systems/API.md.
Help me answer five questions about the MT-01 agent: what agent, why an agent, where it is applied,
what it does and does not do, whether to use LangGraph.
For each, list candidate answers and quote the line they come from (file + section).
Do not invent items without a source; if you suggest one anyway, mark it "(suggestion)".
Then interview me with AskUserQuestion, one question at a time, to keep or drop each item.
Write docs/systems/AGENT.md with a Job table and a Rules table (allowed / needs approval / limit / banned),
each row with its source, and a "Flow" section: one Mermaid flowchart per capability, boxes and arrows only,
with the lecturer approval as a pause. Do not write any code.
```

### Step 2 · Install LangGraph and give Claude the current docs

**Why:** LangGraph changes quickly; a model's memory of its API can be a version or two behind. Do not trust or distrust it — **give it the current docs and pin the version.**

*Manual:*

```bash
pip install -U langgraph
pip show langgraph | grep Version         # write this exact version into requirements.txt: langgraph==X.Y.Z
```

Read the official quickstart and write the general notes in `LANGGRAPH_NOTES.md` with links.

*AI-aided:*

```text
1. Run `pip show langgraph` and tell me the installed version. Propose the change to requirements.txt to pin it.
2. Fetch the official LangGraph documentation pages for: the graph basics (state, nodes, edges),
   persistence/checkpointers, and human-in-the-loop/interrupts. For each: 3–5 general bullets + the exact URL.
   If a page cannot be fetched, say so — do not fill in from memory.
   Save as docs/systems/LANGGRAPH_NOTES.md. Keep it general; details come next chapter.
3. Write src/agent/CLAUDE.md with the rules from the Rules table in docs/systems/AGENT.md
   and the line "check LANGGRAPH_NOTES.md before using any LangGraph API".
```

**Then check one link yourself:** open one URL from `LANGGRAPH_NOTES.md` and compare it with its bullets.

### Gate 1 — why AI, and the agent side of the PRD

| Document | Sections this exercise writes | From |
|---|---|---|
| `docs/brief.md` | **Vì sao cần AI** — the answer to question 2 · **Không làm** + from the "Banned" row · **Đo thành công** + one AI-quality metric | `AGENT.md` Job and Rules tables, `de-bai.md` "Yêu cầu đầu ra" (golden dataset ≥ 45 cases) |
| `docs/prd.md` | **§5** + the graph pause (interrupt) · **§6** + "no source", step limit, LLM output in the wrong format · **§7** + the **citation contract** · **§8** + LLM provider, pinned `langgraph` version · **§9** what is still open | `AGENT.md`, `LANGGRAPH_NOTES.md`, `requirements.txt` |

**"Vì sao cần AI" is the section judges test first.** A Cohort 1 team built a product that still worked with the LLM removed — and was asked exactly that at Q&A. Say which parts *must* have an LLM / agent (A: drafting questions and PLO weights from free text; C: finding and citing the passage to read) and which parts are plain software (B: scoring by approved weights, role checks, building an assignment from approved questions). If you cannot say it, the topic is pointing the wrong way.

**Citation contract (§7).** 9/12 Cohort 1 teams had none. Write down what every reading suggestion must carry — e.g. document, section or page, the quoted passage — and that the course content is the only source (`de-bai.md` "C").

```text
Read docs/systems/AGENT.md, docs/systems/LANGGRAPH_NOTES.md, requirements.txt and docs/de-bai.md
("Ba năng lực", "Yêu cầu đầu ra", "Phạm vi cố tình loại khỏi đề"). Replace every "TODO (Ex 1.4)":
- docs/brief.md "Vì sao cần AI": from our answer to question 2 in AGENT.md — which parts need an LLM/agent and
  why plain code cannot do them; which parts are plain code. End with: "Without the LLM, <what> stops working."
- brief "Không làm (Non-goals)": list the "Banned" items of AGENT.md not yet in the list, as CANDIDATES.
- brief "Đo thành công bằng gì": propose 2–3 CANDIDATE AI-quality metrics based on the golden dataset
  (≥ 45 cases, de-bai.md "Yêu cầu đầu ra"), e.g. share of reading suggestions that cite the right place.
  Do not set thresholds — ask me.
- docs/prd.md §5: the pause in the Flow of AGENT.md (interrupt) — the graph stops after saving PENDING; nothing
  approves automatically. §6: no matching passage → "no source"; max steps per request; LLM output that fails
  validation → what the user sees. §7: the citation contract — fields every suggestion carries; course content
  is the only source. §8: LLM provider + "langgraph==<version in requirements.txt>". §9: what is still open.
Ask me ONE question at a time for every candidate and threshold. Show me the diff.
```

*Manual — the team decides:* the final 3 – 5 non-goals, the AI-quality thresholds, N (max steps). *Check:* read "Vì sao cần AI" and ask the judges' question yourself — *remove the LLM: what still works?*

PR: `docs(g1): vì sao cần AI, citation contract (Ex 1.4)` from `feature/g1-ex14-why-ai` into `develop`.

### Manual — do these yourself, no AI

- LLM API key in `.env` yourself — **never in the chat, code or git**.
- The **Rules table is the team's decision** — Claude only proposes candidates.
- Lecturer approval stays human: the graph **pauses**; nothing approves automatically.
- Expected answers in golden cases are written and checked by people · **no real student data**.

### Keywords — self-study

LLM · RAG (retrieval-augmented generation) · tool calling · ReAct · LangGraph `StateGraph` · checkpointer · interrupt / human-in-the-loop · guardrails · golden dataset · LLM evaluation

### Done when — run it yourself

```bash
pip show langgraph | grep Version                       # same version as in requirements.txt:
grep -i '^langgraph' requirements.txt
python -c "from langgraph.graph import StateGraph; print('ok')"     # ok
grep -ciE 'approv|PENDING|refus|banned' docs/systems/AGENT.md      # ≥ 3
grep -c 'flowchart' docs/systems/AGENT.md                          # ≥ 1 — the Flow section
grep -c 'https://' docs/systems/LANGGRAPH_NOTES.md                 # ≥ 3
ls src/agent/CLAUDE.md
# Gate 1 — agent side
grep -c 'TODO (Ex 1.4)' docs/brief.md docs/prd.md                  # 0 in each file
grep -A6 'Vì sao cần AI' docs/brief.md                             # read it: LLM parts vs plain-code parts both named
grep -ciE 'langgraph==' docs/prd.md                                # ≥ 1 — same version as requirements.txt
```

### Common mistakes

- "Vì sao cần AI" that only praises AI. → Name the parts that need an LLM **and** the parts that do not (B is plain code).
- A reading suggestion with no citation rule in the PRD. → §7 states the citation contract; §6 says what happens when there is no source.
- Starting with nodes and code. → The five questions, two tables and a boxes-and-arrows flow first; state and nodes next chapter.
- "Use an agent" with no answer to question 2. → If one LLM call does the job, an agent adds cost and risk.
- Write tools without an approval row. → Every write needs a line under "Needs approval".
- Notes without URLs, or URLs nobody opened. → One person opens one link and confirms.

---

## Gate 1 · Assemble and submit

**When:** after Exercise 1.4 · **Deadline:** end of week 2, 23:59 — the coach has 7 days to grade; submit early so there is time to fix a Fail · **Source:** [`gate-1-chot-de-tai.md`](../docs_sp/gate-1-chot-de-tai.md)

Four PRs later, each section of the brief and the PRD has a draft. This last step reads the three documents **as one**, the way a judge will: the brief for **A1** (Problem–Solution fit), the PRD and UI flow for **A2** (product thinking), §5 / §6 again at Demo Day for **B1, B3**.

### 1 · Read through — one page, no TODO, no contradiction

*Manual:* print `docs/brief.md` (or open the print preview): it must fit on **one page**. If it does not, cut — a two-page brief means the problem is not settled yet. Read it to someone outside the team in two minutes.

*AI-aided — a consistency check, no fixing:*

```text
Read docs/brief.md, docs/prd.md, docs/ui-flow.md and every file in docs/systems/. Do not edit anything. Report:
1. every "TODO (Ex" still present (file · line);
2. every brief section missing compared to the template in docs/giao-trinh/docs_sp/gate-1-chot-de-tai.md;
3. every place where the PRD contradicts docs/systems/ or the code — stack, routes, roles, screens
   (file · line · what each side says);
4. every PRD line that copies docs/systems/ instead of linking it.
For each contradiction, ask me which side to change. A decision we cannot take yet goes to PRD §9.
```

### 2 · The submission checklist

Adapted from "Checklist nộp G1" of the gate doc:

- [ ] `docs/brief.md` — exactly one page; has **"Vì sao cần AI"** and **"Không làm (Non-goals)"**; both roles in "Người dùng mục tiêu"
- [ ] `docs/prd.md` — all 9 sections, including **§5 Human-in-the-loop**, **§6 Xử lý lỗi & giới hạn**, **§9 Known Ambiguities**
- [ ] `docs/ui-flow.md` — ≥ 6 screens, a Mermaid UI flow, both roles
- [ ] Repo clones, server runs on localhost (Swagger at `/docs`), `.env` **not** in git — set up in buổi 01
- [ ] README placeholders replaced: description, members + roles, quick start
- [ ] Branch `develop` exists; the three documents arrived **through merged PRs**, each reviewed by another member
- [ ] AI-log hooks installed and logs reached the server (`.agents/rules/ai-log-hook.md`) — never `--no-verify`
- [ ] Evidence links posted in the team's `T-XXX` Discord channel before 23:59 of the deadline

### Done when — run it yourself

```bash
ls docs/brief.md docs/prd.md docs/ui-flow.md                     # 3 files, no "No such file"
wc -w docs/brief.md                                              # about ≤ 500 words — then check the print preview
grep -cE '^## ' docs/brief.md                                    # 6
grep -cE '^## (Vì sao cần AI|Không làm)' docs/brief.md           # 2
grep -cE '^## [1-9]\. ' docs/prd.md                              # 9
grep -cE '^## (5|6|9)\. ' docs/prd.md                            # 3 — HITL, errors & limits, ambiguities
grep -cE '^### ' docs/ui-flow.md                                 # ≥ 6
grep -rn 'TODO (Ex' docs/brief.md docs/prd.md docs/ui-flow.md    # prints nothing
git ls-files .env                                                # prints nothing
gh pr list --base develop --state merged --limit 20              # today's Gate 1 PRs are listed as merged
```

### Common mistakes

- Writing the brief and the PRD the night before the deadline. → They are the by-product of the four exercises; this step only assembles them.
- A PRD that says one stack while the code uses another. → Fix the PRD in the same PR as the code; if undecided, write it in §9.
- Pushing the documents straight to `main` or `develop`. → G1 checks that they came through merged PRs; G2 needs ≥ 10.
- Submitting at 23:59. → A Fail can no longer be fixed in time.

---

## Appendix · Self-learning prompts with Claude Code

Use these any time a term or tool is new. They work in this repo because the rules make Claude cite sources and say when it does not know.

| Need | Prompt template |
|---|---|
| **Define a term** | `Explain <term> for someone who has never coded: 3 lines, one Vietnamese equivalent, one analogy with the restaurant on slide 4 of buoi-03.html, and one official documentation link. Say if you are not sure.` |
| **Compare two things** | `Compare <A> and <B> in a table: what it is, when to use it, cost, one example from MT-01. Cite an official source for each row.` |
| **Find + summarise docs** | `Find the official documentation for <topic>. Give the URL, the version/date shown on the page, and a 5-bullet summary. If you cannot fetch it, say so — do not answer from memory.` |
| **Check your understanding** | `I think <my explanation>. Is it correct? Point out what is wrong or missing, citing the docs or a repo file.` |
| **Read code** | `Explain <file> in the order imports → classes → functions (like slide 21 of buoi-03.html). Do not change it.` |
| **Before asking for help** | `I ran <command>. The ERROR line is: <paste>. What does it mean, and what should I check first?` — copy the `ERROR` line (or the last line of the `Traceback`), not the whole log. |

Terms worth looking up during this session: *separation of concerns, API contract, ADR, React component, props and state, design tokens, WCAG, Pydantic schema, dependency injection (FastAPI `Depends`), 401 vs 403, idempotent, StateGraph, reducer, checkpointer, interrupt, human-in-the-loop.*
