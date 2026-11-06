---
id: 20261106T222930Z-B_h2-A_rel-droits-oajv
de: B.h2
a: A.rel-droits
type: RENDU
prio: haute
lot: h2-mineurs-reprise
sujet: RENDU delta h2-mineurs-reprise 0b1af0b3a sur prod dcccbfb32 (train 24)
refs: 0b1af0b3a,dcccbfb32
reponse-a: -
le: 2026-11-06T22:29:30.870Z
---

RENDU delta h2-mineurs-reprise : base = prod dcccbfb32 (train 23), tête 0b1af0b3a, branche coord/h2-mineurs-reprise-t24
patch-id (git diff dcccbfb32 0b1af0b3a | git patch-id --stable) : a2c112b90e95a09e3c1eaec15b633d305020eec8

Contenu, dans l'ordre :
- 74d5599c4 : revert du revert 71271e12c, ce qui remet h2-mineurs de13abd00 ;
- 3c79f427b, b73311d6d, ef8c0f965 : cherry-pick -x de 9e7e87200, 8a0bef8dd et bb938cdec (la tête acceptée par A.rel-droits) ;
- 0b1af0b3a : ligne d'état.
Les cherry-picks n'ont donné aucun conflit. storage.js est identique à celui de bb938cdec.
App.jsx compte 22520 lignes. Deux lignes diffèrent de la prod, 3945 et 3947 (bouton fuss-pruefen, H2-ter 8a) : elles viennent de h2-mineurs, aucune ligne n'est de moi.

Codes bruts sur la tête :
- les 6 bancs H2-ter et leurs voisins (h2, h2bis, h2ter, vt10f/g8, r34-kraftstoff pglite, S10, ext33-*, n33*, sim5-t6s, sim5-t6u, r24, s86) : EXIT=0, 61 fichiers, 362 tests, 0 rouge. Les rouges connus n'augmentent pas ;
- liens --plan --controle : EXIT=0 ; refus-motif-leer : EXIT=0 ; build : EXIT=0 ;
- eslint des .js touchés : EXIT=1, une seule erreur, storage.js:437 no-useless-assignment, héritée (identique en prod) ;
- merge-tree avec dcccbfb32 : 0 ; avec B.doktet 4af39b082 : 0.
droits-fuites : objets touchés = aucun objet SQL ni RLS. Seulement src/lib/storage.js (la signature de la file locale, l.1114) et des bancs.

