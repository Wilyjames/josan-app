# C2-ROUGES-SUITE 22.12.2026 (p13, prod h87 88d03b4bd2) — Folge von reancrer-1222.py : d5-abdeckung ① wieder rot (3 Vorkommen
# ausserhalb D5.json). Seit e11eeda2b2 (h82, Basis von reancrer-1222) : zwillingRegler/selbst/selbst.js und SelbstWahl.jsx geändert
# (C2-GARDES-RETRAIT-4 p6, 4e7f47e2ff, fix:autonomie_ohne_deckel_1221 AUS). Gleiches Verfahren. Keine Datei der Paie gelesen.
# Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1222b.py
#   danach : node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/d5bis"
B = "e11eeda2b2"
N = "Nachgelesen 22.12 (Diff seit {b}): "
BASES = {
 "src/modules/zwillingRegler/selbst/selbst.js": "C2-GARDES-RETRAIT-4 p6 (4e7f47e2ff, fix:autonomie_ohne_deckel_1221 AUS) : Import schalterAn ; OHNE_DECKEL_SCHLUESSEL, selbstOhneDeckelAn, SELBST_TEXT_OHNE_DECKEL, selbstBereiche() (AN : Bereich lohn dazu), selbstText() (AN : satz und lohnFest ohne « immer Stufe 1 ») ; AUS : Texte und Liste wie gestern. Derselbe Schreibaufruf (zwilling_selbststaendigkeit_setzen), kein neuer, Zeilen verschoben (+11).",
 "src/modules/zwillingRegler/selbst/SelbstWahl.jsx": "C2-GARDES-RETRAIT-4 p6 (4e7f47e2ff) : SELBST_TEXT heisst lokal T0, die Seite liest T = selbstText() und SELBST_BEREICHE = selbstBereiche() (Schlüssel AUS : wie gestern) ; dieselben Aufrufe P.setzen, kein neuer, Zeilen verschoben (+1).",
}
GEN = set()   # generiert : nur Zeilenverweise, kein Befund
BASIS_JE = {}
ALLE = list(BASES) + sorted(GEN)
def hunks(f):
    out = subprocess.run(["git", "diff", "-U0", BASIS_JE.get(f, B), "HEAD", "--", f], capture_output=True, text=True).stdout
    return [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", out, re.M)]
def mapper(hs):
    def m(n):
        d = 0
        for (a, la, b, lb) in hs:
            if la == 0:
                if n > a: d += lb
                continue
            if n >= a + la: d += lb - la; continue
            if n >= a: return (n - a + b) if la == lb else b   # ligne remplacée : le début du bloc nouveau
        return n + d
    return m
H_, MAP, TOTAL = {}, {}, {}
for f in ALLE:
    H_[f] = hunks(f); MAP[f] = mapper(H_[f]); TOTAL[f] = sum(1 for _ in open(f))
POSEE = open("supabase/migrations/20261217120200_vernetzung_schutz_regler.sql").read()   # Verweise einer gesetzten Migration bleiben (COORD 18.12)
def ziel(f, n): return n if f"'{f}:{n}'" in POSEE else MAP[f](n)
RX = re.compile("(" + "|".join(re.escape(f) for f in sorted(ALLE, key=len, reverse=True)) + r"):(\d+)")
def walk(x):
    if isinstance(x, str): return RX.sub(lambda mo: f"{mo.group(1)}:{ziel(mo.group(1), int(mo.group(2)))}", x)
    if isinstance(x, list): return [walk(v) for v in x]
    if isinstance(x, dict): return {k: walk(v) for k, v in x.items()}
    return x
def dump(j, raw):
    for ind in (1, 2):
        for nl in ("\n", ""):
            if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: return json.dumps(j, ensure_ascii=False, indent=ind) + nl
    raise SystemExit("Format nicht reproduzierbar")
geaendert = []
for p in sorted(glob.glob(f"{H}/lot-*.befunde.json")) + [f"{H}/korrekturen.json", f"{H}/verkettung.json", f"{H}/D5-erzeugt.json"]:
    raw = open(p).read()
    neu = RX.sub(lambda mo: f"{mo.group(1)}:{ziel(mo.group(1), int(mo.group(2)))}", raw)   # Text ersetzen : das Format bleibt
    json.loads(neu)
    if neu != raw: open(p, "w").write(neu); geaendert.append(p)
for p in sorted(glob.glob(f"{H}/lot-*.registre.json")):
    raw = open(p).read(); alt = json.loads(raw)
    j = walk(alt); F = j["fichiers"]
    for f in [f for f in F if f in ALLE]:
        e = F[f]; hs = H_[f]; m = MAP[f]; tr = e["tranches"]; neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL[f] if i == len(tr) - 1 else max(na, m(b))
            trifft = any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in hs)
            if f in BASES and trifft and "Nachgelesen 22.12" not in c: c = c + " · " + N.format(b=B) + BASES[f]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
