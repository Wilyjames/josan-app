#!/usr/bin/env python3
# ============================================================
#  VERDICT CSS R2 (19.12, COORD2 10:40Z) · rapport clé par clé, à partir des relevés JSON du banc
#  css-verdict-r2-1219-chromium (VERDICT_OUT). Usage : rapport.py <dossier des relevés> > rapport.md
#   alle-UTC.json / alle-Europe_Berlin.json : carte complète, toutes les scènes ;
#   ref.json : carte complète, 390 et 1280 clair ; aus-<clé>.json : même chose avec cette clé seule AUS.
#  Effet visible d'une clé : une scène dont le texte ou le nombre de nœuds change quand on l'éteint.
#  Défaut attribué à une clé : un relevé présent dans ref et absent quand on l'éteint.
#  Verdict : CORRIGER (défaut attribué) ; ALLUMER (effet visible, aucun défaut) ; NON MESURÉ (aucun effet visible ici).
# ============================================================
import json, os, re, sys, collections

d = sys.argv[1]
lies = lambda n: json.load(open(os.path.join(d, n)))
norm = lambda b: (b["art"], b["n"], re.sub(r"\(\d+[×>]\d+\)", "", b["beleg"]).strip())
alle = {tz: lies(f"alle-{tz}.json") for tz in ("UTC", "Europe_Berlin") if os.path.exists(os.path.join(d, f"alle-{tz}.json"))}
ref = lies("ref.json")
TEXT = {"id", "code", "montant", "motiv", "format", "null0", "ma"}
# un relevé de TEXTE se repère par (type, scène) ; un relevé de MISE EN PAGE par (élément, scène) — le contexte d'un texte change avec ses voisins
schluessel = lambda b: (b["art"], b["n"], b["wo"]) if b["art"] in TEXT else (b["art"], norm(b)[2], b["wo"])
ref_s = set(schluessel(b) for b in ref["befunde"])

print("# Verdict CSS des 20 clés R2 (V2, 19.12.2026)\n")
print("Banc : `src/modules/v2/recette/__tests__/css-verdict-r2-1219-chromium.test.js` sur la prod b1eebe51f3. Chromium local, aucun fichier de paie lu (wache 0) :")
print("chaque module de paie est remplacé par une attrape par nom dans l'assemblage (`cssverdict/buendelnOhnePaie.mjs`, noms tirés des importeurs hors paie).\n")
print("Carte : clés AN en prod (`cssverdict/clesAnProd.txt`) + les 20 clés R2. Profils : chefin, einsatzleiter, teamleiter, verwaltung, fuhrpark, MA (e01).")
print("Écrans : Lage (kopf), Lage voll, Wochenplan, Dossier, Mein Zwilling (bureau) ; Lage, Wochenplan, Mein Zwilling, Terrain (MA). 360/390/414/1280, clair et sombre, états voll et null.\n")
print("## Relevés, carte complète\n")
for tz, j in alle.items():
    st = [x for x in j["stoer"] if "réseau" not in x]
    print(f"### {tz.replace('_', '/')} — {len(j['texte'])} scènes, {len(st)} erreur(s) de page, {len(j['attrapen'])} modules de paie remplacés par nom\n")
    c = collections.Counter(norm(b) for b in j["befunde"])
    if not c: print("Aucun relevé.\n"); continue
    print("| relevé | détail | élément | scènes |\n|---|---|---|---|")
    for (a, n, bl), k in sorted(c.items(), key=lambda x: (x[0][0], -x[1])): print(f"| {a} | {n} | {bl.replace('|', '/')} | {k} |")
    print()
    for x in st[:10]: print(f"- erreur : {x[:200]}")
    print()

print("## Verdict clé par clé\n")
print("| clé | scènes changées si AUS | défauts qui disparaissent si AUS | verdict |\n|---|---|---|---|")
for f in sorted(os.listdir(d)):
    if not f.startswith("aus-"): continue
    j = lies(f); k = j["aus"]
    diff = [w for w, t in ref["texte"].items() if w in j["texte"] and (j["texte"][w]["text"] != t["text"] or j["texte"][w]["knoten"] != t["knoten"])]
    aus_s = set(schluessel(b) for b in j["befunde"])
    weg_s = [x for x in ref_s if x[2] in j["texte"] and x not in aus_s]
    weg = sorted(collections.Counter((a, n) for a, n, _ in weg_s).items())
    st = [x for x in j["stoer"] if "réseau" not in x]
    v = "CORRIGER" if weg else "ALLUMER" if diff else "NON MESURÉ"
    szenen = sorted(set(" · ".join(w.split(" · ")[1:3]) for w in diff))
    print(f"| `{k}` | {len(diff)} ({', '.join(szenen[:6])}{'…' if len(szenen) > 6 else ''}) | {'; '.join(f'{a}: {n} ({k} sc.)' for (a, n), k in weg)[:400] or '—'} | **{v}**{' · erreurs AUS : ' + str(len(st)) if st else ''} |")
