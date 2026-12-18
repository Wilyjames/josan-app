# VITESSE 1218 — BILAN après fusion de la pose l (7c4663d818) et DÉCISION sur le lot 1

Mesure alternée, la pose l seule contre la pose l + lots 1 et 2, mêmes conditions que MESURE-AVANT.md.

| mesure | 390 avant | 390 après | 1280 avant | 1280 après |
|---|---|---|---|---|
| Connexion : formulaire affiché | 4,7 s | 4,7 s (+0,0 s) | 4,0 s | 4,4 s (+0,5 s) |
| Connexion : LCP | 4,0 s | 3,9 s (−0,1 s) | 3,8 s | 3,9 s (+0,1 s) |
| Connexion : interaction possible | 36,7 s | 35,2 s (−1,5 s) | 36,3 s | 38,9 s (+2,5 s) |
| Connexion : JS reçu (Ko, préchargement de l'app compris) | 4160 | 3919 (−241 Ko) | 4158 | 3917 (−241 Ko) |
| Connexion : tâches longues (somme) | 1,2 s | 1,2 s (−0,0 s) | 1,5 s | 1,9 s (+0,4 s) |
| Après connexion : menu affiché | 6,4 s | 6,7 s (+0,2 s) | 6,5 s | 7,0 s (+0,5 s) |
| Après connexion : fin de la vague de démarrage | 26,3 s | 26,1 s (−0,2 s) | 26,2 s | 26,9 s (+0,7 s) |
| Après connexion : requêtes de la vague | 283 | 281 (−2 req) | 283 | 281 (−2 req) |
| Après connexion : JS de la vague (Ko) | 5228 | 5471 (+243 Ko) | 5228 | 5471 (+243 Ko) |
| Après connexion : calme (3 s sans requête ni requête ouverte) | 126,4 s | 125,9 s (−0,5 s) | 126,5 s | 126,3 s (−0,2 s) |
| Après connexion : tâches longues (somme) | 8,1 s | 9,2 s (+1,1 s) | 7,9 s | 9,5 s (+1,7 s) |
| Wochenplan : ouverture (plafond 90 s) | 90,7 s | 90,6 s (−0,1 s) | 90,4 s | 90,6 s (+0,1 s) |
| Wochenplan : tâches longues (somme) | 4,0 s | 3,1 s (−0,9 s) | 4,5 s | 5,5 s (+1,0 s) |
| Lage (Leitstand, Mein Zwilling, Planspiel, V2) : ouverture (plafond 90 s) | 89,5 s | 90,3 s (+0,7 s) | 90,0 s | 90,7 s (+0,7 s) |
| Lage : tâches longues (somme) | 5,5 s | 3,7 s (−1,9 s) | 5,0 s | 4,9 s (−0,0 s) |

## Décision : le lot 1 (relais du pont) est RETIRÉ
Trois séries alternées (lot 1 seul, lots 1+2, après fusion) :

| série | connexion : interaction possible (390 / 1280) | après connexion : tâches longues (390 / 1280) |
|---|---|---|
| lot 1 seul (MESURE-APRES-LOT1.md) | −1,6 s / −4,9 s | +0,8 s / +0,5 s |
| lots 1+2 (MESURE-APRES-LOT2.md) | −1,2 s / −4,1 s | +1,3 s / −0,5 s |
| après fusion de la pose l (ci-dessus) | −1,5 s / +2,5 s | +1,1 s / +1,7 s |

Le relais ne retire rien : il DÉPLACE 241 Ko gz du préchargement de la connexion vers `geteilt-spaet`, que le préchargement
d'après connexion charge quand même (le partagé du pont y rejoint les écrans à la demande). Le gain à la connexion n'est pas
stable, le coût après connexion revient le plus souvent. Pas un gain net : retiré (pontHoerer.js = celui de la pose l).
Ce qu'il faudrait pour un vrai gain : que `geteilt-spaet` ne soit pas préchargé au démarrage, ou que le partagé du pont
ait son propre morceau — une décision de découpage (scripts/lib/chunk-plan.mjs), hors de ce lot.

## Ce qui reste livré : le lot 2
`lib/checkliste.js`, `datencenter/deckungLage.js`, `lib/vorschauAblauf.js` lisent `weekEinsaetze` par le cache existant
(`weekEinsaetzeGemerkt`) ; profil CPU ×4 : dates.js 1 785 → 1 092 ms, woche+lohn 382 → 243 ms ; même résultat prouvé
(`src/__tests__/vitesse-1218/week-einsaetze-gemerkt.test.js`). Bénéfice net, petit devant le réseau (283 requêtes en ≈ 26 s).
