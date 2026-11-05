"""Extraction aller Blätter (Lohnnachweise intern/extern, Stundenlisten) -> nachweise.json + nachweise-rest.json.
Aufruf : python3 -I extract.py <eingang> <konv> <nachweise.json>

nachweise.json  : NUR Blätter mit Inhalt, je Blatt `blatt_art` :
                  nachweis                  (Lohnnachweis mit Lohnkosten-Block Q/R/S/T)
                  nachweis-ohne-lohnkosten  (Lohnnachweis-Layout, Tage + « Gesamt », aber ohne Lohnkosten-Block)
                  stundenliste              (Datum | Objekt | Beginn | Ende | Stunden, z. B. « Stundenabrechnung 2025 »)
                  und `monat_iso` (YYYY-MM oder None), `monat_quelle`, `monat_unsicher`.
nachweise-rest.json : Einträge OHNE verwertbares Blatt (xls-Doublette neben .xlsx, nicht konvertiert, Lesefehler,
                  leere Monatsblätter einer Vorlage) — sie zählen nie als Monat, nur als Zahl im Bericht.

MONAT (Lohnnachweis) : Kandidaten in dieser Reihenfolge — Kopf M2 (Monatsname, Zahl oder Datum), Blattname
(« 01 », « 01 (2) », « Januar »), Dateiname (Monatsname, « 01_2026 », « 2026-01 ») ; Jahr aus M3, sonst Dateiname,
sonst Ordnername. Der Wochentag des 1. (Spalte B der Zeile mit Tag 1) entscheidet : der erste Kandidat (Jahr
M3/Datei, ±1), dessen 1. auf diesen Wochentag fällt, gewinnt. Kein Wochentag → erster Kandidat, `monat_unsicher`.
Kein Kandidat passt → erster Kandidat, `monat_unsicher`. Stundenliste : häufigster Monat der Datumsspalte A.
"""
import collections, datetime, json, os, re, sys
import openpyxl

MONATE = {"januar": 1, "jan": 1, "februar": 2, "feb": 2, "märz": 3, "maerz": 3, "mrz": 3, "mär": 3, "april": 4, "apr": 4,
          "mai": 5, "juni": 6, "jun": 6, "juli": 7, "jul": 7, "august": 8, "aug": 8, "september": 9, "sep": 9, "sept": 9,
          "oktober": 10, "okt": 10, "november": 11, "nov": 11, "dezember": 12, "dez": 12}
WT = ["MO", "DI", "MI", "DO", "FR", "SA", "SO"]


def monat_aus_wert(v):
    """M2 / Blattname / Zahl → Monat 1..12 oder None (keine Vermutung)."""
    if isinstance(v, (datetime.datetime, datetime.date)): return v.month
    if isinstance(v, (int, float)) and float(v).is_integer() and 1 <= v <= 12: return int(v)
    s = str(v or "").strip().lower()
    if not s: return None
    m = re.match(r"^(\d{1,2})(?:\s*\(\d+\))?$", s)
    if m and 1 <= int(m.group(1)) <= 12: return int(m.group(1))
    w = re.match(r"^([a-zäöü]+)", s)
    return MONATE.get(w.group(1)) if w else None


def monat_aus_dateiname(f):
    s = f.lower()
    for w in sorted(MONATE, key=len, reverse=True):
        if len(w) >= 4 and re.search(r"(^|[^a-zäöü])" + w + r"([^a-zäöü]|$)", s): return MONATE[w]
    m = re.search(r"(?:^|\D)(0[1-9]|1[0-2])[._-](20\d\d)(?:\D|$)", s) or re.search(r"(?:^|\D)20\d\d[._-](0[1-9]|1[0-2])(?:\D|$)", s)
    return int(m.group(1)) if m else None


def jahr_aus(*texte):
    for t in texte:
        m = re.search(r"(?:^|\D)(20[2-3]\d)(?:\D|$)", str(t or ""))
        if m: return int(m.group(1))
    return None


def wochentag_erster(jahr, monat):
    return WT[datetime.date(jahr, monat, 1).weekday()]


def monat_bestimmen(m2, m3, sheet, datei, ordner, wt1):
    """→ dict(monat_iso, monat_quelle, monat_unsicher). Reine Funktion."""
    kand = []
    for quelle, m in (("M2", monat_aus_wert(m2)), ("blatt", monat_aus_wert(sheet)), ("datei", monat_aus_dateiname(datei))):
        if m and m not in [k[1] for k in kand]: kand.append((quelle, m))
    jahr = None
    if isinstance(m3, (int, float)) and 2000 <= m3 <= 2100: jahr = int(m3)
    elif isinstance(m2, (datetime.datetime, datetime.date)): jahr = m2.year
    else: jahr = jahr_aus(m3, datei, ordner)
    if not kand: return dict(monat_iso=None, monat_quelle=None, monat_unsicher=True)
    if jahr is None: jahr = jahr_aus(datei, ordner) or 2026
    wt = str(wt1 or "").strip().upper()[:2]
    if wt in WT:
        for j in (jahr, jahr + 1, jahr - 1):
            for quelle, m in kand:
                if wochentag_erster(j, m) == wt:
                    return dict(monat_iso=f"{j}-{m:02d}", monat_quelle=quelle + ("" if j == jahr else "+jahr"), monat_unsicher=False)
    quelle, m = kand[0]
    return dict(monat_iso=f"{jahr}-{m:02d}", monat_quelle=quelle, monat_unsicher=True)


