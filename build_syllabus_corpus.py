#!/usr/bin/env python3
"""Extract text from syllabus/**/*.pdf into syllabus/corpus.jsonl.gz, one line per page.

Usage: python3 build_syllabus_corpus.py   (needs pypdf)
Each line: {"batch": "2025-batch", "file": "3cse.pdf", "page": 12, "text": "..."}
"""
import gzip, json, logging, re
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).parent / "syllabus"
OUT = ROOT / "corpus.jsonl.gz"
MIN_CHARS = 50  # ponytail: scanned pages have no text layer and are skipped; add OCR if they matter


def extract(path):
    logging.disable(logging.CRITICAL)
    rows = []
    for i, page in enumerate(PdfReader(path).pages, 1):
        text = re.sub(r"[ \t]+", " ", page.extract_text() or "")
        text = re.sub(r"\n\s*\n+", "\n", text).strip()
        if len(text) >= MIN_CHARS:
            rows.append({"batch": path.parent.name, "file": path.name, "page": i, "text": text})
    return rows


if __name__ == "__main__":
    files = sorted(ROOT.rglob("*.pdf"))
    with ProcessPoolExecutor() as ex, gzip.open(OUT, "wt", encoding="utf-8") as f:
        n = 0
        for rows in ex.map(extract, files):
            for r in rows:
                f.write(json.dumps(r) + "\n")
            n += len(rows)
    print(f"{len(files)} PDFs -> {n} pages with text -> {OUT}")
