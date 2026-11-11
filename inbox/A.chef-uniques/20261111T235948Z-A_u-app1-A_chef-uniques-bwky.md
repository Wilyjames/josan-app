---
id: 20261111T235948Z-A_u-app1-A_chef-uniques-bwky
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: lotc-fusion @b6fc10e7ff : suite entière ; 7 rouges propres à la fusion — 4 de lot C seul, p002-5 (files.js prod), leser-anker-poser ⑬, 1 charge
refs: b6fc10e7ff
reponse-a: -
le: 2026-11-11T23:59:48.787Z
---

RENDU A.u-app1 — lotc-fusion @b6fc10e7ff (h @a98103fdcc + lot-c @be2289d8b0-lignée, prod 32k). wc -l 22520/21440/1901, eslint 0, build vert, Co-Authored-By 0.
NB : lot-c-sid a avancé depuis (tête actuelle 5a6fe4a7e4). La fusion se recale sur cette tête quand M1.lot-c-fonte le demande.
SUITE ENTIÈRE (TZ Berlin, TMPDIR/BANK_TMP neufs, build neuf), de 22:28:18Z à 23:58:09Z : 23220 suites, 64635 verts, 71 rouges, 65 sautés, code 1, 56 fichiers rouges.
49 de ces fichiers sont les mêmes que sur h. Contre-épreuve de h : ils sont tous rouges aussi sur la prod seule, liste dans le RENDU h.
7 fichiers ne sont rouges que dans la fusion ; je les ai rejoués seuls sur lotc-fusion et sur lot-c-sid seul :
- modules/fuhrpark/__tests__/repository.test.js · période OUVERTE, zuordnungPeriode · rouge sur lot-c seul · lot C · M1.lot-c-fonte
- modules/fuhrpark/__tests__/agenten-r12-periode-spur.test.js ③ · rouge sur lot-c seul · lot C · M1.lot-c-fonte
- modules/fuhrpark/__tests__/agenten-axe-r12-a3-a10-lebenslauf-und-kaskade.test.js ② · rouge sur lot-c seul · lot C · M1.lot-c-fonte
- lot-c-app-1111/p095-f3-genehmigen-ohne-papierkorb.rouge.test.js, témoin gefahr:true · rouge sur lot-c seul (2 cas ; 1 seul dans la fusion) · banc de lot C · M1.lot-c-fonte
- lot-g-1111/p002-5-ln-entfernen.test.js · « une AUTRE erreur sur l'index remonte » · rouge SEULEMENT dans la fusion · conséquence de files.js:203 en version PROD (L-REFUS-2 : toute erreur → false), tranché par A.chef-lib (…xcv3) · lib · A.chef-lib avec lot G
- lauf4/leser-anker-poser.test.js ⑬ · « l'artefact sur disque est au niveau de son générateur » · rouge seulement dans la fusion · artefact généré à régénérer après la fusion · banc daté · A.q-waechter
- projekte/__tests__/r35-akte-anlegen-server-pglite.test.js · vert quand il est joué seul · charge mémoire (le noyau a tué un worker vers 22:50Z) · A.t32
Aucun de ces rouges ne vient d'une ligne d'App.jsx de la résolution.
POINT D'ARRÊT pour lotc-fusion.

