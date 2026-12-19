# C 19.12.2026 (réancrage FINAL, tête de l'essai aa60adad16, A12 de RESTE-POSE-N, ordre COORD 06:48Z) — Folge von reancrer-1219c.py :
# seit 884df560b8 haben sich 8 gelesene Dateien geändert (E3 seit_blick, ROUGES 19.12 ④ festZeile, I156/I157c nurIch, E1/E2 namen_ohne_id,
# #284 Präfixliste) ; dazu verschob sich planspiel.gen.js (generiert, nur Zeilenverweise). Gleiches Verfahren : git diff von 884df560b8 bis
# HEAD, Verweise « datei:zeile » nachgeführt, Tranchen gestreckt, jede getroffene Tranche bekommt den Befund (« Nachgelesen 19.12d »).
# Danach : node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs. Keine Datei der Paie gelesen.
# Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1219d.py
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/d5bis"
B = "884df560b8"
N = "Nachgelesen 19.12d (Diff seit {b}): "
BASES = {
 "src/modules/diagnose/sammler.js": "#284 PLANSPIEL FIL : préfixe localStorage « ps1215:seit-blick: » ajouté à la liste admise (une clé par profil, heure et ids du Verlauf déjà vus). Liste seule, aucune écriture neuve ici.",
 "src/modules/planspiel1215/host/appDaten.jsx": "E3 planspiel:seit_blick_1218 (AUS : rien n'est lu, q.fil n'existe pas) : le Verlauf par tabelleLesen depuis la dernière heure lue, si rechtOderListe1219(\"verlauf.alle_lesen\", …) ; journal monté par import() de seitHost.jsx ; pulsRelesen relit le fil. Lecture seule.",
 "src/modules/planspiel1215/host/einstellen/steuerung.js": "ROUGES 19.12 ④ : la ligne de geste passe par festZeile (festZeilen1219.js) — fermée au catalogue → grise ; clé AUS : la ligne telle quelle. Aucune écriture neuve.",
 "src/modules/planspiel1215/host/leser.js": "E3 planspiel:seit_blick_1218 : aus.fil = lesenFil(q.fil) seulement si l'hôte a lu le Verlauf (AUS : les six lectures d'hier) ; erreur → « nicht gelesen ». Lecture seule.",
 "src/modules/zwillingMa/quellen.js": "I156/I157c ma:sicht_nur_ich_1219 (AUS : rien) : vue MA, une ligne n'est la mienne que par l'id (meineId), jamais par le nom ; eigeneEinsaetze/eigeneUnterkuenfte. Lecture seule.",
 "src/modules/zwillingRegler/q2/NotationFakten.jsx": "E1 fix:namen_ohne_id_1219 (AUS : l'id comme hier) : un nom manquant s'affiche « eine Person », jamais l'id. Ansicht nur.",
 "src/modules/zwillingRegler/raccord7/MaZwilling.jsx": "I156 ma:sicht_nur_ich_1219 (AUS : la liste telle quelle) : la prochaine Schicht filtrée par eigeneEinsaetze(…, ma.id). Ansicht nur.",
 "src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js": "E2 fix:namen_ohne_id_1219 (AUS : comme hier) : l'affichage d'une personne sans nom dit « eine Person », jamais une maId ; l'appariement garde nameVon. Aucune écriture neuve.",
}
GEN = {"src/modules/planspiel1215/host/planspiel.gen.js"}   # generiert : nur Zeilenverweise, kein Befund
# planspiel.gen.js : D5 verwies noch auf den Stand 918e7b5904 (letzter Commit, in dem « const merken = () => … SPEICHER » auf Z. 15153 stand) ;
# reancrer-1219c.py hatte die generierte Datei nicht nachgeführt. Eigene Basis für sie, damit jeder Verweis auf seine Zeile fällt.
BASIS_JE = {"src/modules/planspiel1215/host/planspiel.gen.js": "918e7b5904"}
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
            if f in BASES and trifft and "Nachgelesen 19.12d" not in c: c = c + " · " + N.format(b=B) + BASES[f]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
