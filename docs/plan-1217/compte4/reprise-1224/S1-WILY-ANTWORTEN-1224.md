# S1 : Wily sait-il répondre ? (24.12., soir)

App montée, monde inventé, clés de production allumées. 507 phrases libres + 41 comparées à la base = 542 sans les doubles. Chaque réponse est lue par S1, pas seulement classée par le programme.

| | après-midi | ec6d9861123 (21:20) | après les réparations (21:50) |
|---|---|---|---|
| Juste | 413 sur 507 | environ 444 | 499 |
| Faux ou à côté | 4 faux + 1 à côté sur 41 | environ 50 | 3 (client du plan inconnu), réparés ensuite |
| Pas compris | 37 | 0 | 0 |
| Donnée que l'app n'a pas, dite clairement | — | 32 (compte du programme) | 24 (lues une par une) |
| Pas son droit, avec qui peut le voir | — | 16 | 16 |
| « Der Server antwortet nicht » dit à tort | — | 6 | 0 |

## Ce qui a changé
- 45 règles de phrases lues avant toutes les autres (`gesprochenNeben1224.js`) et 16 lecteurs neufs (`leser/neben1224.js`) : début et fin de Schicht, qui n'a pas travaillé depuis longtemps, qui n'est jamais allé quelque part, nuits à l'hôtel, personnes dans une voiture, Tankbelege en double, LN ouverts par Baustelle, ce que j'ai contrôlé, projets finis, leçons, qui a le droit d'écrire, plan changé ou Schicht annulée (téléphone).
- Une donnée lue mais vide ne dit plus « le serveur ne répond pas ».
- Une firme que personne ne connaît est dite « finde ich nicht », jamais le nombre de tout le monde. Un client écrit seulement dans le plan est connu.
- « Was hat sich geändert? » ne compte plus les notifications envoyées et ne montre plus de code interne.

## La carte des écrans
`scripts/wily-karte-1224/ernte.mjs` relève chaque écran, onglet, colonne, champ et nombre (91 écrans et onglets de l'Administration, qui voit tout). `fragen.txt` : 289 questions, une par champ ou nombre, posées par le profil qui le voit. Premier passage (22:00) : environ la moitié des 289 est juste ; les autres reçoivent une vue générale, « Meintest du … » ou « kenne ich nicht ». La liste des trous est écrite, je les comble par domaine : Fuhrpark, Lohn, Durchführung, Datencenter, Aufgaben, Projekte, Stammdaten, Rentabilität.
