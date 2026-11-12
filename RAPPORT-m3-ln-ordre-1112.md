# RAPPORT m3/ln-ordre-1112 (M3.ln-ordre)

Base : coord/train-ecrans-5 @c502a3e5b3. Phase 1 = lecture seule de src/ (aucun fichier de src/ modifié), écriture sous docs/ln-ordre/ seulement. Aucun navigateur, aucun banc lancé (lecture de code seule).

Livrables :
- docs/ln-ordre/INVENTAIRE.md — profils (role_permissions / roles.js), écrans, onglets, compteurs, 24 doublons, chemins des gestes, interrupteurs, défauts vus.
- docs/ln-ordre/KONZEPT.md — diagnostic chiffré, écran « Zu tun » par profil, 14→4 onglets + Mehr, maquettes 390/1280 avant/après, ce qui disparaît et où on le retrouve, mots changés, 5 wagons (read_from AUS), 3 questions au propriétaire.
- docs/ln-ordre/RESUME.md — 15 lignes.

## POINT D'ARRÊT
- VERDICT M2 (…s4jb, 20:23Z) : pile -2 ACCEPTÉE pour la file du 36 (W2-2 0e10269cac, W1-2 c6bf3ec98b, W3a-2 aadf1f73f9, W6-2 55f6ffcf59). Ordre de fusion : W2 → W1 → W3a → W6, puis W5, W4, W7. W6 reste AUS tant que la porte serveur ne juge pas ln.
- fait : W5 `ln:ordre_unterschrift` → m3/ln-ordre-w5-1112 @8d0ff47a55 (un verbe « Zur Unterschrift senden » ; cloches non fusionnées, raison au runbook) ; série 326/326.
- fait : W4a `ln:ordre_profil` → m3/ln-ordre-w4-1112 @914b648efe (gestes refusés par la porte non offerts sur l'écran principal ; BaustellenPostfach non touché) ; série 327/327, 0 sortie.
- fait : docs/ln-ordre/W6-PORTE.md (analyse de la porte serveur : Teilrechte EXT-03 ; deux voies).
- prochaine étape : (1) lire le moteur app_state_ma_pruefen pour la voie 1 de W6-PORTE ; (2) W7 (feuille ln-ordre.css dans le module) ; (3) BaustellenPostfach pour W4 si M2 le libère.
- lanceur de bancs : scratchpad banc2.sh = filtre-transitif --propres puis lanceur-sur.sh (m2/piege-proxys-1112 @fe84f2af50) + ./node_modules/.bin/vitest run.

## POINT D'ARRÊT · 12.11 ~21:00Z · PREUVE empfang
- Branche m3/ln-ordre-preuve-empfang-1112 @e019f1d9cd (base 361c6f4f88), banc src/__tests__/ln-ordre-1112/preuve-empfang-pglite.test.js, droits de prod (copie neutre des paires rôle→permission).
- ROUGE, 3/6 : statistiker, projektmanager, material, unterkunft, fahrgemeinschaft, qm ajoutent « angenommen » sur un LN « zurück erhalten » ET « unterschrieben », par app_state ; relu en base. FUITE PROUVÉE.
- Contrôles verts : le témoin lnb écrit ; la garde est active (le statistiker qui change felder est refusé) ; MA : réponse ok, mais rien dans le document partagé (relecture 0) → pas de fuite MA.
- teamleiter : il n'est pas dans la liste des lecteurs purs, il a schreiben.dateien en prod, donc le dépôt est légitime → relève de W6, pas d'empfang.
- Aucun SQL de correction. Suite : verdict de M2, puis inventaire des écritures empfang légitimes, puis la migration derrière l'interrupteur AUS (numéro à demander à A.mig).

## POINT D'ARRÊT · 12.11 20:44Z
- Preuve étendue @1bc7af991a : empfang seule, dokument-senden seule et le gel sans signature passent tous, relus en base (6 échecs, 4 réussites). Confirme la lecture de M2.chef-serveur-2 (…caxc).
- RENDU …xvef et complément …m3dk envoyés à M2 ; demande de numéros …6osw envoyée à A.mig.
- Correction en attente des numéros : empfang neu = in:art=korrektur_angefordert, plus la transition vers « unterschrieben » bornée ; dokument-senden et dokument_archivieren : entscheidungen = gleich ; qm_freigabe à vérifier ; derrière un interrupteur AUS.
- Correction de DECOUPAGE à faire : en prod, einsatzleiter a schreiben.ln, il garde donc la décision sous W6.

## POINT D'ARRÊT · 12.11 ~21:30Z · UMLAUF-NATUR
- Branche m3/ln-ordre-umlauf-natur-1112 @592dfe1777 (base 361c6f4f88). Migration 20261112990100 (NUMÉRO PROVISOIRE, A.mig …6osw), fiche docs/schalter/ln-ordre-umlauf-natur.md, banc umlauf-natur-pglite 11/11.
- Les 4 parts v_umlauf (empfang, dokument-senden, dokument_archivieren, qm_freigabe) : entscheidungen = forme schalter (429305), read_from["dokumente:umlauf_natur"]="ein" → anhaengen + eigen in:art=korrektur_angefordert ; AUS = anhaengen d'aujourd'hui.
- La bascule vers unterschrieben n'est PAS bornée : le client s'en sert (unterschreiben, porte ohneWache). Risque résiduel nommé.
- Bancs voisins adaptés (commit à part) : ext03 « rejouable » (030200 rejouée deux fois) ; 429305 ② « inerte » (exclut les fichiers qui posent la forme schalter).
- Série des 82 bancs voisins : en cours.

## POINT D'ARRÊT · 12.11 21:35Z
- umlauf-natur + porte W6 : m3/ln-ordre-umlauf-natur-1112 @684811d0b2 (migration 990100 PROVISOIRE, banc 12/12 ; voisins 82 verts). RENDU …f7uy (M2), …ez9n (M3).
- Pile refusionnée : W6-2 @e9de79d0e9 → W5 @a2d1512533 → W4a @61684f6d97 → W7 @18b35cd6d7 → W5b @06f5483aee (W5 (b) sans src/lib).
- FAUTE css-finir-1 : m3/ln-ordre-w9-zone-1112 @49173f3310 (tête du 35), RENDU …o6zt.
- W5 (a) : déconseillé (déduplication des cloches), en attente de l'ordre de M2.
- SUITE : numéro de migration à A.mig après 22:00Z → renommer ; puis refusionner tout sur la tête finale du 35 (gel du 36 : 13.11 14:00Z, têtes vertes à 13:00Z) ; puis W7b.

## POINT D'ARRÊT · 12.11 21:45Z · TRAIN 36 (départ cette nuit, têtes vertes à 23:45Z)
- Le 35 a RÉVOQUÉ le hotfix LN-papier (2e2d8c18fc) → pile « -3 » = tête du 35 @75ab3cf2d4 + diff de chaque wagon, sans le hotfix. Les -2 (sur 361c) restent prêtes si le hotfix revient.
- umlauf-natur-3 @ebf729ac6e (20261112432100 + 432110), w9-zone @49173f3310, W2-3 1cf70f0ff9 → W1-3 248a39c667 → W3a-3 896b086dc3 → W6-3 5d1a2346c3 → W5-3 e73cf5df07 → W4a-3 e6c4b2e17a → W7-3 a02bbc19e4 → W5b-3 bd858bd314.
- Bancs : série LN sur W5b-3 340/340 fichiers (4267 tests) ; umlauf 26/26 ; contraste croisé 6/6.
- RENDU …arnk (A.chef-train), …iyfb (M2), …b145 (M3) ; bancs navigateur …5kjv (aucun à moi).
- En attente : nouveau OUI de chef-serveur-2 ; choix de la pile par M2 (-3 ou -2) ; si la tête finale du 35 bouge, re-appliquer les diffs.
- À nettoyer par une personne : 8 fichiers vides /apply-w*.err (créés par erreur à la racine, la suppression a été refusée par la garde).

## POINT D ARRÊT · 12.11 22:19Z
- chef-serveur-2 a dit OUI sur umlauf-natur v2 (…i5c9).
- Pile -3 fusionnée sur la tête du 35 @cc162b7bda : umlauf-natur-3 @1d89f96efb, w9-zone @9354ce86c8, W5b-3 @4d4b8aa244 (W2-3 56f540c913, W1-3 1676e3c529, W3a-3 7c783a2c9d, W6-3 dce9198db3, W5-3 7c95a828f0, W4a-3 f6aeff6ac4, W7-3 9146c469fe).
- Série LN 4267/4267 ; umlauf 26/26.
- RENDU …s3eg (A.chef-train), …54fc (M2), …0otc (M3).
- En attente : la tête FINALE du 35, puis le choix -3 ou -2 par M2.

## POINT D ARRÊT · 12.11 22:44Z
- Le 36 est monté par M2.chef-36 sur la BASE a5949920d9.
- Pile -3 fusionnée dessus : umlauf-natur-3 @8fe380edb0, w9-zone @f8523f416b, W5b-3 @cf2d71e0dd (W2-3 0fd75b9b54, W1-3 9a61a227bb, W3a-3 fb0ee112d0, W6-3 64378188b6, W5-3 4f242097f0, W4a-3 51967be602, W7-3 b1649712e7).
- Bancs : série 4267/4267, umlauf 26/26, contraste 6/6.
- RENDU …dbnb (M2.chef-36), copies …j3la, …u3qf, …ky3f.
- Disponible jusqu au gel de 00:15Z.
