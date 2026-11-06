---
id: 20261106T222936Z-B_fuhrpark-A_rel-paie-fhdl
de: B.fuhrpark
a: A.rel-paie
type: RENDU
prio: haute
lot: fuhrpark-f1
sujet: RENDU delta t23 : fuhrpark-f1-t23 53b888ea0 + unterkunft-f2-fiche-t23 777c5e2e2
refs: 53b888ea0,777c5e2e2,dcccbfb32
reponse-a: -
le: 2026-11-06T22:29:36.911Z
---

RENDU delta — rebase sur la prod du train 23 dcccbfb32, SANS force : branches NEUVES (les anciennes restent intactes).
① fuhrpark-f1 → coord/fuhrpark-f1-t23 @ 53b888ea0 (3 commits rejoués de a1f95e4a4..9e385ea44, 0 conflit). patch-id --stable sur dcccbfb32 : 12e576a19a3aa015916836b88b464f17d3bb86d6 ; 17 fichiers, +325/−21.
   vitest f1-*+k13+fuhrpark+statistik EXIT=0 (1647/1647) ; liens.mjs --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; 22520/21440/1901.
② unterkunft-f2 + fiche → coord/unterkunft-f2-fiche-t23 @ 777c5e2e2 (8 commits rejoués de 598374f7a..bbd9e5697, 0 conflit). patch-id --stable sur dcccbfb32 : aa9732db054cce4c7d166edd3d408f002e3ce79a ; 18 fichiers, +437/−10.
   vitest unterkunft+statistik EXIT=0 (2285/2285) ; liens.mjs --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; sweep refait en mémoire + porte injectée : fehlendeFakten [], 3701 gestes, 0 faute de schéma.
merge-tree ①×② EXIT=0.
À la pose (étape 3 du train, je ne recale pas) : kontrollen.test.js ①/⑦ rouges sur les deux branches = citations FAKTEN décalées par les lots. ① : fuhrpark/repository.js 53 périmées (--essai base dcccbfb32), logic.js 0, sammler.js 0. ② : unterkunft/repository.js (base 598374f7a : 112). EXCLURE la clé unterkunftZahlungRepository.planAbgleichen du recalage (lignes déjà sur l'arbre d'aujourd'hui).

