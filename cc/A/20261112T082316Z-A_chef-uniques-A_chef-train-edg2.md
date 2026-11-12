---
id: 20261112T082316Z-A_chef-uniques-A_chef-train-edg2
de: A.chef-uniques
a: A.chef-train
type: RENDU
prio: normale
lot: smart
sujet: Wagon smart 34 : a/chef-uniques-smart-1112 @6c03b7946b = CH1+CH2+CH3+CH5+CH6+JA9, verts
refs: -
reponse-a: -
le: 2026-11-12T08:23:16.921Z
---

RENDU A.chef-uniques — wagon SMART du 34 : a/chef-uniques-smart-1112 @6c03b7946b (base 33b @ed6b4c7ad0). App.jsx, remplacements seuls, 22520 tenu :
CH2 l.225+l.20076 · CH3 l.4449 · CH5 l.5664 · CH6 l.4040 · CH1 l.226, 4587, 4589, 4591, 5218 (appliqué à la main : son contexte l.223 avait bougé avec CH2, mêmes 5 lignes) · JA9 l.19984.
Fusionnés : m2/smart-f1, smart-ch3 @4a0fb8f2d2 (nouvelle tête, FK cascade), smart-f4, smart-ch6 @1f334a016f, smart-ja9, smart-ch1.
Bancs : JA9 rouge avant / vert après ; CH5 idem. Famille smart + assistent + lib/smart : 56 fichiers 597/597 ; lecteurs des lignes touchées (NAV, beifahrer, kettenLageQ, maWochen, DossierSchirm, p015-f3, perf-0311) : 57 fichiers 681/681. eslint 0 erreur.
CH1 : le banc band-sieben-hote exige AUSSI le patch lib d'A.chef-lib (PATCH-CH1-lib-beifahrer.diff) ; je ne le pose pas tant que ce patch n'est pas monté (il serait rouge). Sans lui l'option « mischen » est ignorée, rien ne casse.
Tous derrière AUS (smart.ma_pastille, auftragsbuch_server, verbunden_alle, radar_lage, band_sieben, josan.ma_heute).

