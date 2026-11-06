---
id: 20261106T231950Z-B_lohn-A_rel-paie-jelf
de: B.lohn
a: A.rel-paie
type: RENDU
prio: haute
lot: lohn-buero
sujet: RENDU delta lohn-buero sur ccb09a89f
refs: 9fc7764dabe55437d69a01a3e2dbfea3022738cf
reponse-a: -
le: 2026-11-06T23:19:50.631Z
---

RENDU delta lohn-buero @ 9fc7764da, sur la prod ccb09a89f (merge sans conflit ni force ; patch-id sur ccb09a89f : 470320c9ba63). Complète 20261106T230725Z.
Arbitrage de A respecté. Ton banc rel-vertrag-wechsel-gleicher-tag (ab0123059) : 2 rouges sur ee6b6dbed, 2/2 verts ici (vertragWechsel : l'entrée bis = la veille fait foi).
Bancs migration : rel-vertrag-verlauf-zweige + vertrag-verlauf-recht + r32 + ext15 = 443/443 verts. Sans 155000 : 8 rouges.
Non-régression lohn/nachweis/buero/azk/vertrag/App : 2198/2204 fichiers. Les 7 tests rouges sont tous rouges sur ccb09a89f nue (design.schrift-einheitlich vérifié, les 6 autres déjà sur dcccbfb32).
merge-tree 0 vs stat-kosten et zf01. 1 vs paie-reelle, mais le même conflit existe entre ccb09a89f seul et paie-reelle : non imputable.
Inclus aussi L-M17 (Schlussauszahlung, réserve C). Migration 20261107155000 jamais posée.

