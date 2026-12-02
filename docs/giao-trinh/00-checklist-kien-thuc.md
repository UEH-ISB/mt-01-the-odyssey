# Knowledge-outcome checklist — Chapters 1, 2, 3

Companion to the slide decks in [`slide/`](slide/) · `buoi-01`, `buoi-02`, `buoi-03_vi`, and their exercise books (`buoi-01_ex.md`, `buoi-02_ex.md`, `buoi-03_ex.md`).

## How to use this file

1. **Tick as you go.** Change `- [ ]` to `- [x]` in your editor, or click the box when you view the file on GitHub.
2. **Tick only what you can show.** Each outcome ends with *Proof* — a command or a file you can run or open. If you cannot show it, leave it empty.
3. **Keep your own copy.** Copy this file to `docs/notes/checklist-<your-name>.md` and tick there, so teammates' ticks do not conflict in git.
4. **Count your progress:**

```bash
grep -c '^\s*- \[x\]' docs/notes/checklist-<your-name>.md    # done
grep -c '^\s*- \[ \]' docs/notes/checklist-<your-name>.md    # left
```

Structure: **Chapter › Exercise › outcome.** Exercise numbers follow the exercise books (Chapters 1 and 2 use `1.x` and `2.x`; Chapter 3 Exercise 1.1 is written **3 · Ex 1.1**).

---

## Chapter 1 — Join the team repo · first pull request (`buoi-01`)

### Before you start — software and terminal

