# CampusIQ — Day 1 hands-on workshop
Six labs aligned with the Day 1 presentation and syllabus. All campus information is fictional. Python 3.11 recommended (3.12 also reasonable); Windows PowerShell commands below. Run from this folder, not from sessions/. No actual campus services are contacted.

## 1. Setup (Windows)
Install Python and VS Code; extract the ZIP. Open the CampusIQ_Day1 folder in VS Code, then Terminal > New Terminal.

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```
If `py` is missing, use `python -m venv .venv` with a suitable Python installation. The commands use the virtual environment interpreter directly, so PowerShell activation is unnecessary. Optionally activate with `.\.venv\Scripts\Activate.ps1` if permitted, then use `python` instead of the full path in every command below.
macOS/Linux: `python3 -m venv .venv`, `source .venv/bin/activate`, `python -m pip install -r requirements.txt`, `cp .env.example .env`.

## 2. Execute sessions in order
Commands below assume activation; otherwise replace `python` with `.\.venv\Scripts\python.exe` on Windows.

| Session | Time | Command | Expected outcome |
|---|---|---|---|
| 1 | 9:30–10:00 | `python -m sessions.s01_coding_agent` | Valid registration and expected validation error |
| 2 | 10:00–10:50 | `python -m sessions.s02_rag "What is the attendance requirement?"` | Retrieved evidence including 75 percent attendance |
| 3 | 11:00–12:00 | `python -m sessions.s03_agent --course AI --marks 72` | Eligible, pending draft |
| 4 | 12:00–12:50 | `python -m sessions.s04_workflow` | Q&A, course resources and support workflow |
| 5 | 2:00–3:00 | `python -m sessions.s05_multi_agent` | Research, coding, testing proposals |
| 6 | 3:00–4:00 | `python -m sessions.s06_challenge` | Scholarship boundary and invalid input examples |

Start integrated UI: `python -m streamlit run app.py`. Open the local URL shown in the terminal (usually http://localhost:8501). Stop with Ctrl+C. Choose a workflow in the sidebar. For support, choose AI and 72 marks, click Check and draft, then Approve demo ticket or Reject. Approval generates only an in-memory simulated ID; no persistent ticket database. The CLI `--approve` flag explicitly approves the deterministic draft, not a model-generated draft.

## 3. Enable actual AI (recommended for sessions 2–5)
Offline mode uses keyword retrieval and deterministic functions; it is not a semantic RAG or autonomous model-driven agent. Install optional dependencies BEFORE class:

```bash
python -m pip install -r requirements-ai.txt
```
Create an API key at https://console.groq.com/keys and select a currently available tool-calling chat model from https://console.groq.com/docs/models. Edit `.env` locally:

```dotenv
CAMPUS_MODE=online
GROQ_API_KEY=your_actual_key
LLM_MODEL=your_current_tool_calling_model_id
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
```
Do not commit `.env`. Restart Streamlit or rerun the session commands. The first retrieval downloads the Hugging Face embedding model and builds an in-memory FAISS index; subsequent queries in that process reuse it. Internet and API access are required; model availability and rate limits depend on your provider. No model ID is hardcoded because access varies. Online mode sends retrieved sample passages and user prompts to Groq. Use synthetic data only.

## 4. Testing and exercises
`python -m unittest discover -s tests -v`
Run the tests after changes. See docs/LAB_GUIDE.md for session tasks. Offline tests check business rules and document ingestion; they do not establish online model quality. Restart the application after editing documents to rebuild cached index.

## 5. Troubleshooting
- ModuleNotFoundError: install the appropriate requirements with the same interpreter that runs the app.
- FAISS/Torch installation errors: use 64-bit Python 3.11, upgrade pip, check platform wheel availability. Offline mode remains usable.
- 401/403: verify API key and model permissions. 429: respect provider limits, reduce concurrent requests or use offline mode.
- Model does not support tools: select a currently supported tool-calling model.
- PDF returns empty text: scanned files need OCR outside this lab; supplied PDF is text-based.
- Unknown queries: keyword matching and vector distance thresholds are teaching heuristics, not reliable hallucination prevention. Inspect passages and test paraphrases and adversarial questions. Never treat model answers as official policy.
- Streamlit port busy: `python -m streamlit run app.py --server.port 8502`.

## 6. Implementation notes
LangChain v1 create_agent, Groq chat, Hugging Face embeddings and FAISS in online mode. The multi-agent lab is sequential role-prompt orchestration, not an autonomous multi-agent framework. Model-generated code is never executed automatically. The app deliberately separates LLM drafts from host-controlled approval. Dependencies are compatibility ranges, not a verified lockfile. Once your online setup succeeds, save the environment with `python -m pip freeze > requirements-lock.txt` for your class.

Documentation: https://docs.langchain.com/oss/python/langchain/agents ; https://docs.langchain.com/oss/python/integrations/vectorstores/faiss ; https://docs.langchain.com/oss/python/integrations/embeddings/huggingface ; https://docs.streamlit.io/ .
