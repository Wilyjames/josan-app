# Inventaire zéro — shard 12/16 de la suite entière (M2.inv-s12)

Têtes jouées (worktrees propres, node_modules du dépôt, `npx vite build` refait, TZ=Europe/Berlin) :
- tête 32b : a/train-32b-assemblage-1111 @40765e9346 ;
- prod : coord/train-ecrans-5 @ce9a01c266.

Commande : `npx vitest run --shard=12/16 --reporter=json`.
Tête : fichiers joués 424 ; tests 4274 ; tests rouges 6 ; **fichiers rouges 2**.
Prod : fichiers joués 411 ; tests 4206 ; tests rouges 9 ; fichiers rouges 4 (les 2 de la tête + `lot-f-lesen-1111/datei-kopf-pglite.test.js` et `m2-s-chantier/ln-appelants.test.js`, verts sur la tête).
Rouges seulement sur la tête : **0**.

| shard | fichier | cas (nom du test, mot pour mot) | cause | rouge sur prod | wagon / prod | propriétaire | seul sur la tête |
|---|---|---|---|---|---|---|---|
| 12/16 | `src/__tests__/audit-schirm-rendu.test.js` | AUDIT · rendu hors ligne — kraftstoff kraftstoff/KraftstoffAusgabeRueckgabe se peint sans poison ‖ AUDIT · le même monde, sans les droits aucun écran ne montre de poison NI ne tombe quand le lecteur n'a pas le droit | `KraftstoffAusgabeRueckgabe` (nouvel écran du module kraftstoff) tombe au rendu sans ses props `ar`, `worteVon`, `heute` (« Cannot read properties of undefined (reading 'map') ») et n'est ni robuste à leur absence ni nommé dans `SANS_PROP` (audit-schirm-rendu.test.js:279) | oui | HOTFIX bureau Kraftstoff (4b) ③ (d8914b936b), en prod | M1 (via M2) — module kraftstoff | ROUGE 2/320 |
| 12/16 | `src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js` | ① la migration remplace le corps de prod, et rien d'autre avant : le corps de prod/staging ; après : le nouveau ‖ ④ mesure appels de fonction par lecture : glocke_ist_meine 1 par avis → 0 ; glocke_med_verdeckt 1 par avis de pièce → 1 par couple (quelle_id, an) ‖ ④ mesure temps (indicatif) : le Mitarbeiter lit sa cloche nettement plus vite ‖ ⑤ la migration un monde dont le corps n'est pas celui de prod n'est pas touché | le banc bâtit le monde « sans 20261110110700 », mais 20261111423100_s_komm_glocke_meldungen_adressen_index.sql (S-KOMM-07) redéfinit `glocke_meldungen` plus tard : le corps « avant » n'est plus celui de prod (md5 9c207b95… au lieu de 709f1552…), donc la garde, la mesure d'appels (0 au lieu de > 6671) et le temps tombent | oui | s-komm 423100 (7c2c3977da, train 32), en prod | A.mig + M2.chef-serveur (banc serveur-rapide à aligner sur 423100) | ROUGE 4/47 |