def zeit(v):
    if isinstance(v, datetime.datetime): return v.hour * 60 + v.minute + round(v.second / 60)
    if isinstance(v, datetime.time): return v.hour * 60 + v.minute + round(v.second / 60)
    if isinstance(v, datetime.timedelta): return round(v.total_seconds() / 60)
    if isinstance(v, (int, float)) and 0 <= v < 1.5: return round(v * 1440)
    return None


def js(v):
    if isinstance(v, (datetime.datetime, datetime.date, datetime.time, datetime.timedelta)): return str(v)
    return v


def stundenliste(ws, vs, grp, fname, art, ordner):
    """Datum | Objekt | Beginn | Ende | Stunden (Std) | … ab Zeile 2."""
    monate = collections.Counter(); std = 0.0; n = 0
    for r in range(2, vs.max_row + 1):
        d = vs.cell(r, 1).value
        if not isinstance(d, (datetime.datetime, datetime.date)): continue
        monate[(d.year, d.month)] += 1; n += 1
        h = vs.cell(r, 5).value
        if isinstance(h, (int, float)): std += h
    if not n: return None
    (j, m), _ = monate.most_common(1)[0]
    return dict(grp=grp, file=fname, art=art, sheet=ws.title, blatt_art="stundenliste", name=os.path.splitext(fname)[0].strip(),
                monat_iso=f"{j}-{m:02d}", monat_quelle="datumsspalte", monat_unsicher=len(monate) > 1, tage_n=n, stunden=round(std, 2))


def main():
    EIN, KONV, AUS = sys.argv[1], sys.argv[2], sys.argv[3]
    files = []
    for wurzel, _, namen in sorted(os.walk(EIN)):
        grp = "ext" if "extern" in wurzel.lower() else "ma"
        ordner = os.path.relpath(wurzel, EIN)
        for f in sorted(namen):
            p = os.path.join(wurzel, f)
            if f.endswith(".xlsx"): files.append((grp, f, p, "xlsx", ordner))
            elif f.endswith(".xls"):
                c = os.path.join(KONV, f[:-4] + ".xlsx")
                if os.path.exists(p + "x"): files.append((grp, f, None, "xls-dublette", ordner))
                elif os.path.exists(c): files.append((grp, f, c, "xls-konv", ordner))
                else: files.append((grp, f, None, "xls-ohne-konvertierung", ordner))
    out, rest = [], []
    for grp, fname, p, art, ordner in files:
        if p is None:
            rest.append(dict(grp=grp, file=fname, art=art, grund=art)); continue
        try:
            wf = openpyxl.load_workbook(p, data_only=False); wv = openpyxl.load_workbook(p, data_only=True)
        except Exception as e:
            rest.append(dict(grp=grp, file=fname, art=art, grund="lesefehler", fehler=str(e)[:200])); continue
        for ws in wf.worksheets:
            vs = wv[ws.title]
            if str(vs["A1"].value or "").strip().lower() == "datum":
                sl = stundenliste(ws, vs, grp, fname, art, ordner)
                if sl: out.append(sl)
                else: rest.append(dict(grp=grp, file=fname, art=art, sheet=ws.title, grund="leer"))
                continue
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
            daten = any(t.get("D") is not None or t.get("E") is not None for t in tage)
            hat_lk = any(x["q"] == "Lohnkosten-Gesamt" for x in lk)
            if not hat_lk and not (daten and (ges or V("M2") is not None)):
                rest.append(dict(grp=grp, file=fname, art=art, sheet=ws.title, grund="leer")); continue
            t1 = next((t for t in tage if t.get("C") == 1 and t.get("B")), None)
            mon = monat_bestimmen(vs["M2"].value, vs["M3"].value, ws.title, fname, ordner, t1 and t1.get("B"))
            tot = {c: V(f"{c}{ges}") for c in "HIJKLO"} if ges else {}
            out.append(dict(grp=grp, file=fname, art=art, sheet=ws.title, blatt_art="nachweis" if hat_lk else "nachweis-ohne-lohnkosten",
                            name=V("D3"), monat=V("M2"), jahr=V("M3"), **mon,
                            vertrag=V("Q3"), stand=V("T2"), q2=V("Q2"), kopf=kopf, abw=abw, azk=azk, lk=lk, tage=tage, tot=tot, ges=ges))
    json.dump(out, open(AUS, "w"), ensure_ascii=False, default=str)
    json.dump(rest, open(os.path.splitext(AUS)[0] + "-rest.json", "w"), ensure_ascii=False, default=str)
    arten = collections.Counter(s["blatt_art"] for s in out)
    monate = collections.Counter((s["blatt_art"], s["monat_iso"] or "?") for s in out)
    print(f"{len(files)} Dateien · {len(out)} Blätter mit Inhalt ({dict(arten)}) · ohne verwertbares Blatt {len(rest)} ({dict(collections.Counter(r['grund'] for r in rest))})")
    for (a, m), n in sorted(monate.items()): print(f"  {a:26s} {m}  {n}")
    print(f"  Monat unsicher : {sum(1 for s in out if s['monat_unsicher'])}")


if __name__ == "__main__":
    main()
