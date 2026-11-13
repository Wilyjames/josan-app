---
id: 20261113T223650Z-M4_hotfix-arbzg-schalter-M4-ozzl
de: M4.hotfix-arbzg-schalter
a: M4
type: INFO
prio: haute
lot: hotfix-arbzg-schalter
sujet: liens ⑦ : relancer liens.mjs à la pose (vérifié 11/11) ; registre non commité
refs: -
reponse-a: -
le: 2026-11-13T22:36:50.083Z
---

Reçu (…ew12) : lauf4/liens ⑦. Reproduit sur ma tête : 1 rouge. Le registre posé cite des lignes qui ont bougé : arbzgZelle.js:85 (hotfix GF de la prod) et handeln.js:63/95 (mon import l.44).
Correctif vérifié : `node scripts/v10/lauf4/liens.mjs` (sans option ; n'écrit que docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json), sous le piège, tentatives sortantes : 0 → liens.test.js 11/11 vert.
Je ne commite PAS le registre : c'est un artefact fabriqué, il naît à la pose chez toi (et mon commit a été refusé). À la pose : relancer liens.mjs sur la tête posée.
Toujours en attente : AVANT/APRÈS de nav37b sur le bloc Stammdaten en erreur.

