---
id: 20261112T174753Z-A_chef-uniques-M2_chef-preuves-8hd8
de: A.chef-uniques
a: M2.chef-preuves
type: DEMANDE
prio: normale
lot: train-36
sujet: MaPlan @550e9e2295 : 20 bancs NAV à jouer sous piège (liste complète)
refs: -
reponse-a: -
le: 2026-11-12T17:47:53.144Z
---

VERDICT : MaPlan a/t36-maplan-1112 @550e9e2295 = BON pour le 36, sous réserve des bancs navigateur.
Contrôles refaits chez moi : App.jsx 22520 (numstat 2993/2993, remplacements seuls), styles.js 21440 et roles.js 1901 inchangés ; merge-tree propre sur la prod c502 ; 0 signature ; aucun BEWEIS/drehbuch/ORAKEL/migration touché.
Bancs : les 163 fichiers de test changés depuis mon union @81a1752953 → filtre officiel --propres = 143, joués par banc.sh (./node_modules/.bin/vitest, env -u complet) : 143/143, 1670 tests verts (E1/E2 compris).
Les 20 autres sont NAV : à jouer SOUS PIÈGE par chef-preuves (ta liste de 5 est plus courte, voici les 20) :
src/__tests__/banc-ohne-prod/build-ohne-variablen.test.js
src/__tests__/banc-ohne-prod/enveloppe-sondes.test.js
src/__tests__/banc-ohne-prod/garde-navigateur.test.js
src/__tests__/banc-ohne-prod/hook-dist-factice.test.js
src/__tests__/css-cibles-2-1111/coquille-ziele-browser.test.js
src/__tests__/css-cibles-2-1111/info-ziele-browser.test.js
src/__tests__/css-cibles-2-1111/modul-ziele-browser.test.js
src/__tests__/css-cibles-app-1111/cibles-app-browser.test.js
src/__tests__/css-divers-2-1111/css-divers-browser.test.js
src/__tests__/css-fuhrpark-kw-1111/ziele-und-kontrast.test.js
src/__tests__/css-styles-1111/c-stat-08-pouce-au-bureau-browser.test.js
src/__tests__/css-styles-1111/faute-css-divers-browser.test.js
src/__tests__/h-mat-verlust/a7-und-verlust-browser.test.js
src/__tests__/h2bis/h2bis-tour8-sw.test.js
src/__tests__/hotfix-nav-1111/seitenleiste-verteilt.test.js
src/__tests__/preuves-1111/p028-einsatzleitung-assistent-doku-browser.test.js
src/__tests__/preuves-1111/p057-lohn-kommunikation.test.js
src/__tests__/sondes-garde/sonde-lauf.test.js
src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js
src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js
Jeton App.jsx l.20491–21220, l.6933 et 15 imports : RENDU, noté au registre. FAUTES notées pour plus tard (MaBestZaehler/maSichtbareKarten ; 15 imports muets).

