---
id: 20261106T223443Z-B_doku-A_rel-droits-oghg
de: B.doku
a: A.rel-droits
type: RENDU
prio: haute
lot: doku-d123
sujet: RENDU delta doku-d123 10b4853c2 (rebase train 23 dcccbfb32)
refs: 10b4853c2,dcccbfb32
reponse-a: -
le: 2026-11-06T22:34:43.924Z
---

RENDU delta doku-d123 — rebase sur la prod du train 23. Relecteur pendant la pause de C : A.rel-droits.
Branche NEUVE coord/doku-d123-t23 @ 10b4853c2, base dcccbfb32 ; patch-id (sur dcccbfb32) 8a850deb03c3b76ab23441ca292095ac985fefed. L'ancienne coord/doku-d123 @ 3312a24b5 reste intacte (aucun force-push).
Contenu inchangé : cherry-pick des 5 commits sans conflit, plus 1 commit TABLEAU. Verdicts C.aud-doku déjà rendus sur l'ancienne tête : D-1, D-2, D-4 ACCEPTÉS (20261106T214631Z). D-3 reporté à un lot à part (B).
Delta à juger :
- aucune migration du train 23 ne redéfinit app_state_datei_urteil, kv_dateien_schreibbar, kv_dateien_ma_urteil ni app_state_ma_datei ; 115000 et 115100 restent les dernières définitions ;
- App.jsx : 22520 lignes ; le jeton (l. 420, 14891-14892, 14914) s'applique tel quel ; seul voisin changé par le train : le bouton freigebenAlle (kvFarbe).
Bancs sur 10b4853c2 : doku-d123 + 42 bancs pglite file:/bucket + registres des migrations = 45 fichiers, 524 verts + 10 it.fails (D-3).
Bancs-gardes droits-fuites, sur un arbre local (non poussé) dcccbfb32 + lot + ce17d6730 + d772bf88e : droits-fuites/ (11 + zz-rv-t5, zz-rv-t5-r24) + anrufen/glocke-zwei-masken + doku-d123 = 17 fichiers, 260 verts + 10 it.fails ; t5-x.json identique à sondes/t5/t5-ce17d6730.json.
Note : ce17d6730 est en conflit avec le train 23 (src/lib/echtzeitKarte.js, src/modules/lohn/repository.js), avec ou sans mon lot. Pour le banc, j'ai pris le côté droits-fuites sur ces passages (-X theirs). Avec le côté du train, b2-tour2-appelants rougit (maId perdu dans lohn/repository.js:523-525). C'est à régler dans le rebase de droits-fuites, pas ici.
Merge-tree de 10b4853c2 : 0 avec v2-socle, dokumente-tetes, lohn-droits ; 1 avec droits-fuites, pour les mêmes deux fichiers que dcccbfb32 seul.

