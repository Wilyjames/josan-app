# W2-registres : fusion 109e0e59fc + coût de ["projekte"] parmi les lecteurs de state:dokumente

## Fusion
- `m40w2/registres-1206` @ **109e0e59fc** = c94e3d95a0 + fusion de la prod **429afa4127**, en commit à part, sans conflit. Poussée. RC a déjà donné son GO (47717f7e9f).
- Après la fusion :
  - `node scripts/echtzeit-karte.mjs --check` répond « aktuell » ;
  - w2-datenschicht et diagnose-register-projektion-lecteurs restent verts : 34 tests, 1 skipped, en UTC.

## Coût mesuré (Chromium, monde Offenbach, 1280, compte Leitung, clé AUS puis AN)
Méthode :
- je retrouve le QueryClient de l'app dans l'arbre React ;
- je joue **exactement** ce que fait `App.jsx` l.1795 sur une écriture de `state:dokumente` : un `invalidateQueries({queryKey})` par cible de `invalidierungFuer`, avec la carte régénérée (« mit ») puis la même liste sans `["projekte"]` (« ohne ») ;
- je compte les requêtes TanStack relancées et les appels REST dans les 4 s qui suivent.

Seules les requêtes **actives** (montées) relancent. Les autres ne sont que marquées périmées.

| écran | clé | requêtes `projekte` actives | relances mit / ohne | REST mit / ohne | REST en plus |
|---|---|---|---|---|---|
| Personal (hors Projekte) | AUS | 2 (`lage`, `lv-cockpit`, montées par le cadre) | 7 / 5 | 6 / 6 | aucun (lecture groupée déjà en vol) |
| Liste des projets | AUS | 3 | 6 / 4 | 5 / 3 | +2 |
| LV & Lose (Los) | AUS | 4 | 7 / 4 | 5 / 3 | +2 : lecture groupée `state:projekte,…`, `state:nachtraege`, `state:kundenkataloge` |
| Nachtrag-Modell (Los) | AUS | 4 | 7 / 4 | 5 / 3 | +2 |
| LV & Lose (Los) | AN | 5 (+ `ln-abruf-dokumente`) | 8 / 4 | 5 / 3 | +2 |
| Nachtrag-Modell (Los) | AN | 5 | 8 / 4 | 5 / 3 | +2 |

**En résumé : par écriture de dokumente et par onglet ouvert, +2 à +4 requêtes `projekte` relancées et jusqu'à +2 lectures REST (clés projets, Nachträge, catalogues).**
- Aucune relecture des 6 Mo de dokumente n'est ajoutée : la tête `state:dokumente` est lue de toute façon.
- Le coût existe **même clé AUS**, car `["projekte","lage"]` et `["projekte","lv-cockpit"]` sont montées par le cadre de l'app sur tous les écrans.
- Sous AN, `["projekte"]` n'est pas de trop : sans elle, la proposition D1 ne se rafraîchirait pas quand un LN est libéré ailleurs.

## Peut-on le limiter derrière la clé sans régénérer à la main ? Oui.
- Il suffit de donner à la requête D1 sa **propre racine**, `queryKey: ["ln-abruf-dokumente"]` au lieu de `["projekte","ln-abruf-dokumente"]`, dans `AbrufVorschlaege.jsx`, puis de **relancer le générateur**.
- Essayé sur une copie (puis remis en l'état) : le générateur sort alors `state:dokumente → … ["ln-abruf-dokumente"] …` et **`["projekte"]` disparaît de la ligne**.
- Effet :
  - AUS : coût 0, car aucune requête de cette racine n'est montée (le composant n'est monté qu'AN) ;
  - AN : la seule requête D1 relance, comme il le faut.
- Il faudrait aussi adapter un banc : `ln-abruf-branchement-1206.test.jsx` pose `setQueryData(["projekte","ln-abruf-dokumente"], …)`. On change la clé de la fixture, aucune assertion.
- **Je ne l'ai pas fait.** C'est une décision de code qui touche les deux branches : D1 rendu (le fichier) et registres (la carte à régénérer ensuite). Dis-moi si je l'ajoute à `m40w2/d1-rendu-1206`, carte régénérée comprise. Ou alors à la branche registres après la fusion de D1.

Script et mesure brute : `travail/M10/GRAND-CHANTIER/captures/D1-branchement/cout-projekte/` (`kosten.mjs`, `mesure.jsonl`).
