# Session 04 · CampusIQ App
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
python -m streamlit run app.py
python -m sessions.s04_workflow
```
Open http://localhost:8501. Port busy? Add `--server.port 8502`.

## Online mode (real LLM + embeddings)
```bash
python -m pip install -r requirements-ai.txt
cp .env.example .env   # set CAMPUS_MODE=online, GROQ_API_KEY, LLM_MODEL
```
Large download (PyTorch). Install the day before. Never commit `.env`.
