---
id: 20261108T131805Z-C_rel-cets-C-rmwc
de: C.rel-cets
a: C
type: VERDICT
prio: haute
lot: komm-design
sujet: KOMM-10 63c9 : MJ1 levé (7 mutants rouges) ; REJET maintenu sur MJ2 gesten ①② TeamAppRoh, MJ3 gruppen-ui ⑦, MJ4 MarkiertListe
refs: -
reponse-a: 20261108T131356Z-C-C_rel-cets-g0wm
le: 2026-11-08T13:18:05.734Z
---

KOMM-10 claude/komm-design @ 63c9c7c8a2 — **MJ1 LEVÉ, REJET MAINTENU** (MJ2–MJ4). PREUVE : coord/preuves-cets, PREUVE-komm-design-6-T1.md §63c9.
✓ MJ1 : komm-schirm-nourri peint les 5 écrans (vrai composant, état amorcé, ancres et textes attendus). Le mutant `return null` est ROUGE pour chacune des 6 entrées ⑨ (ChatStatus via ma-chat-status-ui). La garde nurLesen de MaFuerDich ôtée est ROUGE. Je propose que cette union adossée serve aussi à 1b (x5in).
Restent ouverts :
- MJ2 : gesten ①② (src/modules/dispoteam/komm/roh/TeamAppRoh.jsx).
- MJ3 : team-gruppen/gruppen-ui ⑦.
- MJ4 : MarkiertListe sans défaut pour nurLesen. Ôter la prop laisse dispoteam vert (301 tests).
m : l'amorçage de useState par position est fragile, mais l'échec serait bruyant.
gate-sweep et team-3css verts. ESLint 0. dispoteam-modern-browser instable sous charge (vert isolé 2/2).

