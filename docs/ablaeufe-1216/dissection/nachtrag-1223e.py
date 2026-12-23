# C2-ROUGES-SUITE 23.12.2026 (h97a) — les six fichiers neufs de la réunion, LUS en entier, et une écriture dérivée, inscrits.
# Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/nachtrag-1223e.py, puis les cinq assembleurs.
import json
D = "docs/ablaeufe-1216/dissection"; M = "src/modules/"
def n(f): t = open(f).read(); return len(t.split("\n")) - (1 if t.endswith("\n") else 0)
def lade(p): return json.load(open(p))
def schreibe(p, j):
    raw = open(p).read(); e = "\n" if raw.endswith("\n") else ""
    ind = next((i for i in (1, 2) if json.dumps(json.loads(raw), ensure_ascii=False, indent=i) + e == raw), 1)
    open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=ind) + e)
def gelesen(j, liste):
    for f, c in liste.items(): j["fichiers"][M + f] = {"lignes": n(M + f), "tranches": [[1, n(M + f), "Neuf, lu en entier le 23.12 : " + c]]}

p = f"{D}/d1-lecture/nachlesen1221.json"; j = lade(p)
gelesen(j, {
 "ma-design/FeierabendHeute.jsx": "le bouton « Feierabend » sur Heute : seulement « Vor Ort » déjà dit, Schicht commencée, semaine lue, jamais en lecture seule ; le clic passe par praesenz (planGesten.js), la même porte que le Plan, un seul envoi à la fois ; déjà dit : l'heure, sans bouton.",
 "maHeute/useAnwesen.js": "relit une fois state:anwesen à l'ouverture de Team et du Check-in ; lecture tombée : la copie du même compte reste ; aucune écriture au magasin.",
 "maHeute/vorOrtAb.js": "« Vor Ort » offert à partir de 3 heures avant le début ; plus tôt, la phrase dit l'heure ; heure illisible : jamais « trop tôt » ; pur."})
schreibe(p, j)
TECH = {"id": "maDesign2.dochKommenGlockeZurueck", "appels": [M + "maDesign2/plan/planGesten.js:47"], "raison": "Dérivée de « Ich kann doch kommen » (dochKommen) : retire la cloche de l'Absage après l'envoi du message neuf ; refusée, la cloche reste. Le geste lui-même (un message dans state:msgs et maMeldungSenden) n'est pas encore un geste de D1 : à inscrire au prochain relevé"}
p = f"{D}/D1.json"; j = lade(p); j["techniques"].append({**TECH, "teil": "mab"}); schreibe(p, j)
p = f"{D}/d1-teile/mab.json"; raw = open(p).read()   # mis en page à la main : un ajout de texte
a = '"techniques": ['; assert raw.count(a) == 1; raw = raw.replace(a, a + "\n    " + json.dumps(TECH, ensure_ascii=False) + ","); json.loads(raw); open(p, "w").write(raw)
for name, f in {
 "ln1": {"ln/lnFrischNachUrteil.js": "après une décision sur un LN, clé fix:ln_frisch_nach_urteil_1222 : AN, l'écran relit state:ln au lieu d'y reposer sa copie d'avant ; relecture tombée ou vide : rien n'est posé ; AUS : comme hier."},
 "projekte1": {"projekte/handlungsbedarf.js": "les trois positions les plus pressantes d'un Los et la première facture non payée, sorties mot pour mot d'alarmZentrale.js pour couper un cycle ; sans prognose, le dit ; pur."},
 "tagesbericht1": {"tagesbericht/ruhigeSignale1223.jsx": "clé perf:app_tempo_1223 : enveloppe de « Mein Zwilling » qui redessine quand le Worker a compté ; une clé éteinte : l'écran seul ; aucune écriture."}}.items():
    p = f"{D}/d2-lots/{name}.json"; j = lade(p); gelesen(j, f); schreibe(p, j)
print("inscrit")
