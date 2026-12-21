# josan:ort_teilname_1121

- **Clé** : `app_config.read_from["josan:ort_teilname_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `ortTeilnameAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/lib/assistent/grammatik.js` (`lesen`, case « ort »).
- **État à la livraison** : AUS (clé neuve, 21.11.2026, lot 8 de `m3/smart-fin-1121`). Aucune migration.

## Pourquoi
Vu au navigateur (local, démo) : le Kasten s'appelle « Germersheim Bf » ; « Plane <Name> am Montag in Germersheim ein » est refusé (« Auf welche Baustelle? Es fehlt der Name des Kastens. ») et « Wer arbeitet heute in Germersheim? » ne filtre pas le lieu. Un nom à plusieurs mots n'était lu que si tous ses mots étaient dans la phrase.

## AUS (défaut)
La lecture d'hier : seul un nom complet est un lieu.

## AN
Quand aucun nom complet n'est lu : le mot porteur d'un nom de Baustelle (son premier mot d'au moins cinq lettres, hors mots de service : Demo, Baustelle, Bahnhof, Strecke, Nord, Mitte, Tunnel…), écrit en mot entier, désigne cette Baustelle **si elle est la seule à le porter**. Deux Baustellen qui le portent (« Musterstadt Nord », « Musterstadt Mitte ») : rien n'est deviné, la question en retour reste. Un mot du nom de la personne ou du client lus n'est jamais un lieu. La pastille « Verstanden » et le brouillon montrent le nom complet retenu : une lecture fausse se voit avant le oui. Vaut pour les questions (filtre du lieu) et pour les ordres (« Plane … ein »). Aucun droit ne change.

## Preuve
`src/lib/assistent/__tests__/ort-teilname-1121.test.js` (témoin des cartes ; AUS = aucun lieu ; AN = trois lectures sans ambiguïté, cinq phrases où rien n'est deviné, nom complet et autres phrases identiques).

## Avant d'allumer
Décision de métier à confirmer par le propriétaire : Josan a-t-il le droit de compléter un nom de Baustelle quand une seule correspond ?

## Retour arrière
Retirer la valeur.
