"""Extraction aller Blätter (Lohnnachweise 2026 intern/extern) -> nachweise.json. Liest JEDE Datei (auch Doubletten)."""
import sys, os, json, datetime, openpyxl
# Aufruf : python3 -I extract.py <eingang> <konv> <nachweise.json>
EIN, KONV, AUS = sys.argv[1], sys.argv[2], sys.argv[3]
files = []
for wurzel, _, namen in sorted(os.walk(EIN)):
    grp = "ext" if "extern" in wurzel.lower() else "ma"
    for f in sorted(namen):
        p = os.path.join(wurzel, f)
        if f.endswith(".xlsx"): files.append((grp, f, p, "xlsx"))
        elif f.endswith(".xls"):
            c = os.path.join(KONV, f[:-4] + ".xlsx")
            if os.path.exists(p + "x"): files.append((grp, f, None, "xls-dublette"))
            elif os.path.exists(c): files.append((grp, f, c, "xls-konv"))
            else: files.append((grp, f, None, "xls-ohne-konvertierung"))

def zeit(v):
    if isinstance(v, datetime.datetime): return v.hour * 60 + v.minute + round(v.second / 60)
    if isinstance(v, datetime.time): return v.hour * 60 + v.minute + round(v.second / 60)
    if isinstance(v, datetime.timedelta): return round(v.total_seconds() / 60)
    if isinstance(v, (int, float)) and 0 <= v < 1.5: return round(v * 1440)
    return None
def js(v):
    if isinstance(v, (datetime.datetime, datetime.date, datetime.time, datetime.timedelta)): return str(v)
    return v
out = []
for grp, fname, p, art in files:
    if p is None:
        out.append(dict(grp=grp, file=fname, art=art)); continue
    try:
        wf = openpyxl.load_workbook(p, data_only=False); wv = openpyxl.load_workbook(p, data_only=True)
    except Exception as e:
        out.append(dict(grp=grp, file=fname, art=art, fehler=str(e))); continue
    for ws in wf.worksheets:
        vs = wv[ws.title]
        V = lambda c: js(vs[c].value); F = lambda c: js(ws[c].value)
        ges = None
        for r in range(40, 120):
            if any(str(ws.cell(r, c).value or "").strip() == "Gesamt" for c in range(1, 8)): ges = r; break
        kopf = {}
        for col, vcol in [("B", "C"), ("D", "E"), ("F", "G"), ("H", "I")]:
            for r in range(4, 8):
                k = vs[f"{col}{r}"].value
                if k is not None: kopf[str(k)] = dict(v=V(f"{vcol}{r}"), f=F(f"{vcol}{r}"))
        abw = {str(vs[f"J{r}"].value): dict(v=V(f"K{r}"), f=F(f"K{r}")) for r in range(4, 8) if vs[f"J{r}"].value is not None}
        azk = {str(vs[f"L{r}"].value): dict(v=V(f"N{r}"), f=F(f"N{r}"), m=V(f"M{r}")) for r in range(4, 8) if vs[f"L{r}"].value is not None}
        lk = []
        for r in range(4, 60):
            q = vs[f"Q{r}"].value
            if q is None: continue
            lk.append(dict(r=r, q=str(q), R=V(f"R{r}"), S=V(f"S{r}"), T=V(f"T{r}"), fR=F(f"R{r}"), fS=F(f"S{r}"), fT=F(f"T{r}")))
        tage = []
        for r in range(11, (ges or 72)):
            d = dict(r=r)
            for c in "BCDEFGHIJKLMNO":
                v = vs[f"{c}{r}"].value; f = ws[f"{c}{r}"].value
                if v is not None: d[c] = js(v)
                if isinstance(f, str) and f.startswith("="): d["f" + c] = f
            for c in "EFG":
                if c in d: d[c + "min"] = zeit(vs[f"{c}{r}"].value)
            tage.append(d)
        tot = {c: V(f"{c}{ges}") for c in "HIJKLO"} if ges else {}
        out.append(dict(grp=grp, file=fname, art=art, sheet=ws.title, name=V("D3"), monat=V("M2"), jahr=V("M3"),
                        vertrag=V("Q3"), stand=V("T2"), q2=V("Q2"), kopf=kopf, abw=abw, azk=azk, lk=lk, tage=tage, tot=tot, ges=ges))
json.dump(out, open(AUS, "w"), ensure_ascii=False, default=str)
print(len(files), len(out))
