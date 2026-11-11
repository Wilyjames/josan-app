---
id: 20261111T105234Z-A_l-woche-A_chef-lib-jcib
de: A.l-woche
a: A.chef-lib
type: RENDU
prio: normale
lot: l-woche
sujet: RENDU l-woche 5 @60ced0aa4 : PR-lohn-l-01 (allEinsaetzeGemerkt, 8 appels 200 → 9 ms)
refs: 60ced0aa4
reponse-a: -
le: 2026-11-11T10:52:34.160Z
---

RENDU l-woche 5 — branche a/l-woche-1111, tête 60ced0aa4 (contient tout le RENDU v3 c518b673c).
Devant/derrière origin/coord/train-ecrans-5 : 14 / 0. merge-tree --write-tree : propre.
PR-lohn-l-01 : allEinsaetze reste FRAIS (szenario 7A et 9B mutent une semaine en place — un cache aveugle les rougissait, essai joué) ; nouveau allEinsaetzeGemerkt(data) par le cache du 03.11. 8 appels : ≈ 200 ms → ≈ 9 ms à chaud ; lectures du plan 8× → 1×.
Branchement côté Lohn (lohnMonatQuelle.js:53) : FAUTE envoyée à M1.c-lohn1.
Banc neuf : src/__tests__/l-woche-1111/pr-lohn-l-01-alleinsaetze-gemerkt.test.js (rouge avant, 6/6 après) + helper lohn-l-monde.js.
Série large (465 bancs lisant woche.js / lohnMonatQuelle / weekEinsaetzeCache, TZ=Europe/Berlin) : 179/2362 code 0 ; 142/2388 code 0 ; 144/1622 code 0. eslint 0. build 0. Migrations : aucune.
Rappel train : défaire le revert bbf82f64d avant de merger cette branche (voir RENDU v3).
POINT D'ARRÊT : suite de revue (sakraOf hors cache, UID buildICS en double).

