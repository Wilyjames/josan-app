# C3 20.12.2026 (K-CONCEPT-LOTS, rouges de K-TOUT-36 partie b, prod 10e8515737) — Folge von reancrer-1219d.py :
# seit e5cf0cac0f (letzter Réancrage) haben sich 2 gelesene Dateien geändert (tauschAuto.js : K-ROUGES-C n°39 76df20093c ;
# ProfilZieleVoll.jsx : lot 9 n°105 67b261da08 / caf6ed0af8) ; dazu verschob sich planspiel.gen.js (generiert, nur Zeilenverweise,
# 3ece58e79d). Gleiches Verfahren : git diff von e5cf0cac0f bis HEAD, Verweise « datei:zeile » nachgeführt, Tranchen gestreckt,
# jede getroffene Tranche bekommt den Befund (« Nachgelesen 20.12 »). Danach : node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs.
# Keine Datei der Paie gelesen.
# Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1220.py
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/d5bis"
B = "e5cf0cac0f"
N = "Nachgelesen 20.12 (Diff seit {b}): "
BASES = {
 "src/modules/autopilotPlanung/tauschAuto.js": "K-ROUGES-C n°39 (76df20093c) : nach dem automatischen Tausch wird die Abfrage « autopilot-planung-heute » invalidiert (queryClient.invalidateQueries, try/catch hors React) ; kein neuer Schreibaufruf, Zeilen verschoben (+1 Import).",
 "src/modules/zwillingRegler/leitstand/ProfilZieleVoll.jsx": "Lot 9 n°105 concept:v2_ordnung_regel_1220 (67b261da08, caf6ed0af8 ; AUS : jamais appelé) : « Jetzt zuerst » nennt die Regel seiner Ordnung (ordnungGrund, fix:v2_rot_datum_1220) ; Ansicht nur, kein neuer Schreibaufruf, Zeilen verschoben (+2).",
}
GEN = {"src/modules/planspiel1215/host/planspiel.gen.js"}   # generiert : nur Zeilenverweise, kein Befund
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
            if f in BASES and trifft and "Nachgelesen 20.12" not in c: c = c + " · " + N.format(b=B) + BASES[f]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
