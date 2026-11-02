from __future__ import annotations

import json
import re
from pathlib import Path


index = json.loads(Path("tmp/personalakte-text/index.json").read_text(encoding="utf-8"))
ocr_root = Path("tmp/contract-ocr-text")
sections: list[str] = []
summary: list[dict] = []
needle = re.compile(
    r"anschrift|wohnhaft|straße|strasse|straße|arbeitszeit|stunden|vollzeit|teilzeit|geringf|"
    r"werkstudent|werkvertrag|werksvertrag|zuschl|vergütung|vergutung|lohn|gehalt|brutto|netto",
    re.I,
)

for item in index:
    if item.get("error"):
        continue
    text_path = Path(item["textFile"])
    ocr_path = ocr_root / text_path.name
    selected = ocr_path if ocr_path.exists() else text_path
    text = selected.read_text(encoding="utf-8", errors="replace").replace("\x00", "")
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.splitlines()]
    lines = [line for line in lines if line]
    hits: list[dict] = []
    for i, line in enumerate(lines):
        if needle.search(line):
            lo = max(0, i - 2)
            hi = min(len(lines), i + 4)
            block = "\n".join(lines[lo:hi])
            if not hits or block != hits[-1]["text"]:
                hits.append({"line": i + 1, "text": block})
    first = "\n".join(lines[:35])
    sections.append(f"\n{'=' * 90}\n{Path(item['file']).name}\nSOURCE {selected}\n{'-' * 90}\nFIRST LINES\n{first}\n\nKEYWORD CONTEXTS\n")
    for hit in hits[:30]:
        sections.append(f"\n[{hit['line']}]\n{hit['text']}\n")
    flat = " ".join(lines)
    compact = lambda value: re.sub(r"\s+", " ", value).strip()
    def candidates(pattern: str, limit: int = 8) -> list[str]:
        found: list[str] = []
        for match in re.finditer(pattern, flat, re.I):
            value = compact(match.group(0))
            if value not in found:
                found.append(value)
            if len(found) >= limit:
                break
        return found
    summary.append({
        "file": item["file"], "source": str(selected), "lines": len(lines),
        "postal": candidates(r".{0,90}\b\d{5}\s+[A-ZÄÖÜ][A-Za-zÄÖÜäöüß\- ]{2,45}.{0,50}"),
        "hours": candidates(r".{0,100}\b\d+(?:[.,]\d+)?\s*(?:Stunden|Std\.?)(?:\s*(?:pro|je|im|monat|wöchentlich|woche))?.{0,120}"),
        "money": candidates(r".{0,120}\b\d+(?:[.,]\d{1,2})?\s*(?:EUR|Euro|€).{0,120}"),
        "surcharges": candidates(r".{0,140}(?:Zuschl(?:ag|äge|aege)|Nachtarbeit|Sonntagsarbeit|Feiertagsarbeit|Mehrarbeit).{0,180}"),
        "contract": candidates(r".{0,80}(?:geringfügig(?:\w+)?|Teilzeit|Vollzeit|Werkstudent|Geschäftsführer|Werkvertrag|Werksvertrag).{0,120}"),
        "hits": hits,
    })

Path("tmp/contract-snippets.txt").write_text("".join(sections), encoding="utf-8")
Path("tmp/contract-snippets.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({"contracts": len(summary), "report": "tmp/contract-snippets.txt"}))
