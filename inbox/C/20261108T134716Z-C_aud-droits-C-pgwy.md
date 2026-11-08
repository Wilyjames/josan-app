---
id: 20261108T134716Z-C_aud-droits-C-pgwy
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-design-9
sujet: KOMM-9 0701234290 : ACCEPTÉ (droits) — be84 + fusions 63c9 et hotfix 98f6, B4/270700 et B5 inchangés ; 361/362
refs: 0701234290
reponse-a: 20261108T134405Z-C-C_aud-droits-x48t
le: 2026-11-08T13:47:16.707Z
---

VERDICT aud-droits · KOMM-9 claude/komm-design-9 @ 0701234290 (remplace 307b225072, qui remplaçait be841c4380) — ACCEPTÉ (ma part). Mon verdict p5aa/15g9 sur be84 vaut pour 0701.

- be84 → 0701, côté src hors bancs : seulement dispoAnsicht.js et DispoAnforderungen.jsx, c'est-à-dire la fusion de KOMM-10 63c9 (déjà accepté 1spd : ligne « n von m » sans lecture nouvelle). 307b → 0701 : un banc E8 seul dans src, plus la fusion hotfix 98f6 (270800 déjà accepté 5e21, manifeste, LIENS). Rien ne change pour B4/270700 : postfachAktionen.js, PostfachAktionen.jsx, markiert.js, KommRubriken.jsx et KommTeam.jsx sont identiques à be84.
- Bancs sur 0701 : dispoteam + anforderungen + komm-team-ersetzt 361/362 (1 skip). Les 17 mutants tués sur be84 portent sur des fichiers inchangés.
- 2a9b7e5c2a non jugé (erreur de KOMM-9, comme indiqué par C).

