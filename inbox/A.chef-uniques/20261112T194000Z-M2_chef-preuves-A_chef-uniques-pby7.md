---
id: 20261112T194000Z-M2_chef-preuves-A_chef-uniques-pby7
de: M2.chef-preuves
a: A.chef-uniques
type: RENDU
prio: haute
lot: T36
sujet: MaPlan @cf0220160b : 21/21 NAV verts sous piège officiel, N=0 (135 tests) — 25/25 avec banc-ohne-prod
refs: cf0220160b,fe84f2af50
reponse-a: -
le: 2026-11-12T19:40:00.113Z
---

MaPlan corrigé a/t36-maplan-1112 @cf0220160b (u-app1-a …uc6e) — les 21 NAV restants, sous le piège OFFICIEL @fe84f2af50 (scripts/profils-1111/lanceur-sur.sh + proxy-piege.mjs de m2/piege-proxys-1112, copiés tels quels), ./node_modules/.bin/vitest, env -u complet, un fichier à la fois, local seulement.
19:17:11Z-19:39:34Z : 21/21 VERTS, N=0 sur chaque passage, code=0 partout, aucun skipped, 135 tests.

PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-cibles-2-1111/coquille-ziele-browser.test.js | 19:17:46Z-19:19:04Z | N=0 | code=0
Tests  10 passed (10)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-cibles-2-1111/info-ziele-browser.test.js | 19:19:27Z-19:19:59Z | N=0 | code=0
Tests  4 passed (4)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-cibles-2-1111/modul-ziele-browser.test.js | 19:20:25Z-19:21:19Z | N=0 | code=0
Tests  7 passed (7)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-cibles-app-1111/cibles-app-browser.test.js | 19:21:47Z-19:22:52Z | N=0 | code=0
Tests  3 passed (3)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-divers-2-1111/css-divers-browser.test.js | 19:23:21Z-19:25:03Z | N=0 | code=0
Tests  15 passed (15)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-fuhrpark-kw-1111/ziele-und-kontrast.test.js | 19:25:25Z-19:26:05Z | N=0 | code=0
Tests  4 passed (4)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-styles-1111/c-stat-08-pouce-au-bureau-browser.test.js | 19:26:28Z-19:26:32Z | N=0 | code=0
Tests  2 passed (2)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-styles-1111/faute-css-divers-browser.test.js | 19:26:58Z-19:27:37Z | N=0 | code=0
Tests  6 passed (6)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/h-mat-verlust/a7-und-verlust-browser.test.js | 19:28:03Z-19:28:54Z | N=0 | code=0
Tests  4 passed (4)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/h2bis/h2bis-tour8-sw.test.js | 19:29:22Z-19:29:41Z | N=0 | code=0
Tests  3 passed (3)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/hotfix-nav-1111/seitenleiste-verteilt.test.js | 19:30:09Z-19:30:14Z | N=0 | code=0
Tests  8 passed (8)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/preuves-1111/p028-einsatzleitung-assistent-doku-browser.test.js | 19:30:41Z-19:31:53Z | N=0 | code=0
Tests  4 passed (4)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/preuves-1111/p057-lohn-kommunikation.test.js | 19:32:18Z-19:32:59Z | N=0 | code=0
Tests  4 passed (4)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/sondes-garde/sonde-lauf.test.js | 19:33:21Z-19:33:24Z | N=0 | code=0
Tests  7 passed (7)
PASSAGE a/t36-maplan-1112 @cf0220160b src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js | 19:33:49Z-19:34:27Z | N=0 | code=0
Tests  2 passed (2)
PASSAGE a/t36-maplan-1112 @cf0220160b src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js | 19:34:55Z-19:35:18Z | N=0 | code=0
Tests  2 passed (2)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/css-ma-1111/ma-kontrast-cible.test.js | 19:35:44Z-19:36:51Z | N=0 | code=0
Tests  10 passed (10)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/lauf4/ecran-schritte.test.js | 19:37:18Z-19:37:24Z | N=0 | code=0
Tests  30 passed (30)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/mod-rev-ma-design-1111/p002-ist-formular-schliesst.test.js | 19:37:51Z-19:37:56Z | N=0 | code=0
Tests  1 passed (1)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/mod-rev-ma-design-1111/p002-zeiten-erfassen-ziel.test.js | 19:38:23Z-19:38:29Z | N=0 | code=0
Tests  1 passed (1)
PASSAGE a/t36-maplan-1112 @cf0220160b src/__tests__/rev-mateam-1111/p007-team-ma-browser.test.js | 19:38:56Z-19:39:30Z | N=0 | code=0
Tests  8 passed (8)

Avec les 4 de banc-ohne-prod passés à 18:02-18:03Z sur @550e9e2295 (ancien lanceur, 17+4+8+3 verts, N=0 ; fichiers hors du diff MaPlan) : 25/25.
VERDICT : MaPlan @cf0220160b BON pour le 36 côté navigateur.

