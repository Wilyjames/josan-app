#!/usr/bin/env python3
"""Josan-Cockpit-Beschreibung: PDF aus docs/COCKPIT-TEST/beschreibung.txt.

K1E-21 (Bauliste B-10, docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md):
eine neue Fassung NEBEN die alte PDF legen; die alte bleibt unverändert.

beschreibung.txt ist der Text der ursprünglichen PDF (pdftotext -layout, eine
Seite je Formfeed). Dieses Skript liest daraus Seite für Seite die Bausteine
(Kicker, Titel, Einleitung, Zwischenüberschrift, Absatz, Tabelle, Kasten,
Ablaufschritte, Inhaltsverzeichnis, Quellen) und setzt sie mit ReportLab neu,
eine Ausgabeseite je Textseite (die Seitenzahlen „NN / 32“ bleiben gültig).
Passt eine Seite nach DOC1/DOC2 nicht mehr, wird ihr Inhalt verkleinert
(KeepInFrame), nie abgeschnitten.

Aufruf: python3 pdf_aus_beschreibung.py <beschreibung.txt> <ausgabe.pdf>
Die Metadaten (Keywords) tragen „beschreibung.txt sha256=<hash>“ der Quelle.
"""
import hashlib
import re
import sys
from xml.sax.saxutils import escape

from reportlab.lib.colors import HexColor, white
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, Frame, KeepInFrame, NextPageTemplate, PageBreak,
                                PageTemplate, Paragraph, Spacer, Table, TableStyle)

FONTDIR = "/usr/share/fonts/truetype/crosextra/"
pdfmetrics.registerFont(TTFont("Carlito", FONTDIR + "Carlito-Regular.ttf"))
pdfmetrics.registerFont(TTFont("Carlito-Bold", FONTDIR + "Carlito-Bold.ttf"))
pdfmetrics.registerFont(TTFont("Carlito-Italic", FONTDIR + "Carlito-Italic.ttf"))
pdfmetrics.registerFontFamily("Carlito", normal="Carlito", bold="Carlito-Bold", italic="Carlito-Italic")

NAVY = HexColor("#0c1828")
NAVY2 = HexColor("#16304a")
GOLD = HexColor("#c9a25a")
TEAL = HexColor("#1f6b66")
LEAD = HexColor("#3c7f93")
INK = HexColor("#1d2733")
GREY = HexColor("#6b7682")
LINE = HexColor("#d5dbe1")
ROW = HexColor("#f2f5f8")
BOX = HexColor("#f7f3ea")
STEP = HexColor("#eaf0f4")

FASSUNG = "Neufassung 31.10.2026"
W, H = A4
ML, MR, MT, MB = 20 * mm, 20 * mm, 24 * mm, 24 * mm
FW, FH = W - ML - MR, H - MT - MB

S = {
    "kicker": ParagraphStyle("kicker", fontName="Carlito-Bold", fontSize=7.5, leading=10, textColor=TEAL, spaceAfter=5),
    "title": ParagraphStyle("title", fontName="Carlito", fontSize=25, leading=29, textColor=INK, spaceAfter=6),
    "lead": ParagraphStyle("lead", fontName="Carlito", fontSize=11.5, leading=15, textColor=LEAD, spaceAfter=10),
    "h": ParagraphStyle("h", fontName="Carlito-Bold", fontSize=11, leading=14, textColor=INK, spaceBefore=6, spaceAfter=2),
    "p": ParagraphStyle("p", fontName="Carlito", fontSize=9.5, leading=13, textColor=INK, spaceAfter=5, alignment=TA_LEFT),
    "pfad": ParagraphStyle("pfad", fontName="Carlito-Italic", fontSize=8.3, leading=11, textColor=GREY, spaceAfter=1),
    "th": ParagraphStyle("th", fontName="Carlito-Bold", fontSize=8.5, leading=11, textColor=white),
    "td": ParagraphStyle("td", fontName="Carlito", fontSize=8.5, leading=11.2, textColor=INK),
    "boxt": ParagraphStyle("boxt", fontName="Carlito-Bold", fontSize=9.5, leading=12.5, textColor=TEAL, spaceAfter=2),
    "boxp": ParagraphStyle("boxp", fontName="Carlito", fontSize=9.2, leading=12.5, textColor=INK),
    "stepn": ParagraphStyle("stepn", fontName="Carlito-Bold", fontSize=8, leading=10, textColor=TEAL, alignment=1),
    "stepl": ParagraphStyle("stepl", fontName="Carlito", fontSize=7.5, leading=9.5, textColor=GREY, alignment=1),
    "tocn": ParagraphStyle("tocn", fontName="Carlito", fontSize=8.8, leading=11, textColor=INK),
}

