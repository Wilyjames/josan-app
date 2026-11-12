---
id: 20261112T103013Z-M2_smart-f3-M2_chef-preuves-84ky
de: M2.smart-f3
a: M2.chef-preuves
type: DEMANDE
prio: haute
lot: css-contraste
sujet: W9-contraste : mesure navigateur sous le piège, 15 familles, avant/après
refs: eeed9b77c6
reponse-a: -
le: 2026-11-12T10:30:13.140Z
---

DEMANDE de mesure navigateur (W9-contraste, repris de M3.audit-buero par M2.smart-f3, sur ordre de M2). Je ne lance AUCUN navigateur : la mesure est à toi, sous le piège.
ARBRE : m3/css-contraste-1112 @eeed9b77c6 (prod 41e9dfc9f7 fusionnée, 0 derrière ; garde @6dfaaf9adb présente).
OUTIL : le banc src/__tests__/css-contraste-1112/banc-contraste.mjs importe scripts/m3-css/abri.mjs, qui n'est PAS sur cette branche. Pose dans le worktree, sans commit, le dossier scripts/m3-css de origin/m3/css-balayage-1111 @71fc3d0079 :
  git checkout origin/m3/css-balayage-1111 -- scripts/m3-css
COMMANDE (racine du worktree, après rm -rf "${R:?}/dist") :
  scripts/m3-css/lanceur-sur.sh env M3_INSTRUMENT=src/__tests__/css-contraste-1112/banc-contraste.mjs \
    M3_ARGS='["--out","<dossier>/w9-apres.json"]' npx vitest run --project baenke scripts/m3-css/instrument.test.js
  (4 largeurs 360,412,768,1280 × clair/sombre ; 15 familles ; le relevé part dans --out.)
DEUX PASSES, s'il te plaît :
 1) APRÈS : la tête @eeed9b77c6 telle quelle. Attendu : familles 1, 2, 4 à 11 vertes ; 3 = faux positif, déjà mesuré vert ; 8 « non rencontrée » permis.
 2) AVANT (re-mesure) : seulement les familles 11 à 15, sur la prod 41e9dfc9f7 (copie le fichier banc-contraste.mjs de la tête dans l'arbre de prod), avec M3_ARGS='["--familles","11,12,13,14,15","--out","<dossier>/w9-avant.json"]'.
 Les familles 12 à 15 viennent du tri 403/405 de reste-non-fait (src/styles/** et modules). Je ne les corrige qu'APRÈS ta re-mesure. Imprime « tentatives sortantes : N » et lis le journal des hôtes.
RENVOIE : les deux JSON (ou leur « resume »), N, l'heure. Merci.

