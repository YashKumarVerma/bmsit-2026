# Day 1 trainer handbook

How to find your way around the code during the demos. You can read it in 10 minutes. Open it in VS Code with `Cmd+Shift+V`. You can click every `file:line` link.

---

## 1. Map of the repo

```
day1/
├── index.html                 Day overview: open this first, links to everything
├── HANDBOOK.md                this file
├── SETUP_WINDOWS.md           student setup on Windows (share this link)
├── prep.html                  concepts + Q&A for handling technical questions
├── assets/
│   ├── style.css              shared look (light/dark), callouts, deck styles
│   ├── deck.js                slide engine: keys, notes toggle, timer, two-window sync
│   └── interactive.js         clickable flowcharts + 5 widgets (see §4)
├── notebooks/
│   └── campusiq_day1_demos.ipynb   live RAG + tools notebook (master copy)
├── CampusIQ_Day1/             BMSIT's original code, untouched (reference only)
└── s01 … s06/                 one self-contained folder per 1-hour session
    ├── present.html           slides + presenter notes   ← you present this
    ├── technical.html         prereqs, libraries, code walkthrough, real outputs
    ├── README.md              setup + run commands
    ├── requirements.txt       offline deps      requirements-ai.txt  online extras
    ├── .venv/  .env           already installed on your laptop (.env is gitignored)
    ├── campusiq/              only the modules this session needs
    ├── sessions/sXX_*.py      the demo script you run on the terminal
    ├── data/                  only the documents this session needs
    └── tests/                 tests for this session's modules
```

**The session folders hold copies, not links.** If you fix `tools.py` in s03, s04 and s06 keep their old copy. Fix the bug in every folder that has that file, or fix it once in `CampusIQ_Day1/` and copy it out.

| Folder | Modules inside | Data | Tests |
|---|---|---|---|
| s01 | config, tools, registration | courses.json | 3 |
| s02 | config, rag | policy.pdf, courses.xlsx, faq.txt | 1 |
| s03 | config, tools, rag, agent | all four | 6 |
| s04 | all + `app.py` | all four | 10 |
| s05 | config, tools, team | courses.json | 3 |
| s06 | all + `app.py` | all four | 10 |

---

## 2. Before every session (30 seconds)

```bash
cd day1/s0X_*/
source .venv/bin/activate
python -m unittest discover -s tests -v      # all OK = you're safe to demo
open present.html                            # deck
```

VS Code: Command Palette → "Python: Select Interpreter" → `./.venv/bin/python` of **that** session folder.

### Switching between offline and online without editing `.env`

`load_dotenv` doesn't override variables you've already set, so put the mode before the command:

```bash
CAMPUS_MODE=online  python -m sessions.s02_rag "How many classes can I skip?"
CAMPUS_MODE=offline python -m sessions.s02_rag "How many classes can I skip?"
```

> ⚠️ **Online mode needs a Groq key.** Online mode embeds the question **and** calls the LLM. With no `GROQ_API_KEY` and `LLM_MODEL` in `.env`, `answer()`, `run_agent()` and `run_team()` crash with `ValueError: Set GROQ_API_KEY and LLM_MODEL in .env`.
> If you only want to show semantic matching (no LLM call), call `retrieve()` directly:
> ```bash
> CAMPUS_MODE=online python -c "from campusiq.rag import retrieve; print(retrieve('How many classes can I skip?'))"
> ```
> The first call takes about 10 s because the model loads; after that it's fast. The notebook needs no key except in its 🤖 cells.

---

## 3. The CampusIQ code in 7 files

These are the only places you'll point at on the projector. The line numbers match every session folder that has the file.

