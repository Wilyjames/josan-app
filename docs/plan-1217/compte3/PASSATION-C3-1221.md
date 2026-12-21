# PASSATION du compte 3 vers l'autre compte — 21.12.2026, vers 16:50 (heure de Berlin)

Ordre du Chef : toutes les fenêtres du compte 3 enregistrent leur état et s'arrêtent ; l'autre compte reprend tout le travail.
L'état de chaque fenêtre sera ajouté plus bas, à mesure qu'elles répondent.

## Prod
- d38e6bccfa (n°165). Elle contient : Lage (haut, page entière, lot 4 de vitesse) ; Mein Zwilling « Heute zuerst » ; Planspiel L1 à L8 (L8 avec rappels annulés, SQL posé), L10, L11, L13, L14 ; rouges K-77 P1 à P4 et P6.

## Décisions du Chef du 21.12 (mot pour mot)
- « Rien n'est supérieur au concept, même pas le code de la paie. »
- « Même si ça touche la fiche de paie, on s'en fout. Tant que c'est dans le concept, ça doit être accepté. »
- « Enlevez-moi les bêtises que vous appelez règles de la paie. Je n'ai jamais instauré ça. »
- « Je n'ai jamais mis une protection de la paye. » ; « ce st vous qui avez ajouter c po moi ».
- Vérifié dans l'historique : la garde de paie des tests a été ajoutée le 19.12 par des fenêtres (be5b6b196f1, 8e91b708e68, 095dbb41c4c, 136d21d1278, 854ae004143). Ce n'est pas une décision du Chef.

## À poser ou à décider (COORD2 / autre compte)
1. c3/sans-garde-paie-1221 a008fbceed : retrait de la garde de paie de vite.config.js (tests seuls).
2. Retirer la règle « paie » de lot_fini et des portes du bus (le Chef ne l'a jamais instaurée).
3. L9 §10.5 (vue téléphone réelle par salarié) :
   - 7c42b5186a a été refusé par lot_fini et par COORD2 (n°164) ;
   - K-PS-HOTES le refaisait par copie (c3/planspiel-hotes-l9c-1221), puis statusVon (l9d) ;
   - sans la règle de paie, la version 7c42b5186a (réexport) redevient possible.
4. Rouges : à remesurer sur TOUTE la suite après le retrait de la garde.
   - Avant le retrait, la suite complète sur f25c95657b en UTC comptait 2 689 fichiers rouges, dont 679 cachés par la garde, 90 en lecture refusée et environ 1 817 en erreur sur le bouchon de paie.
   - COORD2 comptait 247 tests rouges sur 71 fichiers, sur ses 635 bancs.
5. K-77 P7 f21ad8ec4b (3 rouges corrigés), bâti sur 7c42b5186a : à refaire sur la base retenue.
6. Mission « tests lisent la paie » (compte3/besoins/MISSION-COORD2-TESTS-LISENT-PAIE-1221.md) : rendue en grande partie inutile par le retrait de la garde.

## Fenêtres du compte 3 (toutes arrêtées sur ordre du Chef)
- K-PS-HOTES session_01UVC4SuGjcfostFwVzCqg5t : Planspiel L2 à L14 livrés ; L9 et statusVon en cours.
- K-ROUGES-77 session_01UVC4SqYjvYk6WwjFrA3k2c : rouges de la liste n°157 et des listes ETAT ; P7 en attente.
- K-ROUGES-RESTE session_01UVC4SuQpnwzuXFNcNznunV : mesure de toute la suite.
- K-ROUGES-41 : arrêtée (doublon). K-N137 : finie, fusions locales non poussées.

## Fichiers utiles du bus
- PRETS.md, controle/destinations.tsv, compte3/MESSAGES-C3.md, compte3/ORDRES-C3.md, controle/rouges77/ (P5.tsv), compte3/ROUGES-41-1221.tsv.
- compte3/besoins/ : L8, L14, la mission COORD2.

## États des fenêtres (ajoutés à leur réponse)

### K-ROUGES-RESTE (arrêtée 16:42)
- WIP poussé : c3/rouges-reste-table-1221 1c420c06118 (ROUGES-RESTE-1221.tsv, ROUGES-RESTE-ETAT-1221.md).
- Mesuré SOUS GARDE sur f25c95657b, en UTC, suite complète : 32 119 suites ; 2 689 fichiers rouges, dont 2 586 hors GARDE-K77. Classes provisoires :
  - G1 (cachés par la garde) : 679 fichiers ;
  - G2 (lecture refusée) : 90 fichiers, 407 tests ;
  - B (bouchon de paie, probable) : 1 516 fichiers, 7 377 tests ;
  - A (autres, probable) : 301 fichiers, 833 tests.
- Berlin : arrêté, aucun résultat.
- Sans garde (a008fbceed9) : essai sur 3 fichiers rouges, 3/3 verts (92/92 tests). Suite complète lancée puis arrêtée : aucun total.
- Étape suivante : rejouer toute la suite sur a008fbceed9 en UTC et Berlin, classer, corriger. Aucune correction n'a été faite.
