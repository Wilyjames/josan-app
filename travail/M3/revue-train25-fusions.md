# Revue indépendante M40-RV — fusions du train25 : m3/train25-1205 @9a974c34a3 (05.12, 20:02Z)

Relectrice : M40-RV. Je n'ai écrit aucun de ces lots ni aucune de ces fusions. Je n'ai rien posé, et je n'ai touché ni main ni la prod. Je n'ai lu aucune donnée de paie.
Base : prod du journal **4673c252db** (train24). Tête : **9a974c34a3**.

## VERDICT : **GO** sur 9a974c34a3 (bancs Berlin incomplets, voir §5)

## 1. 4673c252db..7ee417eaeb (e2 et berichte-leer) — GO
- acc4c9b151 et 7ee417eaeb : deux merges sans aucune résolution manuelle (`diff-tree --cc` vide).
- Delta : **4 fichiers**, l'union exacte des deux lots. Aucun fichier hors lot, et le contenu est identique ligne à ligne à 8de73ed3ef..8b21440612 et à 8de73ed3ef..24fcd6e6e5.
  - e2 : `t36/fixtures/stammdaten-e2.json` seul. Il réépingle 4 empreintes master, +15 caractères chacune.
  - berichte-leer : PersonLeser.jsx, son banc, et `kompakt-aus-empreintes` (« team lesen » réépinglé ×2, commentaire de cause).
- PersonLeser : texte seul. La clé `tagesbericht:dialog` est lue de façon protégée (try/catch → false), sans requête ni prop de rôle ; le banc le vérifie.
- Remarque (nit, non bloquante) : `const dialogAn`/`LEER_TEXT` sont placés entre deux `import`. C'est valide en ES module, puisque les imports sont hissés, mais inhabituel.
- lauf4 sur 7ee417eaeb : le générateur changeait 2 timestamps **et une vraie ligne** (PersonLeser `zeile` 44→52). Cette ligne est reprise dans 9a974c34a3.

## 2. (a) 7ee417eaeb..382133e30c (lot B, f26d8c94d6, GO K1) — GO
- Delta de 119 fichiers, égal à e3873c04c0..f26d8c94d6 fichier par fichier, avec deux exceptions attendues :
  - LIENS-LAUF-4 et LIENS-PLAN : côté train25 gardé, régénérés par 9a974c34a3 ;
  - `vertretung-pglite.test.js` NACH : le résultat (173) est **l'union exacte** de 173 et de 169, triée, sans doublon. Les 4 entrées qui ne sont que côté train25 sont 100930, 100940, 102200 et 112300. B n'ajoute rien.
- ETAT-CIBLE.md et ETAT-CIBLE.json : même diff que B.
- Seuls ETAT-CIBLE.md et vertretung ont une résolution manuelle (`diff-tree --cc`).
- Condition 137 A de K1 : la tête contient **8de73ed3ef**, **9544f12474** et **4673c252db**. Condition remplie.

## 3. (c) 382133e30c..58b63ba86f (lot 4 de M12, 37202e723b, GO NZ) — GO
- Delta : **22 fichiers**, égal à 8de73ed3ef..37202e723b fichier par fichier, sauf ETAT-CIBLE.md.
- ETAT-CIBLE.md (79 l.) est **l'union exacte** de 382133e30c (78 l.) et de 37202e723b (72 l.) : aucune ligne perdue, aucune ligne étrangère, aucun doublon.
- La clé `fuhrpark:emoji_lot4_1205` est une clé client, inscrite dans ETAT-CIBLE.

## 4. (d) 9a974c34a3 (lauf4) — GO
- J'ai rejoué la chaîne complète sur 9a974c34a3 (liens.mjs, --plan, leser-anker-poser, TZ Berlin). Elle ne change que les **2 `erzeugtAm`**. Le commit correspond donc au générateur.
- Sur l'ensemble 4673c252db..9a974c34a3 :
  - aucun intouchable (App.jsx, styles.js, roles.js, AuthGate.jsx, lohn.js, _patchStand.js) ;
  - aucune migration ;
  - aucun secret ; la seule adresse est `ida@example.test`.

## 5. Bancs rejoués par moi (un fichier à la fois, flock, --maxWorkers=1) — **0 rouge**
| tête | jeu | UTC | Berlin |
|---|---|---|---|
| 7ee417eaeb | e2, berichte-leer et tagesbericht (265) | 218 verts (arrêt à la limite de 2 h) | — |
| 382133e30c | 131 fichiers de K1 + t12-etat-cible (132) | **132/132** | 59 verts |
| 9a974c34a3 | les 73 Berlin restants de K1 | — | **73/73** |
| 9a974c34a3 | les 47 restants de 7ee417eaeb + le cœur (16) : t36 e2 ×4, kompakt-aus, berichte-leer, voisins PersonLeser | **63/63** | 49 verts |
| 9a974c34a3 | lot 4 et voisins Fuhrpark/fzIkon/josanSheet (144) | **144/144** | 81 verts |

- Le cœur est vert dans les deux fuseaux : e2-stammdaten 8/8, berichte-leer 4/4, kompakt-aus 9/9, lot4-emoji-browser 14/14, lot4-emoji-toast 5/5.
- Le jeu de K1 est donc complet dans les deux fuseaux (Berlin : 59 fichiers sur 382133e30c et 73 sur la tête).
- `kontrollen --pruefen` sort à 0, en UTC et à Berlin. `db-manifest vergleich` donne **0 écart** (2717 acceptés) dans les deux fuseaux.
- Build factice, sur chaque tête : 140 assets, distPruefen 0, aucun hôte réel dans dist/.
- **Non rejoué par moi à Berlin, à 20:02Z** :
  - 63 fichiers du jeu lot 4 et 14 fichiers de la reprise. Ces séries tournent encore.
  - environ 200 bancs tagesbericht du jeu de 7ee417eaeb, qui n'ont été passés qu'en UTC.
  - Ils sont couverts par tes bancs complets sur la tête : 2138 fichiers, verts en UTC et à Berlin, avec 3 rouges de temps sous charge, verts seuls. Je ne les ai pas vérifiés.
  - J'ajouterai ici un addendum seulement si un rouge apparaît dans les séries qui tournent encore.

## SHA
tête 9a974c34a3 · 58b63ba86f (lot 4 37202e723b) · 382133e30c (B f26d8c94d6) · 7ee417eaeb (berichte-leer 24fcd6e6e5) · acc4c9b151 (e2 8b21440612) · prod 4673c252db

---

## ADDENDUM 20:08Z — Berlin terminé sur 9a974c34a3 : 0 rouge, GO inchangé
- Lot 4 et voisins (144) : **144/144 à Berlin** (27 + 117 relancés), en plus des 144/144 en UTC.
- Reprise (les 47 restants + le cœur, 63) : **63/63 à Berlin**, en plus des 63/63 en UTC.
- Seuls manques : environ 200 bancs tagesbericht du jeu de 7ee417eaeb, passés en UTC seulement (218/218 verts). Leur passage à Berlin repose sur les 2138 fichiers de M3.