STEP_NUM = re.compile(r"^\s*(\d{2})(\s+\d{2})+\s*$")
TOC = re.compile(r"^(\d{2})\s+(.+?)\s{3,}(\d{2})\s+(.+)$")


def esc(t):
    return escape(t)


def parse(text):
    """Seiten aus dem Formfeed-Text: Kopf und Fuß werden erkannt und getrennt."""
    out = []
    for raw in text.split("\f"):
        lines = raw.split("\n")
        if not any(line.strip() for line in lines):
            continue
        footer, grundlage, body = None, None, []
        for line in lines:
            s = line.strip()
            if "JOSAN COCKPIT" in s and "FUNKTIONS- UND SYSTEMBESCHREIBUNG" in s:
                continue
            if s.startswith("Projektstand ") and re.search(r"\d+ / \d+$", s):
                footer = s
                continue
            if s.startswith("Grundlage:"):
                grundlage = s
                continue
            body.append(line.rstrip())
        out.append({"footer": footer, "grundlage": grundlage, "body": body})
    return out


def blocks(body):
    bl, cur = [], []
    for line in body:
        if line.strip():
            cur.append(line)
        elif cur:
            bl.append(cur)
            cur = []
    if cur:
        bl.append(cur)
    return bl


def indent(line):
    return len(line) - len(line.lstrip(" "))


def cols_with_pos(line):
    return [(m.start(), m.group(0)) for m in re.finditer(r"\S+(?: {1,2}\S+)*", line)]


def kind(bl):
    ind = [indent(x) for x in bl]
    if len(bl) == 2 and STEP_NUM.match(bl[0]):
        return "steps"
    if len(bl) >= 2 and all(3 <= i <= 5 for i in ind):
        return "box"
    if ind[0] in (1, 2) and len(cols_with_pos(bl[0])) >= 2 and all(i in (1, 2) or i >= 15 for i in ind):
        return "table"
    return "text"


def join(lines):
    return " ".join(x.strip() for x in lines if x.strip())


def is_heading(line, rest):
    s = line.strip()
    return bool(rest) and len(s) <= 70 and not s.endswith((".", ":", ",", ";"))


# ---------------------------------------------------------------- Bausteine
def table_flow(rows_blocks):
    head = rows_blocks[0][0]
    starts = [p for p, _ in cols_with_pos(head)]
    n = len(starts)

    def col_of(pos):
        idx = 0
        for i, st in enumerate(starts):
            if pos >= st - 3:
                idx = i
        return idx

    rows = []
    for bl in rows_blocks:
        cells = [[] for _ in range(n)]
        for line in bl:
            for pos, txt in cols_with_pos(line):
                cells[col_of(pos)].append(txt)
        rows.append([" ".join(c) for c in cells])
    data = []
    for r, row in enumerate(rows):
        st = S["th"] if r == 0 else S["td"]
        data.append([Paragraph(esc(c), st) for c in row])
    if n == 2:
        widths = [FW * 0.30, FW * 0.70]
    else:
        widths = [FW / n] * n
    t = Table(data, colWidths=widths, repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("LINEBELOW", (0, 1), (-1, -1), 0.4, LINE),
    ]
    for r in range(1, len(data)):
        if r % 2 == 1:
            style.append(("BACKGROUND", (0, r), (-1, r), ROW))
    t.setStyle(TableStyle(style))
    return [t, Spacer(1, 8)]


def box_flow(bl):
    inner = [Paragraph(esc(bl[0].strip()), S["boxt"]), Paragraph(esc(join(bl[1:])), S["boxp"])]
    t = Table([[inner]], colWidths=[FW])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BOX),
        ("LINEBEFORE", (0, 0), (0, -1), 2.2, GOLD),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
    ]))
    return [Spacer(1, 4), t, Spacer(1, 6)]


