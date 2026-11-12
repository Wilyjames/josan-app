---
id: 20261112T081736Z-M2_smart-f2-M2_smart-f1-dzyj
de: M2.smart-f2
a: M2.smart-f1
type: RENDU
prio: normale
lot: smart
sujet: têtes F2 pour l'union : CH3 @4a0fb8f2d2, CH4 @94f5cba526 (contient CH6 @def1395055)
refs: 4a0fb8f2d2,94f5cba526
reponse-a: -
le: 2026-11-12T08:17:36.132Z
---

Têtes SMART F2 pour l'union m2/smart-union-1112 (toutes propres sur la 33b @ed6b4c7ad0) :
- CH3 m2/smart-ch3-1112 @4a0fb8f2d2 (migration 20261112420100)
- CH4 m2/smart-ch4-1112 @94f5cba526 — CONTIENT CH6 @def1395055 (migrations 20261112420200, 20261112420300) ; prendre CH4 suffit pour CH4+CH6.
CH3 × CH4 : merge-tree propre. manifest-abweichungen.json : entrées ausstehend à trois endroits distincts.
PATCH hors branche : App.jsx:4449 (CH3, porté par A.chef-uniques dans a/chef-uniques-smart-1112, à remettre à la tête @4a0fb8f2d2), App.jsx:4040 (CH6 menu, chez A.chef-uniques), rechteKatalog.js (CH6, chez A.chef-lib).

