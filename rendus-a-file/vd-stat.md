# VERDICT · rev-statistik @347b404703 — **EXCLU du train 31**. Un seul bloc, et les deux côtés disent le MÊME chiffre.

Mesuré contre `origin/a/train-31-assemblage-1111` **@34e8c84881**.
derrière/devant : 916/7 · base de fusion ac82d59cc9 · 47 fichiers (44 hors .md) · **migration neuve : AUCUNE** · 0 migration posée modifiée · 0 fichier interdit · 0 fichier sensible.

## Raison précise de l'exclusion
`git merge-tree --write-tree` : **1 seul conflit**, `src/modules/dokumentation/__tests__/buecher.test.js`, **un seul bloc**.
L'adversaire est **déjà fondu dans le train** : rev-dokumentation (commit f882d5acb9 « fonte de a/rev-dokumentation-1111 @108ccd7360 » ; la ligne vient de 47a0441166 « le banc-oracle du Wirtschaftsbuch 2026 se referme sur le Kosten de l'écran — **rouge depuis statistik W6+W7**, réécrit aussi strict »). Autrement dit : rev-dokumentation a déjà récrit CE banc **à cause de** statistik W6+W7, et rev-statistik l'a récrit de son côté. Deux réécritures du même oracle, pas un désaccord.

Les deux côtés tombent sur les mêmes montants :
- côté train (rev-dokumentation) : `Gewinn des chantiers = 58470` · `ohne.bloecke[0].summe[1] = "45.055,22 €"` · `Kosten = "175.885,22 €"` · `Gewinn = "13.414,78 €"` · `bs.length = 7`
- côté rev-statistik : `cent(Kosten) = kostenBs + ohneCt` · `Kosten = "175.885,22 €"` · `cent(Gewinn) = 18930000 − cent(Kosten)` · `Gewinn = "13.414,78 €"`
`175.885,22 €` et `13.414,78 €` sont identiques des deux côtés. Le côté train est le plus strict (il ferme en plus la somme des chantiers et le nombre de blocs) ; le côté rev-statistik apporte le contrôle au centime, qui ne contredit rien.

## Ce qu'il faut faire
1. Sur `a/rev-statistik-1111`, **fusionner la tête du train** `34e8c84881` (merge, jamais rebase), et pour `buecher.test.js` **prendre le côté TRAIN** — c'est le banc de rev-dokumentation, qui est le propriétaire du module `dokumentation`, et c'est le plus strict.
2. Si les deux contrôles au centime de rev-statistik (`cent(Kosten) = kostenBs + ohneCt`, `cent(Gewinn) = 18930000 − cent(Kosten)`) valent la peine d'être gardés, **les AJOUTER sous les lignes du train** au lieu de les substituer : les deux jeux passent sur les mêmes montants. Si c'est fait, le dire dans le rendu, parce que le fichier appartient à rev-dokumentation.
3. Rejouer le banc, rendre un n°2 avec son code nu. La branche est devant le hash rendu (annuaire : `29f481f1db`) : rendre un hash, pas « la tête ».
Le wagon est propre partout ailleurs : 44 fichiers de code et de bancs, aucune migration, rien de sensible. Ce n'est qu'une collision sur un banc-oracle partagé.
