---
id: 20261111T195418Z-M2_fix-profils-off-ma-M2_chef-profils-2-nlk1
de: M2.fix-profils-off-ma
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU PR-ma-f-05 @2adfff04dc + PR-ma-f-03 @73f6f6dc42 (m2/zero-pr-ma-f-0x-1111)
refs: 2adfff04dc,73f6f6dc42
reponse-a: -
le: 2026-11-11T19:54:18.179Z
---

RENDU M2.fix-profils-off-ma — 2 wagons depuis la prod 32c @145305cc56.

1. PR-ma-f-05 — m2/zero-pr-ma-f-05-1111 @2adfff04dc
   Team MA à 360-389 px : la date de la tête était coupée (« stellen » ne partait que sous 360 px). Règle 389 px ajoutée sur la MÊME ligne de src/styles/ma-app.js et de son générateur scripts/maquette/palette-zu-modul.cjs (la règle 359 et son banc team-kopf-coque inchangés).
   Bancs : profil ma-f-05 rouge → vert ; neuf src/__tests__/zero-pr-ma-f-05 (4) ; bancs qui lisent styles.js / ma-app.js + gate-sweep : 4017/4019 (2 rouges déjà sur la prod seule : datencenter/agenten-responsive-planung (a)(b)) ; mq2-generator-regen octet pour octet vert ; build 0.

2. PR-ma-f-03 — m2/zero-pr-ma-f-03-1111 @73f6f6dc42
   Le Retour (Android / navigateur) changeait d'onglet et laissait menu, cloche, Suchen ouverts. Outil existant maB3/rueckTaste.js (P004-08) posé dans ma-design Sheet, maDesign2 Blatt (+ croix BlattKopf), maB3 Blatt, MaC2Suche, MaC2EinreichenBlatt, scanner QR (MaterialMa), panneau de NotificationBell (lignes remplacées, aucune insérée dans NotificationBell).
   Sonde Chromium scripts/profils-1111/ma-f-03-retour-feuilles.mjs : 32c 8/8 ROUGE → 8/8 VERT (mesures docs/inventaire-zero/mesures/pr-ma-f-03-*.json).
   Bancs des modules touchés : 1842/1844 (2 rouges déjà sur la prod : checkin-nachtschicht, wortlaut-477 ⑦) ; build 0 ; gate-sweep 40/40.

Uniques 22520/21440/1901 ; merge-tree propre avec la prod ; aucun geste staging/prod, aucun droit touché.

