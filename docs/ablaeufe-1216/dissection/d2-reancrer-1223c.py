# C2-ROUGES-SUITE 23.12.2026 (h97) — RÉANCRAGE D2, base 3ad4ba9ac80 : même procédé que d2-reancrer-1223.py. Chaque diff et chaque fichier neuf
# ont été lus en entier le 23.12. Aucun fichier de paie ouvert. Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/d2-reancrer-1223c.py
#   puis : node …/d2-zusammenfuehren.mjs ; node …/d2-md.mjs
import json, re, subprocess, sys, glob, os
BASES = {
 "src/modules/tagesbericht/components/TagEditor.jsx": ("3ad4ba9ac80", "Relu 23.12 (diff depuis 3ad4ba9ac80) : SRV1 : le jour jugé est celui qui part (z.datum) ; des heures impossibles ne partent pas, l'écran le dit sous le champ ; un jour futur jamais enregistré dont le choix est défait n'envoie rien. Aucune écriture nouvelle."),
 "src/modules/tagesbericht/demo.js": ("3ad4ba9ac80", "Relu 23.12 (diff depuis 3ad4ba9ac80) : tagSchreibenAuf : un jour futur déjà enregistré peut être vidé (retirer sa propre absence posée d'avance, comme la migration 20261223600000). Démonstration seulement."),
 "src/modules/tagesbericht/repository.js": ("3ad4ba9ac80", "Relu 23.12 (diff depuis 3ad4ba9ac80) : planLesen passe par vorabRpc (REGEL.LEITUNG) : un profil que le serveur refuserait ne demande pas. Lecture seule."),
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

# aucune tranche de plus de 300 lignes : une tranche qui a grandi est coupée en deux au début du code changé, même constat des deux côtés
for f, coupe in (("src/modules/tagesbericht/components/TagEditor.jsx", 507), ("src/modules/tagesbericht/demo.js", 384)):
    for p in sorted(glob.glob(f"{D}/d2-lots/tagesbericht*.json")):
        raw = open(p).read(); j = json.loads(raw); e = (j.get("fichiers") or {}).get(f)
        if not e: continue
        neu = []
        for a, b, c in e["tranches"]: neu += [[a, coupe - 1, c], [coupe, b, c]] if b - a + 1 > 300 and a < coupe <= b else [[a, b, c]]
        if neu == e["tranches"]: continue
        e["tranches"] = neu; ind = len(raw.split("\n")[1]) - len(raw.split("\n")[1].lstrip(" "))
        open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=ind or None) + ("\n" if raw.endswith("\n") else ""))
