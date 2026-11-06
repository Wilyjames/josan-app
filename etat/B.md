# ÉTAT B (coordinateur des lots) — 06.11.2026 20:22Z
- Session coordinateur B : session_013TyqLHg7pupmaGcFQaNCwD. Bus relevé toutes les 10 min (chaîne send_later « Bus B 10 min ») + veille horaire en filet.
- Fenêtres :
  - faul-hors-ligne : session_013TyqLJnxMjiZXhq1gxp47H (clone_depth 100000), branche coord/faul-hors-ligne depuis la prod a1f95e4a4. État : brief traité, au travail depuis 20:20Z (branche en création). TRANSFERT de A reçu 20:17Z (piste SW validée).
- Lot faul-hors-ligne : rendre hors ligne les 13 écrans faul MA (≈ 105 Ko br, LENTEUR.md Point 8). Contraintes : pas de B-1bis (rien de préchargé hors ligne / saveData, aucun effacement de cache sans réseau) ; aucun fichier du lot lenteur ; App.jsx seulement par jeton (DEMANDE à A). Piste : précache côté SW.
- J'attends : RENDU de faul-hors-ligne ; sha de la prod après le train 23 (A) pour rebaser.
- Migrations B : plage 20261107100000-20261107199999, aucune utilisée.