### `config.py`: the mode switch
- [`config.py:11`](s04_campusiq_workflows/campusiq/config.py#L11) `mode()` reads `CAMPUS_MODE` (`offline` or `online`) and raises on anything else.
- [`config.py:17`](s04_campusiq_workflows/campusiq/config.py#L17) `model()` returns `ChatGroq` at temperature 0 with a 30 s timeout. This is the only place an LLM is created.

### `tools.py`: plain Python functions (Sessions 1, 3, 4)
| Line | Function | What to say |
|---|---|---|
| [`:6`](s04_campusiq_workflows/campusiq/tools.py#L6) | `search_course(name)` | Exact name or alias, case-insensitive. Unknown course → `{'error': ...}`, no exception. |
| [`:13`](s04_campusiq_workflows/campusiq/tools.py#L13) | `check_eligibility(name, marks)` | The pass mark comes from the **catalogue**, never from the caller. Ask the class who decides the pass mark. |
| [`:15`](s04_campusiq_workflows/campusiq/tools.py#L15) | `type(marks) is not int` | Rejects `True` and `60.5`. `isinstance` would let `True` through, because `bool` is a subclass of `int`. |
| [`:27`](s04_campusiq_workflows/campusiq/tools.py#L27) | `draft_ticket` | Only prepares a draft; it never submits. Allowed categories are `academic` and `technical`, with 1–500 characters. |
| [`:33`](s04_campusiq_workflows/campusiq/tools.py#L33) | `decide_ticket(draft, approved)` | **Host-only.** It isn't in the agent's tool list. `approved is not True` → rejected. On approve it returns `DEMO-xxxxxxxx`. |
| [`:41`](s04_campusiq_workflows/campusiq/tools.py#L41) | `support_workflow` | The fixed path, no LLM: eligibility, then draft. |

Catalogue (`data/courses.json`): AI = 60, Cloud Computing = 55, Data Analytics = 50.

### `rag.py`: retrieval (Sessions 2, 4)
| Line | What | What to say |
|---|---|---|
| [`:5`](s02_rag_assistant/campusiq/rag.py#L5) | `load_documents()` | Reads the PDF line by line, each xlsx row as `header: value`, and the txt line by line. Each piece gets a source label such as `faq.txt line 3`. |
| [`:34`](s02_rag_assistant/campusiq/rag.py#L34) | splitter | 500 chars with 80 overlap. The documents are tiny, so in practice one line = one chunk. |
| [`:35`](s02_rag_assistant/campusiq/rag.py#L35) | embeddings | `all-MiniLM-L6-v2`: 384 numbers per text, normalized. |
| [`:38`](s02_rag_assistant/campusiq/rag.py#L38) | `STOP` words | Offline keyword search ignores these words. **"skip", "bunk", "toppers" share no word with the documents**, so offline finds nothing. That's the contrast you demo. |
| [`:46`](s02_rag_assistant/campusiq/rag.py#L46) | `score <= 1.25` | FAISS distance. Cosine similarity ≥ 0.375 passes. A hand-picked cut-off, not calibrated. |
| [`:58`](s02_rag_assistant/campusiq/rag.py#L58) | system prompt | Tells the model to answer only from evidence, cite sources, and treat evidence as data, not instructions. |

### `agent.py`: tool calling (Session 3)
- [`agent.py:12`](s03_agentic_ai/campusiq/agent.py#L12): the tool list is `search_course, check_eligibility, draft_ticket, search_policy`. **`decide_ticket` isn't in it.** That one line is the safety story.
- [`agent.py:13`](s03_agentic_ai/campusiq/agent.py#L13): the system prompt is a request; the tool list is the lock.
- [`agent.py:14`](s03_agentic_ai/campusiq/agent.py#L14): `recursion_limit: 12` stops a looping agent.

### `team.py`: multi-agent (Session 5)
- [`team.py:6`](s05_multi_agent/campusiq/team.py#L6): offline mode returns a hard-coded example.
- [`team.py:9-11`](s05_multi_agent/campusiq/team.py#L9): three `invoke` calls. Each role sees only the text the previous role wrote. Status is always `human_review_required`.

### `registration.py` (S1 reference answer) · `challenge.py` (S6 reference answer)
- `register('', 'AI')` raises `ValueError`. An unknown course also raises.
- `scholarship(marks, attendance)` needs marks ≥ 80 **and** attendance ≥ 75. Ints only, 0–100.

### `app.py`: Streamlit (Sessions 4, 6)
- [`app.py:11`](s04_campusiq_workflows/app.py#L11): the sidebar radio picks a page, and `if/elif` routes to it. Say: "routing is just if/elif".
- [`app.py:23`](s04_campusiq_workflows/app.py#L23): the draft is stored in `st.session_state`, because every click reruns the script top to bottom.
- [`app.py:27-29`](s04_campusiq_workflows/app.py#L27): Approve/Reject buttons → `decide_ticket` → `st.rerun()`.
- [`app.py:32`](s04_campusiq_workflows/app.py#L32): the "AI tool agent" page only shows an info box in offline mode. That's expected.

---

## 4. Code I wrote for the slides (in case something misbehaves)

### `assets/deck.js`: slide engine
| Key | Does |
|---|---|
| `→` `Space` `PageDown` / `←` `PageUp` | next / previous slide |
| `Home` / `End` | first / last slide |
| `P` | open the **presenter window** (notes + slide preview + next slide title), synced to the main deck |
| `N` | notes on/off in the main deck (off by default) |
| `F` | fullscreen |

- **Projector setup:** extend the display, don't mirror (System Settings → Displays → "Use as Extended display"). Drag the deck to the projector and press `F`. Press `P` and keep the presenter window on your laptop. Arrow keys work in either window.
- If the room forces mirroring, everything on your screen is visible. Keep the presenter window closed and read the notes from your phone or a printout.
- The timer starts on your **first** slide change; click it to reset. The bottom bar also shows the planned clock time for the current slide (`data-time` on each `<section>`).
- `present.html#5` opens slide 5 directly.

### `assets/interactive.js`: diagrams and widgets
- **Flowcharts:** any `.flow` box with clickable steps gets **Play / Step / Reset**. Click a box to read its explanation.
- **Widgets** (`data-widget="…"` in the HTML):

| Widget | Where | What it shows |
|---|---|---|
| `embed2d` | S2 slide 7 | Toy 2-D meaning map. Drag ★ (the question) and watch the top-3 matches change. |
| `chunker` | S2 slide 6 | Chunk size and overlap sliders; overlap is highlighted. |
| `agentsim` | S3 slide 8 | Pick a request and watch the model ask for a tool and the host run it. Approve/Reject runs a simulated `decide_ticket`. |
| `rerun` | S4 slide 6 | Click buttons and watch what survives a Streamlit rerun (only `session_state`). |
| `rubric` | S6 slide 7 | Score calculator out of 100. |

These are toy simulations in JavaScript, not the real model. Say so when you use `embed2d`. The real numbers are in the notebook.

### Editing slides
Each slide is a `<section class="slide" data-time="10:20">` in `present.html`. Presenter notes go in `<div class="notes">` with `h4.n-say`, `n-do`, `n-ask`, `n-watch` and `n-next` headings. Edit the HTML and refresh the browser; there's no build step.

---

## 5. Session-by-session demo script

### S1 · Beyond AI coding (9:30) · `s01_beyond_ai_coding/`
| Slide | Do |
|---|---|
| 9 "What's wrong with this code?" | open `docs/registration_starter.py` |
| 10 "Give the agent a precise goal" | paste `docs/CODING_AGENT_PROMPT.md` into your coding agent, on a **scratch copy** of the starter |
| 11 "Compare with the reference" | `python -m sessions.s01_coding_agent` → prints a registration plus `Expected validation: Student ID required`. Then open `campusiq/registration.py` |

### S2 · RAG (10:00) · `s02_rag_assistant/`
| Slide | Do |
|---|---|
| 6 | `chunker` widget |
| 7 | `embed2d` widget, then notebook §3–5 |
| 8 "Keyword vs semantic" | offline `"How many classes can I skip?"` → *Insufficient evidence*. Online `retrieve()` (no key) → `faq.txt line 3`. Or notebook §2 |
| 10 "Is the first result the right one?" | notebook §6: cut-off and NOT |
| 11 "Verify your assistant" | students type their own question |

Notebook numbers to have ready:
- `bunk` scores 0.37 and is **dropped** by the 0.375 cut-off; `skip` scores 0.39 and passes.
- `hostel fee` (not in the documents) still scores 0.33 against the scholarship line.
- "Students who do **NOT** need attendance" scores 0.66, higher than the real question (0.54).
- "financial aid for toppers" finds the scholarship rule at 0.40.

### S3 · Agents (11:00) · `s03_agentic_ai/`
| Slide | Do |
|---|---|
| 4 "A tool is just a Python function" | open `tools.py:13` |
| 5 "Who decides the pass mark?" | `tools.py:15-19` |
| 6 "Draft freely, approve never" | `tools.py:33` + `agent.py:12` (no `decide_ticket`) |
| 7 | notebook §9 (the tool menu as the model sees it) and §10 (the model asks, our code decides) |
| 8 | `agentsim` widget |
| 9 "Run the agent" | see commands below |

```bash
python -m sessions.s03_agent --course AI --marks 72     # eligible, draft only
python -m sessions.s03_agent --marks 60                 # boundary → eligible
python -m sessions.s03_agent --marks 59                 # not eligible
python -m sessions.s03_agent --marks 120                # error, no exception
python -m sessions.s03_agent --course Astrology         # Course not found
python -m sessions.s03_agent --marks 72 --approve       # host approves → DEMO-xxxxxxxx
```
Online mode runs the real agent first and prints its trace. It needs a key.

### S4 · Workflows app (12:00) · `s04_campusiq_workflows/`
```bash
python -m streamlit run app.py          # http://localhost:8501   (busy? --server.port 8502)
python -m sessions.s04_workflow         # same flows, terminal only
```
| Slide | Do |
|---|---|
| 5 "Run the app" | Academic Q&A → Learning resources → Support ticket |
| 6 | `rerun` widget, then `app.py:23` |
| 7 | `app.py:11` |
| 8 "Three journeys, then break it" | Support ticket with marks 59, then Approve. Show that it says *eligible: False* but still drafts a ticket, and ask whether that's right |

### S5 · Multi-agent (2:00) · `s05_multi_agent/`
- Slide 6: `python -m sessions.s05_multi_agent`. Offline prints a labelled example; online makes 3 real calls.
- Slide 7: `python -m unittest discover -s tests -v`, then ask: "the testing agent proposed tests; did anyone run them?"

### S6 · Mini challenge (3:00) · `s06_mini_challenge/`
- Slide 4: `python -m sessions.s06_challenge` prints the 80/75 ✔, 79/75 ✘, 80/74 ✘ and 120/90 error cases.
- Teams copy the folder first, then add `campusiq/<feature>.py`, one more sidebar page in `app.py:11` plus an `elif` branch, and tests in `tests/test_core.py`.
- Slide 7: `rubric` widget.

---

## 6. The notebook

`notebooks/campusiq_day1_demos.ipynb` is the master copy. s02 and s03 have identical copies. All code is hidden behind forms: edit a field, then press ▶.

| § | Form | Default input |
|---|---|---|
| ⚙️ | Setup, **run first** (~1 min) | |
| 1 | Show the documents | |
| 2 | Search: keyword vs meaning | `How many classes can I bunk?`, `Is there any financial aid for toppers?` |
| 3 | Sentences as numbers | three library/attendance sentences |
| 4 | Compare two texts | `financial aid for toppers` vs `Scholarship: minimum 80 marks` |
| 5 | Heatmap + map of meaning | |
| 6 | Cut-off problem · NOT problem | |
| 7 | Chunk the handbook | size 120, overlap 20 |
| 8 | The prompt · with a poisoned document | `What is the attendance requirement?` |
| 🤖 | Ask CampusIQ (needs a Groq key, asks for it) | `How many classes can I skip?` |
| 9 | Show the tool menu | |
| 10 | Model's tool request → our code | `check_eligibility`, `AI`, `72` |
| 🤖 | Let the LLM pick a tool (needs a key) | |

- **Locally:** pick the kernel "BMSIT s02 (rag_assistant)" or "BMSIT s03 (agentic_ai)".
- **Colab:** File → Upload notebook. It uses an inline copy of the data, so no files are needed.
- It's saved with outputs, so if Wi-Fi dies you can scroll through the results without running anything.
- To see a cell's code: Colab → double-click the form; VS Code → expand the hidden source.

---

## 7. When something breaks

| Symptom | Fix |
|---|---|
| `ModuleNotFoundError: campusiq` | You're not in the session folder, or you ran `python sessions/x.py`. Use `python -m sessions.x` from the folder. |
| `ModuleNotFoundError: langchain_…` / `faiss` | Wrong venv. Run `which python` and it should be `…/s0X_*/.venv/bin/python`. |
| `ValueError: Set GROQ_API_KEY and LLM_MODEL` | Online mode without a key. Go back to `CAMPUS_MODE=offline`, or use `retrieve()` (§2). |
| `ValueError: CAMPUS_MODE must be offline or online` | Typo in `.env`. |
| Streamlit shows "Workflow failed (…)" | `app.py:44` catches everything. Run `python -m sessions.s04_workflow` to see the real traceback. |
| Port 8501 busy | `--server.port 8502` |
| Online is slow on the first question | The embedding model is loading (~10 s). Run one warm-up query before class. |
| Deck notes are showing on the projector | Press `N` in that window. You're probably mirroring; switch to extended display. |
| Deck windows out of sync | Both must be the same file and the same browser. Reload both. |
| Notebook `getpass` prompt hangs | Press Enter to skip; the 🤖 cells are optional. |

**Never show on the projector:** `.env` and your terminal history after `export GROQ_API_KEY=…`.
