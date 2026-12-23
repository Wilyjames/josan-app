# C2-ROUGES-SUITE 23.12.2026 (h96) — RÉANCRAGE D1, base 4709fdffb8d : même procédé que d1-reancrer-1222b.py. Chaque diff et chaque fichier neuf
# ont été lus en entier le 23.12. Aucun fichier de paie ouvert. Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/d1-reancrer-1223.py
#   puis : node …/d1-registre.mjs ; node …/d1-nachlesen.mjs (0 manque)
import json, re, subprocess, glob, os
H = "docs/ablaeufe-1216/dissection"
N = "Nachgelesen 23.12 (Diff seit {b}): "
M = "src/modules/"
BASES = {
 "src/modules/bestaetigung/repository.js": ("4709fdffb8d", "import lesungVollstaendigAn sur la ligne 33 ; l.1055, après l'écriture de conf2, la porte des Bestätigungen reçoit la carte qui vient d'être écrite (setBestaetigungsTor), seulement clé AN et dans un try. Aucune écriture nouvelle."),
 "src/modules/einsatzsteuerung/components/PlanUnterkunftHinweis.jsx": ("4709fdffb8d", "clé concept:v2_parcours_1222 (parcoursAn) : AN, le stand des nuits (unterkunftStand1222) remplace la puce par UnterkunftStand ; AUS, la puce d'hier. Lecture seule."),
 "src/modules/einsatzsteuerung/wochePruefen.js": ("4709fdffb8d", "fix:homonyme_1222 : simulationsKontext porte ersatzMaId ; ersatzNachId juge la personne par son id, et dit « Zuordnung unklar » quand un nom ne suffit pas ; ersatzSimulieren l'emprunte seulement clé AN (homonymeAn). Rien n'est écrit (schreibt: false)."),
 "src/modules/maHeute/aufgabenQuellen.js": ("4709fdffb8d", "useEinStand (planspiel:plan_konzept_1222) : clé AN et hors lecture seule, la liste commune « bei dir » remplace la liste, ids suffixés « -ein » ; AUS, ein = null, la liste d'hier. Aucune écriture."),
 "src/modules/maHeute/components/DeinStand.jsx": ("4709fdffb8d", "DeinStandKette lit la liste commune (useBeiDirStand, seulement pour la même personne) et y dépose ses maillons (teilSetzen, mémoire de la page) ; MeinWeg chargé clé planspiel:ville_terrain_1222 AN ; « Nicht gelesen » montré si une source manque ; clés AUS : la carte d'hier. Aucune écriture serveur."),
}
SCHON_HEAD = set()
ALLE = list(BASES)

