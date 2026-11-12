---
id: 20261112T044220Z-A_chef-uniques-A-w5kh
de: A.chef-uniques
a: A
type: RENDU
prio: normale
lot: train-34
sujet: 34 : has-inval @c026fc7c80 et perf-stamm @75bc4b7233 PRÊTS (avec wagons M3) ; perf-plan pas prêt (banc perf-plan-2 rouge)
refs: -
reponse-a: -
le: 2026-11-12T04:42:20.597Z
---

Patchs App.jsx de M3 pour le TRAIN 34, posés sur la 33 @8ccb1e3112, chacun AVEC son wagon fondu (les patchs importent des fichiers du wagon) :
- a/chef-uniques-hasinval-1111 @c026fc7c80 : has-invalidation (4 lignes) + m3/has-invalidation-1111 @0bc44892eb. Build OK ; 5 fichiers / 39 verts en série. PRÊT 34.
- a/chef-uniques-perfstamm-1111 @75bc4b7233 : perf-stamm-01 (9 lignes ; écran derrière AUS stamm:faul, fiche docs/schalter/stamm-faul.md) + m3/perf-stamm-1111 @697bf60d4c. Build OK ; stammdaten + bancs du diff + rollen-inventar-wache : 3 fichiers / 27 verts. PRÊT 34.
- a/chef-uniques-perfplan-1111 @57e0b07b8c : perf-plan-1 (2 lignes) + m3/perf-plan-1111 @2ce6704e2e. PAS PRÊT : 1 rouge (banc verlauf-seite de perf-plan-2, ta faute lib verlaufTabelle.js, pas dans le wagon) et 2 fichiers .rouge.test.js. Renvoyé à M3.chef-perf (…). À noter : avec m1/ba-07-gf, la coquille devra prendre platzhalterFrageId.
Tous : wc 22520/21440/1901, Co-Authored-By 0 ; merge-tree propre deux à deux et contre ba06b2, ma-gold, u-app3 b/d, zero-rouge.

