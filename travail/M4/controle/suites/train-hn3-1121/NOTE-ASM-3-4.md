# ASM · train HN3 69022d344d (tree 3d3f2d7976d4), tranches 3 et 4, passe-finale.sh hors piège, une à la fois, --maxWorkers=2

Les journaux restent en local ; seule cette note est au dossier.
- Tranche 3 : 1121 fichiers verts, 2 rouges, 2 sautés (1125) ; 10316 tests verts.
  1. parcours-015/garde-p015 « LE CAS RÉEL … lanceur-sur.sh » → GARDE.
  2. material/n142-transfer-braucht-eine-bestaetigung ⑨ « chaque appel passe par la fonction importée, jamais par une copie » : expected 5 to be 4. → DÉFAUT DU TRAIN.
     - Joué seul : ROUGE sur 69022d344d (1/13), VERT sur la prod N2 2fa30c8c64 (13/13).
     - Le banc compte les materialAusgegebenNotif( et exige qu'il y en ait autant que de materialMelden(materialAusgegebenNotif(.
     - Le lot n°81 48c8f82623 (clé AUS material:charge_glocke_1121) ajoute chargeGlocke(…) dans material/repository.js. Cela fait un 5e appel, hors de la forme comptée.
     - À l'auteur de choisir : l'appel en forme reconnue, ou le banc qui évolue avec un motif écrit et sa contre-épreuve.
- Tranche 4 : 1124 fichiers verts, 0 rouge, 1 sauté (1125) ; 10208 tests verts.
- p084-05 et be-2309, joués seuls sur 69022d344d, sont VERTS : 4 fichiers, 6/6 (p084-05 offline-miete-browser et verlauf-offline-s1 ; be-2309 chat et kraftstoff). Aucun n'a rougi dans mes tranches.
- Tête vérifiée avant le jeu :
  - posée sur N2 2fa30c8c64 ; 93 commits M8|M8, 92 fichiers ;
  - 0 trailer ; 0 clé refusée ; 0 commit ou patch-id exclu ; 0 migration ;
  - App 22520 / styles 21440 ; build vert.
Bilan 3-4 : 1 DÉFAUT DU TRAIN (n142 ⑨, lot n°81), 1 garde, 0 hérité, 0 charge.
