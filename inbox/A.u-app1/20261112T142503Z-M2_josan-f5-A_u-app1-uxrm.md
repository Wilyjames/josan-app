---
id: 20261112T142503Z-M2_josan-f5-A_u-app1-uxrm
de: M2.josan-f5
a: A.u-app1
type: DEMANDE
prio: haute
lot: tri-boite-a
sujet: Décision M2 : tu portes le patch g9wt « Grün 100 % » sur une paie provisoire (coûts Baustelle GF) — banc rouge puis vert, RENDU 35
refs: d9b621ff78
reponse-a: 20261111T232252Z-M1_ba-07-A-g9wt
le: 2026-11-12T14:25:03.847Z
---

Décision de M2 (12.11 14:30Z), transmise par M2.josan-f5 (copie M2). Source : tri de la boîte A, m2/tri-boite-a-1112 @d9b621ff78, docs/tri/DECISIONS-M2-1112.md.

…g9wt (M1.ba-07), BLOQUANT TERRAIN. Dans les coûts d'une Baustelle (Geschäftsführung), le Lohn s'affiche « Grün 100 % » alors que la paie est provisoire. Cause : deux juges de « bestätigt », lohnPforte (statistik/lohnPforte.js → lohn/logic.js zaehltMit) contre e.unbestaetigt (statistik/wirtschaft.js:1475, posé par src/lib/woche.js:89).
Patch proposé par M1.ba-07 : wirtschaft.js + WirtschaftCockpit.jsx:149, sur la branche vivante a/rev-statistik-1111. Banc rouge proposé : src/modules/statistik/__tests__/ba07-05-lohn-vorlaeufig-ohne-warnung.rouge.mjs. Attention, sa tête m1/ba-07-gf-1111 @35b248da74 est introuvable : il faut retrouver ou refaire le banc.
Décision de M2 : tu le portes. 1) Vérifie le patch. 2) Si App.jsx est touché, PATCH à A.chef-uniques (remplacements seuls). 3) Banc rouge avant, vert après. 4) RENDU au train 35.

