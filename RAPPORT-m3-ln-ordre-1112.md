# RAPPORT m3/ln-ordre-1112 (M3.ln-ordre)

Base : coord/train-ecrans-5 @c502a3e5b3. Phase 1 = lecture seule de src/ (aucun fichier de src/ modifié), écriture sous docs/ln-ordre/ seulement. Aucun navigateur, aucun banc lancé (lecture de code seule).

Livrables :
- docs/ln-ordre/INVENTAIRE.md — profils (role_permissions / roles.js), écrans, onglets, compteurs, 24 doublons, chemins des gestes, interrupteurs, défauts vus.
- docs/ln-ordre/KONZEPT.md — diagnostic chiffré, écran « Zu tun » par profil, 14→4 onglets + Mehr, maquettes 390/1280 avant/après, ce qui disparaît et où on le retrouve, mots changés, 5 wagons (read_from AUS), 3 questions au propriétaire.
- docs/ln-ordre/RESUME.md — 15 lignes.

## POINT D'ARRÊT
- 20:00Z–21:15 (heure locale) : reprise sur la SYNC M2 du 19:14Z (…87cw) — zone LN libérée pour ln-ordre, jeton A pour src/styles/lnModul.js.
- fait : pile REFUSIONNÉE sur la phase 2 LN @361c6f4f88, nouvelles branches « -2 » (aucune réécriture) : W2-2 @0e10269cac (feuille lnModul.js en commit à part), W1-2 @c6bf3ec98b, W3a-2 @aadf1f73f9, W6-2 @55f6ffcf59. Banc de la pile sous lanceur-piège M2 : 275/275 fichiers, 3313 tests, 0 tentative sortante.
- fait : docs/ln-ordre/DECOUPAGE.md (fichiers par wagon, zone, styles/lib, dépendances, table W6 qui peut/ne peut plus).
- anciennes branches m3/ln-ordre-w2/w1/w3/w6-1112 : REMPLACÉES par les « -2 », ne pas fusionner.
- prochaine étape : RENDU à M2 sur le bus (coord/bus-1111, de M3.ln-ordre) ; puis W5 (hors zone), W4, W7, chacun sur la pile.
