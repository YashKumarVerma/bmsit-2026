# Session 01 · Beyond AI Coding
Self-contained: code, data, tests and requirements for this session only. All campus data is fictional.

- `present.html`: slide deck with presenter notes
- `technical.html`: prerequisites, libraries, code walkthrough

## Setup (Python 3.11 or 3.12)
```bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
```
Windows: see [`../SETUP_WINDOWS.md`](../SETUP_WINDOWS.md) for PowerShell/cmd commands and fixes.

A `.venv` may already exist here from the trainer laptop. Students should create their own.

## Run (from this folder)
```bash
python -m sessions.s01_coding_agent
```
For the live demo, copy `docs/registration_starter.py` to a scratch file and give a coding agent the prompt in `docs/CODING_AGENT_PROMPT.md`. Compare its result with `campusiq/registration.py`.

No online extras needed for this session.
