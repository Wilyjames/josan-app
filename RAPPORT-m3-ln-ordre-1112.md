# RAPPORT m3/ln-ordre-1112 (M3.ln-ordre)

Base : coord/train-ecrans-5 @c502a3e5b3. Phase 1 = lecture seule de src/ (aucun fichier de src/ modifié), écriture sous docs/ln-ordre/ seulement. Aucun navigateur, aucun banc lancé (lecture de code seule).

Livrables :
- docs/ln-ordre/INVENTAIRE.md — profils (role_permissions / roles.js), écrans, onglets, compteurs, 24 doublons, chemins des gestes, interrupteurs, défauts vus.
- docs/ln-ordre/KONZEPT.md — diagnostic chiffré, écran « Zu tun » par profil, 14→4 onglets + Mehr, maquettes 390/1280 avant/après, ce qui disparaît et où on le retrouve, mots changés, 5 wagons (read_from AUS), 3 questions au propriétaire.
- docs/ln-ordre/RESUME.md — 15 lignes.

## POINT D'ARRÊT
- PHASE 2 LANCÉE (12.11, ordre direct du propriétaire : « ne me demande plus rien, passe à l'autre phase toi-même »). Règles tenues : chaque wagon sur sa branche, depuis la tête du hotfix LN-PAPIER (a/hotfix-ln-papier-1112 @92499c14d7, pas encore dans le train), derrière un interrupteur AUS ; rien dans le train, pas de PR, pas de navigateur.
- fait : W2 `ln:ordre_reiter` → branche m3/ln-ordre-w2-1112 @461291ca88 (4 groupes, entrée « Nach Tag », Vorbereiten dans Mehr) ; banc w2 10/10 ; série LN + hotfix + design 212/212 (design.scroll-ueberall exclu : navigateur, pour M2.chef-preuves).
- fait : correction du diagnostic (le bandeau n'affichait déjà que 2-3 onglets, lnModul.js:24-28).
- fait : W1 `ln:ordre_kopf` → m3/ln-ordre-w1-1112 @bc4ce9fa4e (4 tuiles + bandeau OHNE LN retirés sous AN, tête dit « ohne RE ») ; banc 5/5.
- fait : W3a `ln:ordre_zutun` → m3/ln-ordre-w3-1112 @3faa6d5c39 (« Prüfen » sur la lecture Eingang → ligne complète du dossier) ; banc 3/3 ; série 271/271.
- en cours : W6 (décision = droit `ln`, D1) sur m3/ln-ordre-w6-1112, empilée sur W3.
- prochaine étape : W6 → W5 → W4 → W7, chaque wagon empilé sur le précédent. Lanceur de bancs : env -u VITE_SUPABASE_* et proxys d'outils, liste filtrée par filtre-transitif.mjs --propres (m2/filtre-nav-1112), ./node_modules/.bin/vitest run.
