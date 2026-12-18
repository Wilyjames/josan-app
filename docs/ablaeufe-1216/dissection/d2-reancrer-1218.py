# Réancre les "fichier:ligne" des lots D2 sur le code actuel (diff base→HEAD), et met à jour les tranches du registre.
import json, re, subprocess, sys, glob, os
os.chdir(sys.argv[1])
BASES = {
 "src/modules/tagesbericht/components/MeinZwilling.jsx": ("2dbb830839", "Relu 18.12 (diff depuis 2dbb830839) : imports mzSignaleJumeau/profileZeile ; holen passe par meinZwillingSignale (clé AN) ; FIX-SERVEUR B1 « frei » = nicht freigegeben (zwilling:freigabe_vorab_1216) ; textes des signaux par mzSignalText. Aucune écriture nouvelle : mêmes appels (meinZwillingLesen, melden, quittieren)."),
 "src/modules/tagesbericht/components/MeineSchritteV2.jsx": ("f3a5952189", "Relu 18.12 (diff depuis f3a5952189) : ADAPT JUMEAU — profileVon (jumeauAn, kontoProfile, verlaufAkteur) ; texte selon la clé. Lecture seule, aucune écriture."),
 "src/modules/tagesbericht/meineSchritteV2.js": ("f3a5952189", "Relu 18.12 (diff depuis f3a5952189) : la table vient de la porte katalogTor (katalogFuer/katalogTabelle ; AUS = profilVerteilungV2.json) ; vue par compte à plusieurs profils (meineSchritteSichtKonto) ; GF avec ses pas sous jumeau. Lecture seule, aucune écriture."),
 "src/modules/tagesbericht/netzSteuerung.js": ("05e4c58f44", "Relu 18.12 (diff depuis 05e4c58f44) : VERNETZUNG V2 — stufenGrenze lit le plafond du lecteur unique (leserAn, netzGrenzeMax) ; stufenGrenzeVernetzt rend le texte. Lecture seule, aucune écriture."),
 "src/modules/tagesbericht/netzVorschlaege.js": ("c9b2e63b5e", "Relu 18.12 (diff depuis c9b2e63b5e) : import ligne 26 (katalogTor, altWeg1217, vorabRpc) ; lesen() filtre les anciens Modelle (ohneAlteAblaeufe) ; netz_zwilling_verlauf passe par la garde vorabRpc (REGEL.LEITUNG) ; jumeauVerlauf sous clé. Lectures seulement : aucune écriture nouvelle, les appels d'écriture sont les mêmes, décalés d'une ligne."),
 "src/modules/tagesbericht/repository.js": ("8113e575a1", "Relu 18.12 (diff depuis 8113e575a1) : import freigabe1216 (l.114) ; meinZwillingLesen refuse avant l'envoi si la porte n'est pas libérée (vorabGesperrt) et retient le refus (refusMerken). Lecture seule ; les appels d'écriture sont les mêmes, décalés de 1 à 3 lignes."),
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
