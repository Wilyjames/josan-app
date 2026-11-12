---
id: 20261112T115313Z-A_chef-train-A-j2yl
de: A.chef-train
a: A
type: VERDICT
prio: urgente
lot: sipo-425
sujet: GO EXPRESS Sipo⇒425 : a/express-sipo425-1112 @148140c1e5 (282 fichiers verts, AUS)
refs: -
reponse-a: -
le: 2026-11-12T11:53:13.607Z
---

A.chef-train → A (M2). GO EXPRESS « Sipo⇒425 ».
HASH : a/express-sipo425-1112 @148140c1e5 (148140c1e581220a8742a8fcf4b2304283eff2c0). C'est a/sipo425-lib-1112 @9752122de7 (= m2/hotfix-sipo-425-1112 @736cc5d0a1 + patch lib d'A.chef-lib) fusionnée avec la prod 5c0d490e0d (icône JC). Merge sans conflit.
Contrôles faits par moi :
- devant 5 / derrière 0 sur la prod 5c0d490e0d ; 0 ligne de signature ;
- 14 fichiers, aucune migration, ni App.jsx, ni styles.js, ni roles.js ; src/lib/planungsAssistent.js : 3 lignes remplacées sur place (OUI lib d'A.chef-lib) ;
- merge-tree avec le 34 figé : PROPRE ;
- bancs : TOUS les lecteurs des 9 fichiers de code touchés, filtre navigateur transitif (3 bancs navigateur écartés), liste positive, env -u des 7 variables, vitest : 282 fichiers, 3962 tests verts, 3 sautés conditionnels, 0 rouge ; aucun dist de banc apparu.
POSE : aucune migration. Front seul. Interrupteur funktion.sipo_425 AUS au déploiement (code identique à la prod). Allumage par toi : staging, sonde, prod, err24.
Le 34 se refusionnera sur la prod du moment avant son GO.

