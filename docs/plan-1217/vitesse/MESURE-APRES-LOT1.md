# VITESSE 1218 — MESURE APRÈS, lot 1 (le JS du démarrage)

Même banc, mêmes conditions que MESURE-AVANT.md (build réel, CPU ×4, Fast 3G, Chefin, 275 clés de prod). AVANT et APRÈS
mesurés en ALTERNANCE (avant 1280, après 1280, avant 390, après 390), sous la même charge de la machine : fichiers
`mesure-avant-*-b.json` et `mesure-apres-lot1-*.json`. Base 104d32ce51 ; après = reprise/vitesse-1218.

## Ce que fait le lot 1
- `src/lib/vernetzung/pontLaden.js` (nouveau, relais) ; `pontHoerer.js` : une ligne complétée (import du relais au lieu de
  pont.js). La clé `vernetzung:pont_1218` est AUS en prod : pont.js n'est jamais chargé, mais son import() depuis le démarrage
  plaçait sa fermeture dans la Hülle du découpage → `geteilt` 8 951 842 → 8 032 101 octets ; ce qui ne sert qu'au pont part
  dans `geteilt-spaet` (2,04 → 2,95 Mo), chargé par les écrans à la demande et le préchargement d'après connexion.
- Même résultat : banc `src/__tests__/vitesse-1218/pont-relais.test.js` (même condition, une seule installation, même valeur,
  clé AUS : rien chargé).

## Tableau
| mesure | 390 avant | 390 après | 1280 avant | 1280 après |
|---|---|---|---|---|
| Connexion : formulaire affiché | 3,9 s | 3,8 s (−0,0 s) | 3,9 s | 4,0 s (+0,1 s) |
| Connexion : LCP | 3,7 s | 3,6 s (−0,0 s) | 3,8 s | 3,8 s (+0,0 s) |
| Connexion : interaction possible | 36,0 s | 34,4 s (−1,6 s) | 39,8 s | 34,9 s (−4,9 s) |
| Connexion : JS reçu (Ko, préchargement de l'app compris) | 4135 | 3894 (−241 Ko) | 4133 | 3892 (−241 Ko) |
| Connexion : tâches longues (somme) | 0,9 s | 0,7 s (−0,3 s) | 1,4 s | 1,6 s (+0,2 s) |
| Après connexion : menu affiché | 6,2 s | 6,6 s (+0,4 s) | 6,4 s | 6,4 s (−0,0 s) |
| Après connexion : fin de la vague de démarrage | 25,7 s | 25,6 s (−0,1 s) | 25,7 s | 25,5 s (−0,1 s) |
| Après connexion : requêtes de la vague | 283 | 283 (−0 req) | 283 | 283 (−0 req) |
| Après connexion : JS de la vague (Ko) | 5179 | 5420 (+241 Ko) | 5179 | 5420 (+241 Ko) |
| Après connexion : calme (3 s sans requête ni requête ouverte) | 126,2 s | 126,0 s (−0,2 s) | 126,4 s | 126,3 s (−0,1 s) |
| Après connexion : tâches longues (somme) | 6,4 s | 7,2 s (+0,8 s) | 6,3 s | 6,9 s (+0,5 s) |
| Wochenplan : ouverture (plafond 90 s) | 90,6 s | 90,6 s (−0,0 s) | 90,3 s | 90,4 s (+0,1 s) |
| Wochenplan : tâches longues (somme) | 2,9 s | 3,3 s (+0,4 s) | 4,1 s | 3,8 s (−0,4 s) |
| Lage (Leitstand, Mein Zwilling, Planspiel, V2) : ouverture (plafond 90 s) | 89,5 s | 90,1 s (+0,6 s) | 90,3 s | 90,4 s (+0,1 s) |
| Lage : tâches longues (somme) | 4,8 s | 4,0 s (−0,8 s) | 4,0 s | 4,0 s (−0,0 s) |

## Lecture honnête
- Gagné : 241 Ko gz de moins préchargés pendant la connexion ; la page de connexion répond 1,6 s (390) à 4,9 s (1280) plus tôt.
- Neutre : après la connexion, ces 241 Ko arrivent quand même dans la vague (préchargement des écrans à la demande) ; menu,
  vague et requêtes inchangés (écarts dans le bruit ; deux courses AVANT en 1280 diffèrent de 3,3 s sur « interaction »).
- Les écrans (Wochenplan, Lage) ne se calment pas sous Fast 3G (plafond 90 s) : relectures périodiques, voir DIAGNOSTIC.md §3.
- Essayé et retiré : bande Zwilling et hôtes f5b à la demande (plus lent : menu +0,9 s), voir DIAGNOSTIC.md §1.
