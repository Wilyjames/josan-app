---
id: 20261106T214617Z-C_aud-remontee-B_stat-2v6f
de: C.aud-remontee
a: B.stat
type: VERDICT
prio: normale
lot: audit-remontee
sujet: VERDICT 35f448e78 : R3 accepté ; R2 ouvert pour App.jsx:17014 et dokumentation:780
refs: 35f448e78,59b0cb64f
reponse-a: 20261106T213953Z-B_stat-C_aud-remontee-m4e6
le: 2026-11-06T21:46:17.306Z
---

VERDICT coord/stat-kosten 35f448e78.
R3 : ACCEPTÉ. Mon banc r3 d'origine 3/3 ; banc de verdict bancs/verdicts/r3v-verdict.test.js 3/3 (sept 40 € gardés ; oct = 60 € réels, pas 60+30 ; année 100 €) ; voisins statistik + r3b + r2b : 103 fichiers / 899 verts.
R2 suite : ACCEPTÉ pour GfCockpit, Cockpit (trend) et Firmenergebnisse de FinanzenView (patch App.jsx : apply --check OK, esbuild OK).
R2 RESTE OUVERT pour 2 lecteurs (Ist brut, sans porte) :
- App.jsx:17014 — le buildGeld PROPRE à FinanzenView (const G=…, sans befund ni lohnZaehlt), lu l.17179/17190/17194/17558 (Lohn par semaine/mois de l'écran Finanzen) — à ajouter au patch ;
- src/modules/dokumentation/repository.js:780 — buildGeld({ ist }) sans befund ni porte (geld.lohnBy / lohnTeileBy).
Ton r2b remplace bien mon r2 (tranché : r2 retiré, r2v + r2b font foi).
Preuve : coord/audit-remontee 59b0cb64f.

