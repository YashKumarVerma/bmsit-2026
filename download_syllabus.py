#!/usr/bin/env python3
"""Download every syllabus/scheme PDF linked from https://bmsit.ac.in/autonomous.php.

Usage: python3 download_syllabus.py [out_dir]   (default: ./syllabus)
Keeps the site's batch folders, e.g. syllabus/2025-batch/2025 Scheme & Syllabus.pdf
"""
import html, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BASE = "https://bmsit.ac.in/"
PAGE = BASE + "autonomous.php"  # every dept page's "Syllabus" link points here
PREFIX = "img/pdf/autonomous/"
UA = {"User-Agent": "Mozilla/5.0"}
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "syllabus").resolve()


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def fetch(rel):
    dest = (OUT / rel[len(PREFIX):]).resolve()
    if not dest.is_relative_to(OUT):  # trust boundary: no path traversal from scraped hrefs
        return f"SKIP {rel}"
    if dest.exists() and dest.stat().st_size:
        return f"have {rel}"
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        data = get(BASE + urllib.parse.quote(rel))
        if not data.startswith(b"%PDF"):
            return f"FAIL {rel} (not a PDF)"
        dest.write_bytes(data)
        return f"ok   {rel}"
    except Exception as e:
        return f"FAIL {rel} ({e})"


hrefs = re.findall(r'href="([^"]+\.pdf)"', get(PAGE).decode("utf-8", "replace"), re.I)
links = sorted({html.unescape(h) for h in hrefs if html.unescape(h).startswith(PREFIX)})
print(f"{len(links)} PDFs -> {OUT}")
with ThreadPoolExecutor(8) as pool:
    results = list(pool.map(fetch, links))
for r in results:
    print(r)
fails = [r for r in results if r.startswith("FAIL")]
print(f"done: {len(links) - len(fails)} ok, {len(fails)} failed")
sys.exit(1 if fails else 0)