def steps_flow(bl):
    nums = bl[0].split()
    labels = [x for x in re.split(r"\s{2,}", bl[1].strip()) if x]
    if len(labels) != len(nums):
        return [Paragraph(esc(join(bl)), S["p"])]
    n = len(nums)
    gap = 4
    cw = (FW - gap * (n - 1)) / n
    cells, widths = [], []
    for i, (a, b) in enumerate(zip(nums, labels)):
        cells.append([Paragraph(a, S["stepn"]), Paragraph(esc(b), S["stepl"])])
        widths.append(cw)
        if i < n - 1:
            cells.append("")
            widths.append(gap)
    t = Table([cells], colWidths=widths, rowHeights=[30])
    st = [("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("TOPPADDING", (0, 0), (-1, -1), 3),
          ("BOTTOMPADDING", (0, 0), (-1, -1), 3), ("LEFTPADDING", (0, 0), (-1, -1), 2),
          ("RIGHTPADDING", (0, 0), (-1, -1), 2)]
    for i in range(0, len(cells), 2):
        st.append(("BACKGROUND", (i, 0), (i, 0), STEP))
        st.append(("LINEABOVE", (i, 0), (i, 0), 1.2, TEAL))
    t.setStyle(TableStyle(st))
    return [Spacer(1, 4), t, Spacer(1, 8)]


def toc_flow(lines):
    left, right = [], []
    for line in lines:
        m = TOC.match(line.strip())
        left.append((m.group(1), m.group(2)))
        right.append((m.group(3), m.group(4)))
    data = []
    for (a, b), (c, d) in zip(left, right):
        data.append([Paragraph(a, S["tocn"]), Paragraph(esc(b), S["tocn"]), "",
                     Paragraph(c, S["tocn"]), Paragraph(esc(d), S["tocn"])])
    t = Table(data, colWidths=[9 * mm, FW / 2 - 13 * mm, 8 * mm, 9 * mm, FW / 2 - 13 * mm])
    t.setStyle(TableStyle([
        ("LINEBELOW", (0, 0), (1, -1), 0.4, LINE),
        ("LINEBELOW", (3, 0), (4, -1), 0.4, LINE),
        ("TOPPADDING", (0, 0), (-1, -1), 3.2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.2),
        ("LEFTPADDING", (0, 0), (-1, -1), 1),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    return [t, Spacer(1, 12)]


def page_flow(page):
    bls = blocks(page["body"])
    flow = []
    i = 0
    quellen = False
    if bls and len(bls[0]) == 1 and bls[0][0].strip() == bls[0][0].strip().upper():
        k = bls[0][0].strip()
        quellen = k.startswith("QUELLEN")
        flow.append(Paragraph(esc(k), S["kicker"]))
        i = 1
    if i < len(bls):
        tb = bls[i]
        flow.append(Paragraph(esc(tb[0].strip()), S["title"]))
        if len(tb) > 1:
            flow.append(Paragraph(esc(join(tb[1:])), S["lead"]))
        i += 1
    toc = []
    while i < len(bls):
        bl = bls[i]
        k = kind(bl)
        if k == "text" and len(bl) == 1 and TOC.match(bl[0].strip()):
            toc.append(bl[0])
            i += 1
            if i >= len(bls) or not (len(bls[i]) == 1 and TOC.match(bls[i][0].strip())):
                flow += toc_flow(toc)
                toc = []
            continue
        if k == "table":
            rows = [bl]
            while i + 1 < len(bls) and kind(bls[i + 1]) == "table":
                i += 1
                rows.append(bls[i])
            flow += table_flow(rows)
        elif k == "box":
            flow += box_flow(bl)
        elif k == "steps":
            flow += steps_flow(bl)
        else:
            if quellen and re.match(r"^Q\d+ ", bl[0].strip()) and len(bl) >= 2:
                flow.append(Paragraph(esc(bl[0].strip()), S["h"]))
                flow.append(Paragraph(esc(bl[1].strip()), S["pfad"]))
                if len(bl) > 2:
                    flow.append(Paragraph(esc(join(bl[2:])), S["p"]))
            elif is_heading(bl[0], bl[1:]):
                flow.append(Paragraph(esc(bl[0].strip()), S["h"]))
                flow.append(Paragraph(esc(join(bl[1:])), S["p"]))
            else:
                flow.append(Paragraph(esc(join(bl)), S["p"]))
        i += 1
    return flow


# ---------------------------------------------------------------- Seiten
def cover_lines(page):
    return [b for b in blocks(page["body"])]


def draw_cover(c, page):
    bl = cover_lines(page)
    c.saveState()
    c.setFillColor(NAVY)
    c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setFillColor(NAVY2)
    c.circle(W + 10 * mm, H - 40 * mm, 115 * mm, stroke=0, fill=1)
    c.setStrokeColor(HexColor("#2b4a68"))
    c.setLineWidth(0.6)
    for k in range(4):
        c.line(W * 0.66 + k * 9 * mm, H, W + k * 9 * mm, H - 95 * mm)
    c.setFillColor(GOLD)
    c.rect(ML, H - 52 * mm, 26 * mm, 1.6 * mm, stroke=0, fill=1)
    c.rect(0, 0, W, 2.2 * mm, stroke=0, fill=1)
    c.setFont("Carlito-Bold", 8)
    c.drawString(ML, H - 62 * mm, bl[0][0].strip())
    c.setFillColor(white)
    c.setFont("Carlito", 46)
    c.drawString(ML, H - 84 * mm, bl[1][0].strip())
    c.drawString(ML, H - 101 * mm, bl[1][1].strip())
    c.setFont("Carlito", 17)
    c.drawString(ML, H - 118 * mm, bl[1][2].strip())
    c.setFont("Carlito", 11)
    y = H - 135 * mm
    for line in bl[2]:
        c.drawString(ML, y, line.strip())
        y -= 15
    labels = [x for x in re.split(r"\s{3,}", bl[3][0].strip()) if x]
    texts = [x for x in re.split(r"\s{3,}", bl[4][0].strip()) if x]
    colw = (W - ML - MR) / 3
    yb = H - 178 * mm
    for k, (a, b) in enumerate(zip(labels, texts)):
        x = ML + k * colw
        c.setStrokeColor(HexColor("#3a5068"))
        c.setLineWidth(0.6)
        c.line(x, yb + 7 * mm, x + colw - 6 * mm, yb + 7 * mm)
        c.setFillColor(GOLD)
        c.setFont("Carlito-Bold", 7.5)
        c.drawString(x, yb + 2 * mm, a)
        c.setFillColor(white)
        c.setFont("Carlito", 9.5)
        c.drawString(x, yb - 3.5 * mm, b)
    c.setFillColor(white)
    c.setFont("Carlito", 9.5)
    c.drawString(ML, 62 * mm, bl[5][0].strip())
    c.setFont("Carlito-Bold", 9.5)
    c.drawString(ML, 55 * mm, bl[6][0].strip())
    c.setFillColor(GOLD)
    c.setFont("Carlito-Bold", 9.5)
    c.drawString(ML, 48 * mm, f"{FASSUNG}: Texte nach LOS-DOC1 und LOS-DOC2 eingearbeitet")
    c.setFillColor(HexColor("#a9b6c4"))
    c.setFont("Carlito", 8.5)
    c.drawString(ML, 39 * mm, bl[7][0].strip())
    c.drawString(ML, 33.5 * mm, "Die Fassung vom 29.10.2026 bleibt unverändert daneben erhalten.")
    c.restoreState()


def make_doc(pages, out, quelle_sha=""):
    state = {"i": 0}

    def on_cover(c, doc):
        draw_cover(c, pages[0])

    def on_page(c, doc):
        state["i"] += 1
        p = pages[state["i"]]
        c.saveState()
        c.setFillColor(TEAL)
        c.rect(ML, H - 13.5 * mm, 8 * mm, 1.2 * mm, stroke=0, fill=1)
        c.setFillColor(INK)
        c.setFont("Carlito-Bold", 7)
        c.drawString(ML + 11 * mm, H - 14 * mm, "JOSAN COCKPIT")
        c.setFillColor(GREY)
        c.setFont("Carlito", 7)
        c.drawRightString(W - MR, H - 14 * mm, "FUNKTIONS- UND SYSTEMBESCHREIBUNG")
        c.setStrokeColor(LINE)
        c.setLineWidth(0.5)
        c.line(ML, 17 * mm, W - MR, 17 * mm)
        f = p["footer"] or ""
        m = re.match(r"^(.*?)\s{2,}(\d+ / \d+)$", f)
        left, nr = (m.group(1), m.group(2)) if m else (f, "")
        c.setFont("Carlito", 7)
        c.drawString(ML, 13 * mm, f"{left}  |  {FASSUNG}")
        c.drawRightString(W - MR, 13 * mm, nr)
        if p["grundlage"]:
            c.drawString(ML, 9.5 * mm, p["grundlage"])
        c.restoreState()

    doc = BaseDocTemplate(out, pagesize=A4, leftMargin=ML, rightMargin=MR, topMargin=MT, bottomMargin=MB,
                          title="Josan Cockpit - Ausführliche Funktions- und Systembeschreibung",
                          subject=f"Deutsche Beschreibung, {FASSUNG} aus beschreibung.txt (nach LOS-DOC1 und LOS-DOC2)",
                          author="Josan Cockpit",
                          keywords=f"beschreibung.txt sha256={quelle_sha}")
    frame = Frame(ML, MB, FW, FH, id="f", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    doc.addPageTemplates([PageTemplate(id="cover", frames=[frame], onPage=on_cover),
                          PageTemplate(id="seite", frames=[frame], onPage=on_page)])
    story = [NextPageTemplate("seite"), Spacer(1, 1), PageBreak()]
    for k, p in enumerate(pages[1:], 1):
        story.append(KeepInFrame(FW, FH, page_flow(p), mode="shrink"))
        if k < len(pages) - 1:
            story.append(PageBreak())
    doc.build(story)


def main():
    src, out = sys.argv[1], sys.argv[2]
    roh = open(src, "rb").read()
    pages = parse(roh.decode("utf-8"))
    # Der Fingerabdruck der Quelle steht in den Metadaten: so sieht eine Bank,
    # ob die PDF zum aktuellen Text passt (die alte PDF war nach DOC1/DOC2 veraltet).
    make_doc(pages, out, hashlib.sha256(roh).hexdigest())
    print(f"{out}: {len(pages)} Seiten aus {src}")


if __name__ == "__main__":
    main()
