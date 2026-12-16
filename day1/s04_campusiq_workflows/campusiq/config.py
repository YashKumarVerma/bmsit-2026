import os
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
try:
    from dotenv import load_dotenv
    load_dotenv(ROOT / '.env')
except ImportError:
    pass

def mode():
    value = os.getenv('CAMPUS_MODE', 'offline').lower()
    if value not in ('offline', 'online'):
        raise ValueError('CAMPUS_MODE must be offline or online')
    return value

def model():
    from langchain_groq import ChatGroq
    if not os.getenv('GROQ_API_KEY') or not os.getenv('LLM_MODEL'):
        raise ValueError('Set GROQ_API_KEY and LLM_MODEL in .env')
    return ChatGroq(model=os.environ['LLM_MODEL'], temperature=0, timeout=30, max_retries=1)
