# Session 02 · RAG Knowledge Assistant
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
python -m sessions.s02_rag "What is the attendance requirement?"
python -m sessions.s02_rag "How many classes can I skip?"
python -m sessions.s02_rag "What is the hostel fee?"
```
`campusiq_day1_demos.ipynb` is the live demo notebook (sections 1–8). It runs in Google Colab with no setup, or locally after installing `requirements-ai.txt`.

## Online mode (real LLM + embeddings)
```bash
python -m pip install -r requirements-ai.txt
cp .env.example .env   # set CAMPUS_MODE=online, GROQ_API_KEY, LLM_MODEL
```
Large download (PyTorch). Install the day before. Never commit `.env`.

## No setup? Use Colab
Step-by-step student notebook: https://colab.research.google.com/github/YashKumarVerma/bmsit-2026/blob/main/day1/notebooks/campusiq_rag_colab.ipynb
Cell-by-cell explanation with diagrams: `../notebooks/rag_notebook_guide.html`
