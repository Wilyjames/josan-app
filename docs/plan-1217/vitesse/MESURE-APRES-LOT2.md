# VITESSE 1218 — MESURE APRÈS, lot 2 (le calcul du démarrage)

Ordre de la coordination (18.12) : mémoïser `weekEinsaetze` CÔTÉ APPELANTS, sans lire ni toucher lib/woche.js (zone paie).

## Ce que fait le lot 2
- Constat : la mémoïsation existe déjà — `src/lib/weekEinsaetzeCache.js` (`weekEinsaetzeGemerkt`) : une fois par semaine ET par
  état du monde (`einsatzWelt.js` : `weekEinsaetze` lit aussi conf/conf2, Durchführung, pause, catalogue — un WeakMap par la
  seule semaine serait FAUX), une copie de chaque Einsatz à chaque appel. Aucun nouveau module.
- Trois appelants hors paie y passent (une ligne d'import complétée chacun, même nom local) : `lib/checkliste.js`,
  `modules/datencenter/deckungLage.js`, `lib/vorschauAblauf.js`.
- NON branché : `zwillingRegler/leitstand/kette.js` — branché, `hf1-zeile44-eine-einheit-1213` changeait de résultat même avec
  un cache recalculé à chaque appel (ce chemin dépend de l'identité des Einsätze ; le cache rend des copies). Revenu à l'appel direct.
- Hors de portée : `unterkunft/pruefung.js` appelle `weekEinsaetze` par l'intérieur de woche.js.
- Même résultat : `src/__tests__/vitesse-1218/week-einsaetze-gemerkt.test.js` (sorties identiques par le cache et par l'appel
  direct sur la même démo ; listes et Einsätze neufs à chaque appel, une mutation n'atteint personne ; 2e passage servi).

## Profil CPU (×4, connexion → calme, temps propre ; `profil-lot2.json`)
| | avant | lot 2 |
|---|---|---|
| lib/dates.js | 1 785 ms | 1 092 ms (−0,7 s) |
| lib/woche.js + lib/lohn.js | 382 ms | 243 ms |
Le calcul de paie n'est pas changé : il est appelé moins souvent pour la même semaine.

## Tableau navigateur (alterné, mêmes conditions que MESURE-AVANT.md)
| mesure | 390 avant | 390 après | 1280 avant | 1280 après |
|---|---|---|---|---|
| Connexion : formulaire affiché | 3,9 s | 3,9 s (−0,0 s) | 4,6 s | 4,5 s (−0,1 s) |
| Connexion : LCP | 3,7 s | 3,7 s (+0,0 s) | 3,9 s | 3,8 s (−0,1 s) |
| Connexion : interaction possible | 36,0 s | 34,8 s (−1,2 s) | 38,8 s | 34,7 s (−4,1 s) |
| Connexion : JS reçu (Ko, préchargement de l'app compris) | 4135 | 3895 (−240 Ko) | 3509 | 3893 (+384 Ko) |
| Connexion : tâches longues (somme) | 0,8 s | 0,9 s (+0,1 s) | 1,8 s | 1,0 s (−0,8 s) |
| Après connexion : menu affiché | 6,3 s | 6,7 s (+0,4 s) | 6,4 s | 6,3 s (−0,1 s) |
| Après connexion : fin de la vague de démarrage | 25,6 s | 26,4 s (+0,8 s) | 26,0 s | 25,0 s (−1,0 s) |
| Après connexion : requêtes de la vague | 283 | 283 (−0 req) | 283 | 283 (−0 req) |
| Après connexion : JS de la vague (Ko) | 5179 | 5421 (+242 Ko) | 5179 | 5421 (+242 Ko) |
| Après connexion : calme (3 s sans requête ni requête ouverte) | 125,6 s | 126,2 s (+0,6 s) | 125,7 s | 125,4 s (−0,3 s) |
| Après connexion : tâches longues (somme) | 7,6 s | 8,9 s (+1,3 s) | 7,2 s | 6,7 s (−0,5 s) |
| Wochenplan : ouverture (plafond 90 s) | 90,8 s | 90,7 s (−0,1 s) | 90,4 s | 90,4 s (+0,0 s) |
| Wochenplan : tâches longues (somme) | 4,0 s | 3,6 s (−0,3 s) | 5,2 s | 3,7 s (−1,5 s) |
| Lage (Leitstand, Mein Zwilling, Planspiel, V2) : ouverture (plafond 90 s) | 89,3 s | 90,1 s (+0,8 s) | 90,1 s | 90,0 s (−0,1 s) |
| Lage : tâches longues (somme) | 4,6 s | 3,6 s (−1,0 s) | 4,7 s | 4,2 s (−0,5 s) |

## Lecture honnête
- Le gain du lot 2 se voit au profil (−0,7 s de CPU sous ×4 sur tout le démarrage) ; dans le navigateur sous Fast 3G, il est
  plus petit que le bruit d'une course à l'autre (± 1,3 s sur la somme des tâches longues, ± 0,8 s sur la vague).
- Les colonnes « après » portent aussi le lot 1 (relais du pont : −240 Ko à la connexion, interaction possible −1,2 à −4,1 s).
- Le reste du démarrage est fixé par le réseau : 283 requêtes (dont la moitié de pré-vols CORS) en ≈ 25 s sous Fast 3G.
