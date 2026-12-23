# C2-ROUGES-SUITE 23.12.2026 (h96) — Folge von reancrer-1222b.py : d5-abdeckung ① rot (47 Vorkommen ausserhalb D5.json, 16 davon
# schon in Produktion c38833ce6b3). Alle Dateien, die D5bis nennt und die sich seit 69ab2b97ac7 geaendert haben (ohne Paie), werden
# neu verankert. Die neuen Schreibstellen selbst setzt nachtrag-1223.py in D5-erzeugt.json.
# Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1223.py   (EINMAL), dann nachtrag-1223.py
#   danach : node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/d5bis"
B = "69ab2b97ac7"
N = "Neu verankert 23.12 (Diff seit {b}): "
LOHN = re.compile(r"(^|/)lohn[^/]*$|lohnsaetze|src/lib/lohn|src/modules/lohn/|AbwesenheitenView|(^|/)woche\.js$|vertretungQuelle|lohnPruefung")
ALLES = "".join(open(p).read() for p in glob.glob(f"{H}/lot-*.json") + [f"{H}/korrekturen.json", f"{H}/verkettung.json", f"{H}/D5-erzeugt.json"])
GEAENDERT = subprocess.run(["git", "diff", "--name-only", "--diff-filter=M", B, "HEAD", "--", "src", "supabase", "scripts"], capture_output=True, text=True).stdout.split()
import os
BASES = {f: "nur die Zeilen neu verankert ; der Inhalt der Aenderung ist hier nicht gelesen" for f in GEAENDERT if f in ALLES and not LOHN.search(f) and os.path.exists(f)}
GEN = {f for f in BASES if ".gen." in f}
for f in GEN: del BASES[f]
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
            if f in BASES and trifft and "Neu verankert 23.12" not in c: c = c + " · " + N.format(b=B) + BASES[f]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
