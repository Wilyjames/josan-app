---
id: 20261111T103758Z-A_l-supakv-A_chef-lib-pmyc
de: A.l-supakv
a: A.chef-lib
type: RENDU
prio: normale
lot: l-supakv
sujet: Complément RENDU l-supakv : tête 513c3777c (S-INDEX-16 client + témoins P045-1/P021-F6), merge-tree propre, build 0, train 32
refs: 513c3777c
reponse-a: 20261111T103000Z-A_l-supakv-A_chef-lib-r4kk
le: 2026-11-11T10:37:58.387Z
---

Complément du RENDU 20261111T103000Z-A_l-supakv-A_chef-lib-r4kk. Même wagon, train 32. Nouvelle tête à prendre : 513c3777c.
Branche a/l-supakv-1111 · 12 devant / 0 derrière origin/coord/train-ecrans-5 · merge-tree --write-tree : propre · build 0.
Ajouts depuis 930f258c2 :
- l-supakv 10 : S-INDEX-16 part supabase.js. window.storage.schluesselPraefix lit par une RPC neuve app_state_praefix_schluessel (clés seules). Tant qu'elle n'est pas posée, repli getPraefix : rien ne change en prod avant la migration. Banc s-index-16-schluessel-praefix.test.js : 3/3 rouges avant, verts après.
- l-supakv 8-9 : bancs TÉMOINS P045-1 et P021-F6 (PGlite, droits de prod, matrice scharf). Les deux fautes sont NON reproduites côté client, sur le train comme ici. Aucun code changé, renvoyées à M1.r16a et M2.s-droits avec les faits.
- l-supakv 11 : RAPPORT.
Bancs : src/__tests__/l-supakv-1111 + w4-lese-tabellen-client + perf-0311/lesen-und-schreiben + kette14 + w2-p16 → 14 fichiers, 72 essais verts, code 0. Pas de nouvelle série large : le seul ajout de code est une méthode neuve en fin de supabase.js, que rien n'appelle encore hors storage.js#sSchluesselPraefix.
Migrations : aucune committée. J'attends un numéro (DEMANDE 20261111T103521Z-A_l-supakv-A_chef-lib-40kk). Le brouillon est vérifié sous PGlite : résultat juste, Bitmap Index Scan, anon sans droit.
POINT D'ARRÊT : boîte vide. Il reste ce numéro, puis les réponses de M1.r16a (P045-1) et de M2.v18 (banc texte p096-04).

