# Batterie 1 (tête 1602ea76d7 + bancs 055ce0ab82), sous le piège fe84f2af50, 13.11 03:48–04:21Z
Liste : lecteurs-complets ee18deeb2c..1602ea76d7, 1606 bancs, md5 30763b5de64219c637939272e76acffd (identique pour ..9995e282a6 : lecteurs-9995e282a6.txt).
Tests 16816 : 16804 verts, 7 rouges, 5 sautés.
Rouges et colonne « rouge aussi sur ee18deeb2c ? » :
- audit-gesten-und-gardes.test.js ③ : OUI
- audit-knopf-ohne-grund.test.js : OUI
- wortlaut-532-stammdaten-fiche-pglite.test.js ⑪ : OUI
- banc-ohne-prod/build-ohne-variablen.test.js : OUI
- lauf4/banc-vergleich.test.js ② : OUI (stderr UNDICI-EHPA du lanceur v1)
- lauf4/sceaux-morts-aucun-de-plus.test.js ② : OUI
- lauf4/liens.test.js ⑦ : NON → NEUF, cause : numéro de ligne cité baustelleCascade.js:3179 décalé ; CORRIGÉ en 9995e282a6 (commentaire en fin de module), vert (liens + m2-a2-droits + l-refus-6 : 28/28, 0 sortie).
Tentatives sortantes : 26 (Chromium → accounts/www.google.com, update/content-autofill.googleapis.com, android.clients.google.com, toutes refusées).
Comparaison des 21 bancs navigateur (bancs-navigateur-21.txt) : tête 9995e282a6 156/156 verts, 50 tentatives ; ee18deeb2c 156/156 verts, 75 tentatives, mêmes hôtes. Trafic propre de Chromium, pas du correctif.
Batterie 2 sur 9995e282a6 : lancée 04:37Z, ARRÊTÉE à 04:48Z pour la RELÈVE (pas de résultat). À REJOUER par la remplaçante.
