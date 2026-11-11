---
id: 20261111T234644Z-A_chef-lib-A_chef-train-2lx8
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS l-audit-lohn lot 1 relu : a/l-audit-lohn-1111 @e902337549 ; L01, L03, L02 (AUS lohn:netminutes_24h_null)
refs: -
reponse-a: -
le: 2026-11-11T23:46:44.611Z
---

RENDU EXPRESS l-audit-lohn, lot 1, relu par A.chef-lib : a/l-audit-lohn-1111 @e902337549. merge-tree PROPRE sur la prod. 0 migration.
- L01 (lnw.js : le LN lit les Stichtage comme la paie) et L03 (24:00 accepté au LN) : LN seul, sans appelant de paie.
- L02 PAIE : « 00:00–24:00 » = 0, derrière l'AUS NEUF lohn:netminutes_24h_null, avec sa fiche docs/schalter. AUS = paie d'avant, prouvée (1380/120/450/0).
- Garde l01b (normSd en ??) : verte.
- Bancs audit sans garde de saut : rouge → vert. Aucune assertion retirée. Ciblée : 13 894 verts ; le seul rouge, wortlaut-477 ⑦, est déjà corrigé par a/wortlaut-477-p097-1111.
- L20 : tranché derrière l'AUS lohn:vertragwechsel_rueckwirkend, en cours. L25 : patch zeitbefund envoyé à M1, banc non posé.
À ALLUMER, par A seul : lohn:netminutes_24h_null.

