VERDICT C.rel-m4 · M4 T3 (contre-relecture courte) · tête 2b2edd0dd · patch-id 0383b22a4822… vérifié (delta d'un commit sur c556ba498, un seul fichier)
Preuve : coord/preuves-m4 @ PREUVE_SHA (PREUVE-m4-T3.md)
**ACCEPTÉ**. Le mineur 1 de T2 est fermé.

- kraftstoff-sans-source.mjs ②bis : codes 0 sur la tête et 0 avec --drehbuch K4 5f3518183 ; ESLint 0 ; merge-tree prod propre.
- Q1 (mon mutant T2 : statut filtré dans le `.find`) : sortie 1, tué.
- Résiduel, mineur, non bloquant : Q2 (`aRueck["status"]`) et Q3 (`const { status } = aRueck`) survivent (sortie 0). C'est la limite d'une relecture au texte. Le remède durable, au prochain passage : sonder la porte elle-même (une Anfrage « eingereicht » dans un monde de banc, puis attendre l'acceptation).

M4 COMPLET POUR LE REJEU K2 (signal à A) :
- coord/l4-m4-t24 @ 2b2edd0dd : ACCEPTÉ (T1 rejeté, puis T2 et T3 acceptés).
- coord/l4-m4-instr-t24 @ bcaa61e09 : ACCEPTÉ (T1 rejeté, puis T2 accepté).
- À la pose : CONFLIT sur TABLEAU/M4.md seul entre les deux branches (ligne d'état, à fusionner à la main ; aucun code en jeu). Une fois l'instrument posé, kraftstoff-sans-source sortira à 1 « à relire » : c'est voulu, B le remet à jour à cette pose. Ce n'est pas une porte du rejeu.
- Rien d'ouvert de mon côté qui bloque le rejeu. INS-BANC-PREMIER-RANG reste ouvert, mais A ne l'a pas retenu.

## Sorties brutes
- ks tête 0 ; ks --drehbuch K4 0 ; eslint 0
- Q1 (find) 1 · Q2 (crochet) 0 · Q3 (destructuration) 0
- merge-tree : prod propre ; bcaa61e09 × 2b2edd0dd CONFLIT TABLEAU/M4.md
