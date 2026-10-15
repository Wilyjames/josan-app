from __future__ import annotations
import json
import re
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFont
import pdfplumber

ROOT=Path(__file__).resolve().parents[2]
WORK=ROOT/"tmp/pdfs/josan-soll"
OUT=ROOT/"output/josan-banc-5-ma"
target=OUT/"01-SOLL-JOSAN-5-MA-144-ETAPES.pdf"
issues=[]
page_stats=[]
case_pages={}
with pdfplumber.open(target) as doc:
    for n,page in enumerate(doc.pages,1):
        words=page.extract_words()
        text=page.extract_text() or ""
        body=[w for w in words if 43<float(w["top"])<page.height-43]
        bad=[w for w in body if float(w["x0"])<39 or float(w["x1"])>page.width-39]
        for w in bad:
            issues.append({"page":n,"kind":"horizontal_bounds","word":w["text"],"x0":w["x0"],"x1":w["x1"]})
        if not body: issues.append({"page":n,"kind":"empty_body"})
        if "\ufffd" in text or "\u25a0" in text:
            issues.append({"page":n,"kind":"replacement_or_square_glyph"})
        matches=re.findall(r"(?m)^(S\d{3})\s",text)
        for case in matches: case_pages.setdefault(case,[]).append(n)
        page_stats.append({"page":n,"body_word_count":len(body),"bottom":max((float(w["bottom"]) for w in body),default=0)})
    count=len(doc.pages)
missing=[f"S{i:03d}" for i in range(1,145) if f"S{i:03d}" not in case_pages]
if missing: issues.append({"kind":"missing_case_titles","cases":missing})
report={"schema":"josan-plan-layout-qa-v1","pdf_pages":count,"case_titles_present":len(case_pages),"issues":issues,
    "all_cases_present":not missing,"page_stats":page_stats,
    "scope":"contrôle du PDF et de ses données ; aucune exécution de Josan"}
(WORK/"layout-qa.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")

def sheets(prefix,stem,limit=None):
    paths=sorted(WORK.glob(prefix+"-*.png"))
    paths=[p for p in paths if re.fullmatch(prefix+r"-\d+\.png",p.name)]
    if limit is not None:
        paths=[p for p in paths if int(p.stem.split("-")[-1])<=limit]
    font=ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf",12)
    for start in range(0,len(paths),16):
        chunk=paths[start:start+16]
        canvas=Image.new("RGB",(4*215,4*322),"#dbe4e9")
        draw=ImageDraw.Draw(canvas)
        for j,path in enumerate(chunk):
            im=Image.open(path).convert("RGB")
            im.thumbnail((201,289))
            x=(j%4)*215+7
            y=(j//4)*322+20
            canvas.paste(im,(x+(201-im.width)//2,y))
            draw.text((x,y-16),path.stem,fill="black",font=font)
        canvas.save(WORK/f"{stem}-{start//16+1:02d}.jpg",quality=90)
    return len(paths)

source_images=sheets("source","contact-source")
plan_images=sheets("plan","contact-plan",count)
print(json.dumps({"pages":count,"titles":len(case_pages),"issues":issues[:20],"issue_count":len(issues),"source_images":source_images,"plan_images":plan_images},ensure_ascii=False))