def hunks(f):
    out = subprocess.run(["git", "diff", "-U0", BASES[f][0], "HEAD", "--", f], capture_output=True, text=True, check=True).stdout
    return [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", out, re.M)]
def mapper(hs, ende=False):
    def m(n):
        d = 0
        for (a, la, b, lb) in hs:
            if la == 0:
                if n > a: d += lb
                continue
            if n >= a + la: d += lb - la; continue
            if n >= a:
                if la == lb: return n - a + b
                return (b + max(lb, 1) - 1) if ende else b   # ligne remplacée : début du bloc nouveau (fin de tranche : sa fin)
        return n + d
    return m
H_, MAP, MAPE, TOTAL = {}, {}, {}, {}
for f in ALLE:
    H_[f] = hunks(f); MAP[f] = mapper(H_[f]); MAPE[f] = mapper(H_[f], True); TOTAL[f] = sum(1 for _ in open(f))

def rx(fs): return re.compile("(" + "|".join(re.escape(f) for f in sorted(fs, key=len, reverse=True)) + r"):(\d+)")
RX_ALLE, RX_OHNE = rx(ALLE), rx([f for f in ALLE if f not in SCHON_HEAD])
def ersetzen(s, R): return R.sub(lambda mo: f"{mo.group(1)}:{MAP[mo.group(1)](int(mo.group(2)))}", s)
def dump(j, raw, text=None):
    for ind in (1, 2):
        for nl in ("\n", ""):
            if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: return json.dumps(j, ensure_ascii=False, indent=ind) + nl
    # registre mis en page à la main (d1-lecture/bestdurch1.json : une entrée « "<f>": { "lignes": N, "tranches": [ » puis une
    # tranche par ligne) : seuls les blocs des fichiers touchés sont réécrits dans la même mise en page, le reste du texte reste.
    t = text
    for f, e in j.get("fichiers", {}).items():
        if f not in BASES: continue
        mo = re.search(r'^(\s*)' + re.escape(json.dumps(f)) + r': \{ "lignes": \d+, "tranches": \[\n(.*?)\n(\s*)\]\}', t, re.M | re.S)
        if not mo: raise SystemExit(f"format non reproductible : {f}")
        ein = mo.group(1) + " "
        zeilen = ",\n".join(f"{ein}[{a}, {b}, {json.dumps(c, ensure_ascii=False)}]" for a, b, c in e["tranches"])
        t = t[:mo.start()] + f'{mo.group(1)}{json.dumps(f)}: {{ "lignes": {e["lignes"]}, "tranches": [\n{zeilen}\n{mo.group(3)}]}}' + t[mo.end():]
    if json.loads(t) != j: raise SystemExit("mise en page à la main : le texte réécrit ne redonne pas le registre")
    return t

geaendert = []
# 1) renvois « fichier:ligne » des sorties de D1 (texte remplacé : le format reste)
for p in [f"{H}/D1.json", f"{H}/D1.md"] + sorted(glob.glob(f"{H}/d1-teile/*.json")):
    raw = open(p).read(); neu = ersetzen(raw, RX_OHNE)
    if p.endswith(".json"): json.loads(neu)
    if neu != raw: open(p, "w").write(neu); geaendert.append(p)
# 2) registres de lecture : renvois reportés, tranches reportées / étendues, constat sur chaque tranche touchée
for p in sorted(glob.glob(f"{H}/d1-lecture/*.json")) + sorted(glob.glob(f"{H}/d1-nachlesen-1218-*.json")):
    raw = open(p).read(); alt = json.loads(raw)
    j = json.loads(ersetzen(raw, RX_ALLE)); F = j.get("fichiers", {})
    for f in [f for f in F if f in BASES]:
        e = F[f]; hs = H_[f]; tr = sorted(e["tranches"], key=lambda t: t[0]); neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL[f] if i == len(tr) - 1 else max(na, MAPE[f](b))
            trifft = any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in hs)
            if trifft and "Nachgelesen 23.12" not in c: c = c + " · " + N.format(b=BASES[f][0]) + BASES[f][1]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt:
        aus = dump(j, raw, ersetzen(raw, RX_ALLE)); open(p, "w").write(aus); geaendert.append(p)

print("geändert:", geaendert)

# fichiers neufs, lus en entier
NEU = {
 'src/modules/einsatzsteuerung/components/UnterkunftStand1222.jsx': 'Ligne « Unterkunft » de « Plan senden » (concept:v2_parcours_1222, AUS : jamais montée) : lits prouvés sur nuits nécessaires, manques et nuits à vérifier par personne et par date ; avertit, ne bloque rien (« Senden ist trotzdem möglich »). Aucune écriture.',
 'src/modules/einsatzsteuerung/unterkunftStand1222.js': "PUR : ukBedarf dit qui a besoin d'un lit, maHausStatus si la nuit est couverte ; un lit n'est prouvé que si la maison n'est pas trop pleine et que le lit nommé n'a pas un autre occupant ; une personne sur deux Kästen dort une fois ; bereit = chaque nuit nécessaire prouvée, jamais pour zéro besoin. Aucune écriture.",
}
for f, c in NEU.items():
    p = f"{H}/d1-lecture/nachlesen1221.json"; raw = open(p).read(); j = json.loads(raw); n = sum(1 for _ in open(f))
    j["fichiers"][f] = {"lignes": n, "tranches": [[1, n, "Neu, gelesen 23.12 : " + c]]}; open(p, "w").write(dump(j, raw))
