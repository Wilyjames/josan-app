# C 19.12.2026 (2) — Folge von reancrer-1219.py : nach #154 (93edc60ba5) hat das Essai EinZustand.jsx geändert
# (b0cd132dd0, A53-2 · E-9 « für mein Profil », fix:v2_a53_rueckweg_1219) : 98 → 102 Zeilen. Gleiches Verfahren, gleicher Code :
# git diff von 93edc60ba5 bis HEAD, Verweise nachgeführt, Tranchen gestreckt, Befund des Nachlesens an jede getroffene Tranche.
# Danach : node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs. Keine Datei der Paie gelesen.
# Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1219b.py
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/d5bis"
B = "93edc60ba5"
N = "Nachgelesen 19.12 (Diff seit {b}): "
BASES = {
 "src/modules/zwillingRegler/conceptReste/EinZustand.jsx": "A53-2 · E-9 (fix:v2_a53_rueckweg_1219, Leser v2A53An aus v2/a53/schalter.js) : gemeinsamOffen trägt fuerMich nur wenn AN und f.fuer_mich boolesch ; GemeinsameListe filtert über gemeinsamFiltern (conceptReste/gemeinsamFilter.js) mit useState nurMeins=true : zwei Knöpfe « Für mein Profil · n » / « Alle · n » (aria-pressed, kein <select>), leere Profilliste sagt « Für dein Profil ist nichts offen — n Punkte aus Vertretungen » ; ohne Filter (AUS) dieselbe Liste wie vorher. CSS .zgl-filter nur rem und 1px. Nur Ansicht, kein Schreiben, keine Paie.",
}
GEN = set()
ALLE = list(BASES) + sorted(GEN)
def hunks(f):
    out = subprocess.run(["git", "diff", "-U0", B, "HEAD", "--", f], capture_output=True, text=True).stdout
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
            if f in BASES and trifft and "Nachgelesen 19.12" not in c: c = c + " · " + N.format(b=B) + BASES[f]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
