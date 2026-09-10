from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from docx import Document
from pypdf import PdfReader


ROOT = Path(sys.argv[1])
OUTPUT = Path(sys.argv[2])


def is_contract(path: Path) -> bool:
    return bool(re.search(r"vertrag|personalfragebogen|unterlagen", path.name, re.I))


def pdf_text(path: Path) -> tuple[str, int]:
    reader = PdfReader(path)
    pages = []
    for page_no, page in enumerate(reader.pages, 1):
        try:
            text = page.extract_text() or ""
        except Exception as exc:  # corrupt/odd embedded fonts should not stop the batch
            text = f"[EXTRACTION ERROR PAGE {page_no}: {exc}]"
        pages.append(f"\n--- PAGE {page_no} ---\n{text}")
    return "".join(pages), len(reader.pages)


def docx_text(path: Path) -> tuple[str, int]:
    doc = Document(path)
    chunks: list[str] = []
    for paragraph in doc.paragraphs:
        if paragraph.text.strip():
            chunks.append(paragraph.text)
    for table_no, table in enumerate(doc.tables, 1):
        chunks.append(f"\n--- TABLE {table_no} ---")
        for row in table.rows:
            chunks.append("\t".join(cell.text for cell in row.cells))
    return "\n".join(chunks), 0


def doc_strings(path: Path) -> tuple[str, int]:
    data = path.read_bytes()
    ansi = [m.decode("cp1252", errors="ignore") for m in re.findall(rb"[ -~\x80-\xff]{5,}", data)]
    wide = [m.decode("utf-16le", errors="ignore") for m in re.findall(rb"(?:[ -~\x80-\xff]\x00){5,}", data)]
    return "\n".join(ansi + wide), 0


records = []
OUTPUT.mkdir(parents=True, exist_ok=True)
for path in sorted((p for p in ROOT.rglob("*") if p.is_file() and is_contract(p)), key=lambda p: p.name.casefold()):
    try:
        suffix = path.suffix.lower()
        if suffix == ".pdf":
            text, pages = pdf_text(path)
        elif suffix == ".docx":
            text, pages = docx_text(path)
        elif suffix == ".doc":
            text, pages = doc_strings(path)
        else:
            continue
        safe = re.sub(r"[^A-Za-z0-9._-]+", "_", path.stem).strip("_")
        text_path = OUTPUT / f"{safe}.txt"
        text_path.write_text(text, encoding="utf-8")
        records.append({
            "file": str(path),
            "textFile": str(text_path),
            "extension": suffix,
            "pages": pages,
            "characters": len(text),
            "words": len(text.split()),
        })
    except Exception as exc:
        records.append({"file": str(path), "error": str(exc)})

(OUTPUT / "index.json").write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
for record in records:
    print(json.dumps({k: record.get(k) for k in ("file", "extension", "pages", "characters", "words", "error")}, ensure_ascii=False))
