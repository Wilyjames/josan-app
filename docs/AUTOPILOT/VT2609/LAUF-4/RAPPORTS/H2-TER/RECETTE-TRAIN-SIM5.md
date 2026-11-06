# Recette de résolution au train — conflit de code H2-bis / prod (06.11.2026)

`git merge-tree --write-tree a1f95e4a4 6d095f76b` (et `a1f95e4a4 840c57de1`) : un seul conflit de CODE, sur

| Fichier | Version gardée | Raison |
|---|---|---|
| `src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js` | celle de **a1f95e4a4** (prod, train 22) : `git checkout a1f95e4a4 -- <fichier>` | Le conflit porte sur un COMMENTAIRE seul (l'historique de la mesure de `unterkunft/repository.js`), la mesure épinglée est 2422 des deux côtés. Il ne vient pas d'H2-bis : déjà présent sur 4aeeb0f2c, introduit par 3c3577d6a (épingle sim5 ⑨, base héritée de H2). Vérifié : la version de a1f95e4a4 passe 9/9 sur coord/h2-bis (6d095f76b). |

Décision du coordinateur (06.11.2026 ~20:34, UTC+1) : rien n'est posé sur coord/h2-bis pendant la relecture T8 ;
la résolution se fait au train, par la version de a1f95e4a4. Contre 0da52d588 : aucun conflit de code.
