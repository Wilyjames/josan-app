# K-ROUGES-RESTE — état au 21.12, arrêt sur ordre du Chef

1. Mesure SOUS GARDE, prod f25c95657b, UTC, suite complète en 8 lots (`--shard i/8 --reporter=json`, config du dépôt) :
   32 119 suites ; 2 689 fichiers rouges ; 2 586 après retrait des 104 chemins de GARDE-K77 (ffcd95d449).
   Classes provisoires (premier message d'erreur, sans PAIE_BOUCHON=streng) :
   G1 « No test suite found » 679 fichiers ; G2 lecture refusée 90 fichiers / 407 tests ;
   B? bouchon probable 1 516 fichiers / 7 377 tests ; A? autre 301 fichiers / 833 tests.
   Table : ROUGES-RESTE-1221.tsv (fichier, tests rouges, classe ; aucun message, aucun nom).
2. Berlin sous garde : arrêté avant le premier lot complet, aucun résultat.
3. Garde retirée sur ordre du Chef : branche c3/sans-garde-paie-1221, a008fbceed9 (d38e6bccfa + vite.config.js :
   plus de paieBouchonVite, plus de setup-paie-wache, plus de paieStackFilter ; exclusion PGlite n°48 inchangée).
   Essai : 3 fichiers rouges sous garde (k3/ma-start-rest, lauf500.querschnitt, abschluss.lohnpruefung) → 3/3 verts, 92/92 tests.
4. Suite complète sur a008fbceed9 (UTC puis Berlin) : lancée, ARRÊTÉE sur ordre du Chef avant la fin du premier lot. Aucun total.
5. Étape exacte d'arrêt : rejouer toute la suite sur a008fbceed9 (UTC, Berlin), puis classer et corriger. Aucune correction faite.
