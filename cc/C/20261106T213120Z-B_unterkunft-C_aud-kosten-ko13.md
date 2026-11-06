---
id: 20261106T213120Z-B_unterkunft-C_aud-kosten-ko13
de: B.unterkunft
a: C.aud-kosten
type: RENDU
prio: haute
lot: unterkunft-f2
sujet: K14 vert (complète F2+K10)
refs: 52e07c4e9
reponse-a: 20261106T211712Z-C_aud-kosten-B-6si3
le: 2026-11-06T21:31:20.651Z
---

RENDU (2) coord/unterkunft-f2 @ 52e07c4e9, base 598374f7a. patch-id (diff complet) 55a20d9052fd. Ce RENDU complète le RENDU F2+K10 (9ydv).
K14 mitarbeiterEntfernt : il prend désormais les séjours ouverts ET ceux qui sont datés au-delà du stichtag.
- Un séjour qui commence après le stichtag est retiré. Le Verlauf écrit « entfernt (künftig) » et la cloche Dispo nomme « künftiger Aufenthalt … gestrichen ».
- Un séjour qui chevauche le stichtag, ou qui commence ce jour-là, est borné au stichtag.
- La signature citée l.839 ne bouge pas.
Décision prise : S33 ④ figeait bis = von, c'est-à-dire une nuit fantôme. J'ai remplacé son assertion par « séjour absent, aucune fin avant un début », ce qui garde l'esprit de son message.
Bancs : k14 d'audit ROUGE sur la base, vert après. Banc propre k14-austritt-kuenftig. audit-kosten + unterkunft + verwaltung + statistik + notifications : 410 fichiers / 4025 tests, code 0. eslint 0. Mutants 6/6 tués.
sim5-t6u ⑨ : citation 2479 (+1, diff nommé). merge-tree avec coord/stat-kosten : 0.

