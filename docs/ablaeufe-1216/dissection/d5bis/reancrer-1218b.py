# V2 18.12.2026 (ROUGE d5bis) — Folge von reancrer-1218.py (B) : zwei Dateien des Planspiel-Hosts haben sich NACH B's Nachlesen
# (Basis 970af80c2d) geändert (JUMEAU LIVE 1218 · E2, Schlüssel planspiel:jumeau_live_1218). Gleiches Verfahren wie B, nur für
# diese zwei Dateien und von B's Basis aus ; Marke « Nachgelesen 18.12 (2) ». Danach: node d5bis/zusammenfuehren.mjs.
# Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1218b.py
import json, re, subprocess, glob, os
H = "docs/ablaeufe-1216/dissection/d5bis"
N = "Nachgelesen 18.12 (2) (Diff seit {b}): "
BASES = {
 "src/modules/planspiel1215/host/appDaten.jsx": ("970af80c2d", "JUMEAU LIVE 1218 · E2 — Import jumeauLiveAn/pulsRelesenBauen ; gezielte Neulesung (q._teil : nur die genannten Lektüren, autopilot_stufen_lesen nur wenn verlangt) ; der 60-s-Takt ruht, wenn der Puls lebt (puls.zeigen), sonst dieselbe Dossier-Lektüre und puls.gelesen() ; nachher liest nach einem « Ja » immer ALLES (laden.voll) ; app.pulsRelesen nur bei Schlüssel AN. Nur Lesen, kein Schreiben."),
 "src/modules/planspiel1215/host/schalter.js": ("970af80c2d", "JUMEAU LIVE 1218 — neuer Schlüssel planspiel:jumeau_live_1218 (JUMEAU_LIVE_SCHALTER) und sein reiner Leser jumeauLiveAn (nur « an » zählt). Kein Schreiben."),
}
def hunks(base, f):
    out = subprocess.run(["git", "diff", "-U0", base, "HEAD", "--", f], capture_output=True, text=True).stdout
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
for f, (b, _) in BASES.items():
    H_[f] = hunks(b, f); MAP[f] = mapper(H_[f]); TOTAL[f] = sum(1 for _ in open(f))
# Verweise, die eine BEREITS GESETZTE Migration zitiert (V3, 20261217120200, aus schutz-regler-bauen.mjs) bleiben auf der
# Zeile der gesetzten Fassung : sie nachzuführen hieße, eine angewendete Migration umzuschreiben (Entscheid COORD 18.12).
POSEE = open("supabase/migrations/20261217120200_vernetzung_schutz_regler.sql").read()
def ziel(f, n): return n if f"'{f}:{n}'" in POSEE else MAP[f](n)
RX = re.compile("(" + "|".join(re.escape(f) for f in sorted(BASES, key=len, reverse=True)) + r"):(\d+)")
def walk(x):
    if isinstance(x, str): return RX.sub(lambda mo: f"{mo.group(1)}:{ziel(mo.group(1), int(mo.group(2)))}", x)
    if isinstance(x, list): return [walk(v) for v in x]
    if isinstance(x, dict): return {k: walk(v) for k, v in x.items()}
    return x
geaendert = []
VERANTWORTUNG = "src/modules/planspiel1215/lesen/verantwortung.js"   # gelöscht am 16.12 (4541958b58) : aus Lot 04 genommen
def dump(j, raw):
    for ind in (1, 2):
        for nl in ("\n", ""):
            if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: return json.dumps(j, ensure_ascii=False, indent=ind) + nl
    raise SystemExit("Format nicht reproduzierbar")
for p in sorted(glob.glob(f"{H}/lot-*.befunde.json")) + [f"{H}/korrekturen.json", f"{H}/verkettung.json"]:
    raw = open(p).read()
    neu = RX.sub(lambda mo: f"{mo.group(1)}:{ziel(mo.group(1), int(mo.group(2)))}", raw)   # Text ersetzen : das Format bleibt
    json.loads(neu)
    if neu != raw: open(p, "w").write(neu); geaendert.append(p)
for p in sorted(glob.glob(f"{H}/lot-*.registre.json")):
    raw = open(p).read(); alt = json.loads(raw)
    j = walk(alt); F = j["fichiers"]
    F.pop(VERANTWORTUNG, None)
    for f in [f for f in F if f in BASES]:
        e = F[f]; hs = H_[f]; m = MAP[f]; tr = e["tranches"]; neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL[f] if i == len(tr) - 1 else max(na, m(b))
            trifft = any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in hs)
            if trifft and "Nachgelesen 18.12 (2)" not in c: c = c + " · " + N.format(b=BASES[f][0]) + BASES[f][1]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
