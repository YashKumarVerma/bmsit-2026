# Windows setup

For students on Windows 10/11. Takes about 10 minutes, plus the download time for online mode. Every session folder (`s01_…` to `s06_…`) is set up the same way, separately.

> **Can't get it running? Use Google Colab instead, no install needed:** open https://colab.research.google.com/github/YashKumarVerma/bmsit-2026/blob/main/day1/notebooks/campusiq_rag_colab.ipynb, sign in with Google, and run the cells top to bottom. It's the full RAG pipeline from Session 2.

## 1. Install Python 3.12 (once)

Download it from https://www.python.org/downloads/windows/ and pick **Python 3.12.x, Windows installer (64-bit)**.

- On the first installer screen, tick **"Add python.exe to PATH"**, then choose Install Now.
- Or run this in PowerShell: `winget install Python.Python.3.12`

Check it worked in a **new** terminal:

```powershell
py -3.12 --version        # Python 3.12.x
```

> Use 3.11 or 3.12. Python 3.13+ may not have prebuilt wheels for every library yet.
> If `python` opens the Microsoft Store, turn it off: Settings → Apps → Advanced app settings → App execution aliases → switch off both "python" entries. Or just use `py` everywhere.

## 2. Get the code

- **With git:** `git clone https://github.com/YashKumarVerma/bmsit-2026.git`
- **Without git:** on the GitHub page, Code → Download ZIP, then right-click → Extract All.

Put it in a short path that isn't synced by OneDrive, like `C:\work\bmsit-2026`. OneDrive's Desktop/Documents folders and long paths both break venvs.

## 3. Set up one session folder

### PowerShell (default in VS Code and Windows Terminal)

```powershell
cd C:\work\bmsit-2026\day1\s02_rag_assistant
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
copy .env.example .env
python -m unittest discover -s tests -v
```

If activation fails with *"running scripts is disabled on this system"*, run this once and try again:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### Command Prompt (cmd)

```bat
cd C:\work\bmsit-2026\day1\s02_rag_assistant
py -3.12 -m venv .venv
.venv\Scripts\activate.bat
python -m pip install -r requirements.txt
copy .env.example .env
python -m unittest discover -s tests -v
```

When the venv is active, the prompt starts with `(.venv)`. Every command below assumes that.

## 4. Run the demos

Use the same commands as on macOS. Run them from inside the session folder and always use `python -m`:

```powershell
python -m sessions.s02_rag "How many classes can I skip?"
python -m sessions.s03_agent --course AI --marks 72
python -m streamlit run app.py          # s04, s06 → http://localhost:8501
```

The first time Streamlit runs, Windows Firewall may show a dialog. Click **Allow** (private networks are enough).

## 5. Online mode (optional, s02–s06: real embeddings + LLM)

```powershell
python -m pip install -r requirements-ai.txt     # ~1 GB (PyTorch), do it at home
notepad .env
```

In `.env` set:

```
CAMPUS_MODE=online
GROQ_API_KEY=gsk_...          # from https://console.groq.com/keys
LLM_MODEL=<model id from https://console.groq.com/docs/models>
```

To switch modes for a single command without editing `.env`:

```powershell
$env:CAMPUS_MODE="offline"; python -m sessions.s02_rag "How many classes can I skip?"   # PowerShell
set CAMPUS_MODE=offline && python -m sessions.s02_rag "How many classes can I skip?"     # cmd
```

In PowerShell `$env:` lasts until you close the terminal. Run `Remove-Item Env:CAMPUS_MODE` to go back to what `.env` says.

Never share or commit `.env`. It holds your key.

## 6. VS Code

1. Open the **session folder**, not the whole repo (File → Open Folder → `day1\s02_rag_assistant`).
2. `Ctrl+Shift+P` → "Python: Select Interpreter" → `.\.venv\Scripts\python.exe`.
3. New terminals then activate the venv automatically.
4. For the notebook (s02, s03): open `campusiq_day1_demos.ipynb` and pick the `.venv` kernel. It needs `requirements-ai.txt`. Or upload it to Google Colab, which needs no setup at all.

## Troubleshooting

| Error | Fix |
|---|---|
| `'python' is not recognized` / Store opens | Use `py -3.12`, or reinstall with "Add to PATH" ticked, then open a new terminal |
| `running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `ModuleNotFoundError: No module named 'campusiq'` | You're not in the session folder, or ran `python sessions\x.py`. `cd` into the folder and use `python -m sessions.x` |
| `ModuleNotFoundError: langchain_…` / `faiss` / `torch` | Venv not active (no `(.venv)`), or `requirements-ai.txt` not installed |
| `OSError: [WinError 126]` … `fbgemm.dll` / `c10.dll` when importing torch | Install the Microsoft Visual C++ Redistributable (x64): https://aka.ms/vs/17/release/vc_redist.x64.exe, then reopen the terminal |
| `OSError: [Errno 2]` / path too long during pip install | Move the repo to a short path like `C:\work\`, or enable long paths: run `reg add HKLM\SYSTEM\CurrentControlSet\Control\FileSystem /v LongPathsEnabled /t REG_DWORD /d 1 /f` in an admin terminal |
| pip install very slow / times out on college Wi-Fi | Install `requirements-ai.txt` at home, or use a phone hotspot. Offline mode needs only `requirements.txt` (small) |
| `ValueError: Set GROQ_API_KEY and LLM_MODEL in .env` | Online mode without a key: fill `.env`, or set `CAMPUS_MODE=offline` |
| `UnicodeDecodeError` reading a file | Run `set PYTHONUTF8=1` (cmd) or `$env:PYTHONUTF8=1` (PowerShell) and retry |
| Port 8501 in use | `python -m streamlit run app.py --server.port 8502` |
| Streamlit page doesn't open | Open http://localhost:8501 manually in the browser |