- [ ] **Tools installed:** Git, GitHub CLI (`gh`), Python 3, an editor/IDE, and Claude Code. *Proof:* `git --version` · `gh --version` · `python --version` · `claude --version` each print a version.
- [ ] **GitHub signed in from the terminal.** *Proof:* `gh auth status` shows your account.
- [ ] **Git knows who you are.** *Proof:* `git config user.name` and `git config user.email` print your values.
- [ ] **Terminal basics** — you can move around and read files without a mouse: `pwd`, `ls`, `cd`, `cat`, `grep`. *Proof:* from any folder you reach the repo root and list `docs/` in one line.
- [ ] **You know which shell you are in** (Git Bash on Windows, per the repo's `CLAUDE.md`) and that Unix syntax applies (`/dev/null`, `$VAR`, forward slashes).

### Ex 1.1 — Join the team repo

- [ ] **Clone** the team repo to your machine (`git clone`). *Proof:* the repo folder exists and `git remote -v` shows the team URL.
- [ ] **Prove you can push** before you need to. *Proof:* `gh api repos/UEH-ISB/mt-01-the-odyssey --jq '.permissions.push'` prints `true`.
- [ ] **Know that the course ships inside the repo** — `docs/giao-trinh/` and `docs/de-bai.md`. *Proof:* `ls docs/giao-trinh/ docs/de-bai.md` lists both.
- [ ] **Read the brief and answer its three questions with the file closed.**

### Ex 1.2 — Your first pull request

- [ ] **Explain the six Git moves in your own words:** `git switch -c`, `git add`, `git commit`, `git push -u origin`, `gh pr create`, `gh pr merge` — and who does the last one (the reviewer, not the author).
- [ ] **Create your own branch** and work only there. *Proof:* `git branch --show-current` is not `main`.
- [ ] **Stage exactly one file** (not "everything"). *Proof:* `git status` shows only that file staged.
- [ ] **Commit with a reason**, not "update". *Proof:* `git log -1` shows a message someone else can understand.
- [ ] **Push the branch** and open a **pull request**. *Proof:* `gh pr status` shows your PR with a number.
- [ ] **Read your own diff** — one `+` line, one `−` line. *Proof:* `gh pr diff`.
- [ ] **Recover from a rejected push** (pull/rebase, then push again) without force-pushing.
- [ ] **You did not merge your own PR.**

### Ex 1.3 — Review, then merge someone else's

- [ ] **Run the three review checks** on a teammate's PR (what changed, does it match what it says, is anything unrelated included) and ask one real question.
- [ ] **Merge a teammate's PR** (`gh pr merge`) only after the checks pass.
- [ ] **Pull** the merged result into your own clone. *Proof:* `git pull` brings the new row; `grep -n "^| [0-9] |" README.md` shows ≥ 2 filled rows.
- [ ] **Your own PR was merged by somebody else.** *Proof:* `gh pr list --state merged`.

### Ex 1.4 — Demand the command

- [ ] **Do not trust an AI answer about the repo** — ask for the command that produces it, then run it yourself.
- [ ] **Count tracked files yourself.** *Proof:* `git ls-files | wc -l` equals the number you wrote.
- [ ] **Write one honest line in `JOURNAL.md`** (what the agent claimed, what the command showed) and put it in a pull request. *Proof:* `gh pr status`.

---

## Chapter 2 — Build the environment · find the three gaps (`buoi-02`)

### Ex 2.1 — Follow the README, meet a real error

- [ ] **Run the install command from the README** and **read the error** instead of retrying. *Proof:* you can quote the last line of the error.
- [ ] **Answer the three questions in order:** what does the command do · why did it fail here · what is the smallest correct fix.
- [ ] **Explain what a virtual environment is** and why we use one.
- [ ] **Create and activate a virtual environment.** *Proof:* the prompt shows `(.venv)`; `which python` points inside `.venv`.
- [ ] **Install from `requirements.txt`** (there is no `pyproject.toml` — a deliberate gap in the docs). *Proof:* `python -c "import fastapi; print(fastapi.__version__)"` prints a version.
- [ ] **Stop and ask when the agent wants to do something you do not understand** (step 4: stop).
- [ ] **Write the three-line journal entry.** *Proof:* `grep -c . JOURNAL.md`.

### Ex 2.2 — `.env`, and the clean-status lie

- [ ] **Create `.env` from the example** and keep real values out of chat, code and git.
- [ ] **Show that `.env` is invisible to git.** *Proof:* `git check-ignore -v .env` prints a line; `git status --short` does not list `.env`.
- [ ] **Understand why `git status` cannot prove a file is tracked** — check with `git ls-files` instead. *Proof:* `git ls-files | grep data` lists the 4 tracked data files.
- [ ] **Read the `AI_LOG_SERVER` block** in the environment settings and say what it controls.

### Ex 2.3 — Server, Swagger, hook

- [ ] **Start the server** (`make run` or `uvicorn src.main:app --reload`). *Proof:* `curl -s localhost:8000/health` returns `{"status":"ok", …}`.
- [ ] **Open Swagger UI** at `/docs` and **execute at least one endpoint** there.
- [ ] **Install your own Git hook** (pre-push) — nobody can do this for you. *Proof:* `ls -a .git/hooks/ | grep pre-push` on **your** machine.
- [ ] **Explain why a hook lives in `.git/hooks/` and is not shared by `git push`.**

### Ex 2.4 — Make the agent cite, then demand a command

- [ ] **Ask the agent to cite its source** (file + section) and **open the cited file** to confirm the quote.
- [ ] **Demand the command behind a number** and run it. *Proof:* `git ls-files | wc -l` matches the number in your journal line.
- [ ] **Write the journal line** with what you verified, not what the agent said.

### Ex 2.5 — Turn the tests green

- [ ] **Run the tests and read the failure.** *Proof:* `make test` shows **2 passed, 3 errors** before the fix.
- [ ] **Diagnose before editing:** the agent must explain the cause (missing `asyncio_mode`) before it changes any file.
- [ ] **Add `pytest.ini` yourself** with the right setting. *Proof:* `make test` shows **5 passed**.
- [ ] **Understand the CI trap:** CI runs only for pull requests into `main`, not into `develop`.
- [ ] **Check a CI run.** *Proof:* `gh run list --limit 3` shows a successful run after the merge.
- [ ] **Write the journal line about the CI trap.**
- [ ] **Know the safe undo moves** (restore a file, undo the last commit) and when *not* to use `--force`, `reset --hard`, `--no-verify`.

### Cross-exercise — swap roles (Chapters 1 and 2)

- [ ] **Walk a teammate through a task using only the three agreed sentences** — you read, you do not improvise.
- [ ] **As the second person, do the three things asked** (verify, run, write it down) and report the result.

---

## Chapter 3 — System design: the 5-block architecture (`buoi-03_vi`)

### 3 · Ex 1.1 — 5-block map and stack

**A · The 5-block architecture** (slides 3–8)

- [ ] **Name the five blocks and give each one's job:** Front-End, Back-End, AI Agent, Database, DevOps.
- [ ] **Explain the restaurant analogy** (slide 4) and map it to the blocks.
- [ ] **Describe what flows between the blocks** (HTTP + JSON, task/result, prompt/tokens) and **where the two roles enter** (student, lecturer).
- [ ] **Explain why the role check belongs on the server**, not in the UI. *Proof:* you can answer "what happens if someone calls the API with `curl`?"
- [ ] **Place a requirement in the right block** — e.g. "the server refuses approve from a student → 403" is Back-End; "`PENDING` status" is Database + Back-End.
- [ ] **Place Ex 1.1 in the software development life cycle** (planning → design → code; testing, deploy, maintain come later) — slide 8.
- [ ] **Choose one technology per block with a reason that cites `de-bai.md`** (not "it is popular"). *Proof:* every row of the table in `docs/systems/ARCHITECTURE_5BLOCK.md` names a `de-bai.md` section.
- [ ] **Say what you left out and why** (no LMS, no multi-agent, no paid vector DB, no essay grading — *Phạm vi cố tình loại khỏi đề*).
- [ ] **Draw the block diagram in Mermaid** at overview level only (no endpoints, no table columns). *Proof:* `grep -c '```mermaid' docs/systems/ARCHITECTURE_5BLOCK.md` ≥ 1.
- [ ] **Hand-check the whole file:** `grep -cE '^\| *(Front-End|Back-End|AI Agent|Database|DevOps) *\|' docs/systems/ARCHITECTURE_5BLOCK.md` prints **5**.

**B · Claude Code — memory, skills, hooks**

- [ ] **Tell the three apart and pick the right one:** preference → `CLAUDE.md` · repeated procedure → skill · must never break → hook.
- [ ] **CLAUDE.md — write it, do not just generate it.**
  - [ ] Run `/init` and **review the diff**, keeping the course rules.
  - [ ] Record the project's main information (tasks, input, output) in an `MT-01` section with a `de-bai.md` citation per line.
  - [ ] Apply the test "if this line were deleted, would Claude make a mistake?" and **delete lines that fail it**.
  - [ ] Put in the team's own decisions, hard rules and gotchas; **leave out** secrets, whole documents and vague advice.
  - *Proof:* `grep -c 'MT-01' CLAUDE.md` ≥ 1.
- [ ] **Skill — create and use two.**
  - [ ] Explain a skill's anatomy: `.claude/skills/<name>/SKILL.md`, a `name`, a `description` that starts with "Use when …", then steps.
  - [ ] **Create `tech-matching`** from the prompt in Exercise 1.1 section B (documents/requirements/input/output/resources → top *k* technologies with benefit, cost, source). Use it for step 4; you choose, Claude does not.
  - [ ] **Create `learn-by-keywords`** (keywords → introduction, background, main theories, applications, example, official link). Use it on one keyword list.
  - [ ] **Read each skill before saving it** — a skill is instructions Claude will follow later.
  - *Proof:* `ls .claude/skills/{tech-matching,learn-by-keywords}/SKILL.md` lists both; `grep -c '^description: Use when' .claude/skills/*/SKILL.md` prints 1 per file.
- [ ] **Hook — add one without breaking the existing ones.**
  - [ ] Explain events and matchers (`PreToolUse`, `PostToolUse`, `Stop`, `UserPromptSubmit`) and what **exit code 2** does.
  - [ ] State that a hook guards **Claude's tool calls**, not what you type yourself.
  - [ ] **Add** `protect_data.py` (block edits to `data/`) to `.claude/settings.json` — add, never replace; keep the three logging hooks.
  - [ ] **Test it with a fake event** before trusting it.
  - *Proof:* `python -c "import json; json.load(open('.claude/settings.json'))"` has no error; `grep -c 'log_hook' .claude/settings.json` prints **3**; the `data/plo.md` test exits `2` and the `docs/x.md` test exits `0`.
- [ ] **Use plan mode** (`Shift+Tab`) for the diagram, and keep context small (`/context`, `/compact`, `/clear`).
- [ ] **Do the manual parts yourself:** API keys in `.env` (never in chat), choose technologies as a team, read every hook command and skill file before enabling.

**C · Self-study outcome**

- [ ] **Look up the Exercise 1.1 keywords** (layered architecture, C4, Mermaid, tech-stack trade-offs, ADR, CLAUDE.md, Agent Skills, hooks, plan mode) — use `learn-by-keywords`, then **open one official link** and compare it with the summary.

---

## Sign-off

| | Chapter 1 | Chapter 2 | Chapter 3 (Ex 1.1) |
|---|---|---|---|
| All boxes ticked | ☐ | ☐ | ☐ |
| Mentor spot-check (one *Proof* run live) | ☐ | ☐ | ☐ |

*Chapter 3 Exercises 1.2 – 1.4 (front-end, back-end, agent) are not in this checklist yet — add them the same way when those sessions are taught.*
