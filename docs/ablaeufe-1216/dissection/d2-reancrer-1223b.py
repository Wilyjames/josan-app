# C2-ROUGES-SUITE 23.12.2026 (h97) — RÉANCRAGE D2, base 3ad4ba9ac80 : même procédé que d2-reancrer-1223.py. Chaque diff et chaque fichier neuf
# ont été lus en entier le 23.12. Aucun fichier de paie ouvert. Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/d2-reancrer-1223b.py
#   puis : node …/d2-zusammenfuehren.mjs ; node …/d2-md.mjs
import json, re, subprocess, sys, glob, os
BASES = {
 "src/modules/anschlaege/repository.js": ("3ad4ba9ac80", "Relu 23.12 (diff depuis 3ad4ba9ac80) : migriereVomLegacy attend la carte des réglages (automatikDarf) ; migrationNachDerKarte (l.601-611) : une seule attente par page, puis brettMigrationErlaubt et la même migration (l.607) ; en attendant, { migriert: 0, wartet: true }. Aucune écriture nouvelle."),
}
def hunks(base, f):
    out = subprocess.run(["git", "diff", "-U0", base, "HEAD", "--", f], capture_output=True, text=True).stdout
    return [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", out, re.M)]
MAP, H, TOTAL = {}, {}, {}
for f, (base, _) in BASES.items():
    hs = hunks(base, f); H[f] = hs
    TOTAL[f] = sum(1 for _ in open(f))
    def m(n, hs=hs):
        d = 0
        for (a, la, b, lb) in hs:
            if la == 0:   # insertion after line a
                if n > a: d = b + lb - 1 - a + 0 if False else d + lb
                continue
            if n < a: break
            if n < a + la:
                if la == lb: return n - a + b
                return None
            d += lb - la
        return n + d
    MAP[f] = m
# recompute properly (simple, ordered)
def mapper(hs):
    def m(n):
        d = 0
        for (a, la, b, lb) in hs:
            if la == 0:
                if n > a: d += lb
                continue
            if n >= a + la: d += lb - la; continue
            if n >= a: return (n - a + b) if la == lb else None
        return n + d
    return m
for f in BASES: MAP[f] = mapper(H[f])
RX = re.compile("(" + "|".join(re.escape(f) for f in BASES) + r"):(\d+)")
douteux = []
# Les références citées par une migration DÉJÀ POSÉE (V3, 20261217120200, généré par schutz-regler-bauen.mjs) restent
# à la ligne de la version posée : les réancrer réécrirait une migration appliquée.
POSEE = open("supabase/migrations/20261217120200_vernetzung_schutz_regler.sql").read()
gardees = []
def fix(s):
    def r(mo):
        f, n = mo.group(1), int(mo.group(2))
        if f"'{f}:{n}'" in POSEE: gardees.append(f"{f}:{n}"); return mo.group(0)
        k = MAP[f](n)
        if k is None: douteux.append(f"{f}:{n}"); return mo.group(0)
        return f"{f}:{k}"
    return RX.sub(r, s)
def walk(x):
    if isinstance(x, str): return fix(x)
    if isinstance(x, list): return [walk(v) for v in x]
    if isinstance(x, dict): return {k: walk(v) for k, v in x.items()}
    return x
D = "docs/ablaeufe-1216/dissection"
changed = []
for p in sorted(glob.glob(f"{D}/d2-lots/*.json")) + [f"{D}/d2-korrekturen.json", f"{D}/d2-stufen-referenz.json"]:
    raw = open(p).read(); j = json.loads(raw)
    orig = {f: e for f, e in (j.get("fichiers") or {}).items() if f in BASES} if isinstance(j, dict) and "lot" in j else {}
    j = walk(j)
    for f in orig:
        e = j["fichiers"][f]
        hs = H[f]; m = MAP[f]; tr = e["tranches"]; neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL[f] if i == len(tr) - 1 else (m(b) if m(b) is not None else max(na, b))
            touche = any((h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na) for h in hs)
            neu.append([na, nb, c + (" · " + BASES[f][1] if touche else "")])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    ind = len(raw.split("\n")[1]) - len(raw.split("\n")[1].lstrip(" "))
    new = json.dumps(j, ensure_ascii=False, indent=ind or None) + "\n"
    if raw.endswith("\n") is False: new = new[:-1]
    if json.loads(new) != json.loads(raw): open(p, "w").write(new); changed.append(p)
print("modifiés:", changed); print("douteux:", douteux); print("gardées (migration posée):", sorted(set(gardees)))

# le rappel de la même migration après la carte (l.607) : ajouté à la technique existante
p = f"{D}/d2-lots/anschlaege1.json"; raw = open(p).read(); j = json.loads(raw)
t = next(x for x in j["techniques"] if x["id"] == "anschlaege.tech.legacyMigration"); ORT = "src/modules/anschlaege/repository.js:607"
if ORT not in t["appels"]:
    t["appels"].append(ORT); ind = len(raw.split("\n")[1]) - len(raw.split("\n")[1].lstrip(" "))
    open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=ind or None) + ("\n" if raw.endswith("\n") else ""))

# aucune tranche de plus de 300 lignes : le bloc neuf (l.601-611) a la sienne
raw = open(p).read(); j = json.loads(raw); e = j["fichiers"]["src/modules/anschlaege/repository.js"]; a, b, c = e["tranches"][-1]
if (a, b) == (301, 611):
    e["tranches"][-1:] = [[301, 600, c], [601, 611, "Neu, lu 23.12 : migrationNachDerKarte : une seule attente de la carte par page, puis brettMigrationErlaubt repose la question du droit et relance la migration (l.607) ; l'échec va dans la console. Aucune écriture propre."]]
    ind = len(raw.split("\n")[1]) - len(raw.split("\n")[1].lstrip(" ")); open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=ind or None) + ("\n" if raw.endswith("\n") else ""))
