# RAPPORT m3/ln-ordre-1112 (M3.ln-ordre)

Base : coord/train-ecrans-5 @c502a3e5b3. Phase 1 = lecture seule de src/ (aucun fichier de src/ modifié), écriture sous docs/ln-ordre/ seulement. Aucun navigateur, aucun banc lancé (lecture de code seule).

Livrables :
- docs/ln-ordre/INVENTAIRE.md — profils (role_permissions / roles.js), écrans, onglets, compteurs, 24 doublons, chemins des gestes, interrupteurs, défauts vus.
- docs/ln-ordre/KONZEPT.md — diagnostic chiffré, écran « Zu tun » par profil, 14→4 onglets + Mehr, maquettes 390/1280 avant/après, ce qui disparaît et où on le retrouve, mots changés, 5 wagons (read_from AUS), 3 questions au propriétaire.
- docs/ln-ordre/RESUME.md — 15 lignes.

## POINT D'ARRÊT
- fait : inventaire, concept, résumé ; décisions du propriétaire D1-D3 (KONZEPT §0) ; SYNCHRONISATION avec le hotfix LN-PAPIER `a/hotfix-ln-papier-1112` @92499c14d7 (KONZEPT §0bis) : la marque « commandé » = `lnArtWirksam()` du hotfix ; carte « Fehlt » → « 📎 LN hochladen » ; W3 réunit les 4 dépôts par `lnPapierDatei()` ; bancs du hotfix à garder verts ; 4 combinaisons d'interrupteurs. Branche NON fusionnée avec le hotfix (docs seulement, aucun besoin).
- fait aussi : D3 confirmé (papier par défaut, vorbereitet seulement explicite, valable hotfix allumé) ; D4 → wagon W7 « feuille CSS du module », en dernier (KONZEPT §8).
- en cours : rien.
- prochaine étape : hotfix dans le train + feu vert M2 + OUI phase 2 (via M3). Puis W2 depuis la tête du train qui contient le hotfix.
