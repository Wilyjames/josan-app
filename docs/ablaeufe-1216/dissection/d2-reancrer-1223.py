# C2-ROUGES-SUITE 23.12.2026 (h96) — RÉANCRAGE D2, base 4709fdffb8d : même procédé que d2-reancrer-1218.py. Chaque diff et chaque fichier neuf
# ont été lus en entier le 23.12. Aucun fichier de paie ouvert. Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/d2-reancrer-1223.py
#   puis : node …/d2-zusammenfuehren.mjs ; node …/d2-md.mjs
import json, re, subprocess, sys, glob, os
BASES = {
 "src/modules/dokumentation/repository.js": ("4709fdffb8d", "Relu 23.12 (diff depuis 4709fdffb8d) : " + "LESER.statistik reçoit ohnePaie et lohnSumme : AN, ni taux, ni Konfig, ni Sonderfälle ne sont lus, seule la somme déposée par Baustelle entre, et une Baustelle avec Schichten sans somme est marquée lohnkostenFehlen ; sans l'option, la lecture d'hier. Aucune écriture nouvelle."),
 "src/modules/projekte/components/EinsatzProjektChip.jsx": ("4709fdffb8d", "Relu 23.12 (diff depuis 4709fdffb8d) : " + "concept:v2_identitaet_1222 : AN, une Schicht copiée montre son origine (HerkunftKopie) et un projet ambigu ses candidats (ProjektUnklar) ; la pastille d'hier est devenue la fonction Pastille ; AUS : rien d'autre. Lecture seule."),
 "src/modules/projekte/components/ProjektFacette.jsx": ("4709fdffb8d", "Relu 23.12 (diff depuis 4709fdffb8d) : " + 'identitaetAn : sous le choix du projet, la ligne « nicht zugeordnet » (NichtZugeordnet) ; AUS, le choix seul. Lecture seule.'),
 "src/modules/projekte/lvWaechterSinn1214.js": ("4709fdffb8d", "Relu 23.12 (diff depuis 4709fdffb8d) : " + "concept:v2_lv_ursache_reichweite_1222 : lvUrsacheKonstate réunit les alarmes d'une même cause (un Los, ou le total s'il sonne seul) en UN constat, avec le nombre d'alarmes et la portée ; schwere orange ou info, frist = Heute + FRIST_TAGE ; appelé par lvWaechterAusCockpit clé AN seulement. PUR, aucune écriture."),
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
# reportés à la main : l.799 (devenue 801 et 802, la même somme déposée par Baustelle) et l.972 (976 ; la migration posée garde son renvoi)
print("modifiés:", changed); print("douteux:", douteux); print("gardées (migration posée):", sorted(set(gardees)))

# fichiers neufs, lus en entier
NEU = {
 'src/modules/ln/components/ZeitbefundZumLn.jsx': 'Ligne « Vor dem Versand freigeben » du LN-Management (concept:v2_parcours_1222 ET concept:zeitbefund_ln_1214, AUS : null) : ouvre la semaine et la Präsenz du cas, puis le chemin de retour vers le même LN ; « Zeitbefund nicht gelesen » si la lecture manque. État local seulement, aucune écriture.',
 'src/modules/ln/ketteLnSchirm1223.js': "fix:kette_ln_schirm_1223 (AUS) : wochenMitLnSchirm pose ou retire la croix LN de chaque jour d'après lnManagementListe, sur une COPIE des semaines ; une semaine illisible reste telle quelle. PUR, rien n'est écrit.",
 'src/modules/ln/zeitbefundZumLn1222.js': 'PUR : zeitbefundFaelle complète les cas de lnZeitbefundOffenQuelle par la première Schicht en attente (semaine, LN, nombre) ; undefined et null restent « pas lu » et « refusé » ; fallStand : offen, frei ou nicht_gelesen. Le statut seul, aucune heure.',
 'src/modules/projekte/components/HerkunftKopie.jsx': "concept:v2_identitaet_1222 : « Kopie von … » (date et Baustelle d'origine), ou « Original nicht gelesen », ou « nicht in den gelesenen Wochen ». Lecture seule.",
 'src/modules/projekte/components/NichtZugeordnet.jsx': "concept:v2_identitaet_1222 : nombre de Schichten et d'heures de la semaine sans projet certain, et combien sans Uhrzeit ; rien à zéro. Lecture seule.",
 'src/modules/projekte/components/ProjektUnklar.jsx': 'concept:v2_identitaet_1222 : projet ambigu, les candidats (bouton vers la fiche du projet, zuSchirm), ce qui manque, qui tranche (Projektmanager). Navigation seulement, aucune écriture.',
 'src/modules/projekte/identitaet1222.js': "PUR : projektUnklar et projektFuer (deux projets réclament la Schicht : aucun, sauf si sa Projekt-Nr. désigne un seul Los ; AUS : le premier, comme hier), nichtZugeordnet (Schichten et heures ambiguës), herkunftVon (origine d'une copie par sidIndex : gefunden, nicht_gelesen, nicht_gefunden). Aucune écriture.",
}
for f, c in NEU.items():
    p = f"{D}/d2-lots/" + ("ln1.json" if "/ln/" in f else "projekte1.json"); raw = open(p).read(); j = json.loads(raw); n = sum(1 for _ in open(f))
    j["fichiers"][f] = {"lignes": n, "tranches": [[1, n, "Neu, lu 23.12 : " + c]]}
    ind = len(raw.split("\n")[1]) - len(raw.split("\n")[1].lstrip(" ")); neu_ = json.dumps(j, ensure_ascii=False, indent=ind or None) + ("\n" if raw.endswith("\n") else ""); open(p, "w").write(neu_)
