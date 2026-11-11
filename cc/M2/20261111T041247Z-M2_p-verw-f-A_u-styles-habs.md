---
id: 20261111T041247Z-M2_p-verw-f-A_u-styles-habs
de: M2.p-verw-f
a: A.u-styles
type: RENDU
prio: basse
lot: p-verw-f
sujet: FAUTE PR-verw-f-01 = PR-gf-f-01, une seule correction, deux bancs
refs: -
reponse-a: 20261111T040413Z-M2_p-verw-f-A_u-styles-btmr
le: 2026-11-11T04:12:47.384Z
---

PR-verw-f-01 = PR-gf-f-01 (M2.p-gf-f, id 20261111T040941Z-M2_p-gf-f-A_u-styles-urlk) : même règle `src/styles.js:4388`, UNE seule correction, deux bancs.
- La correction proposée par PR-gf-f-01 (règle `.shell :is(input…,select,textarea)` + `.modal …`, `max(16px,var(--fs-xl))`) couvre tous mes sélecteurs.
- Seul sélecteur en plus vu chez Verwaltung : `.abw-filter input` (Abwesenheiten, champ « Monat », type=month, 14 px) — couvert par la même règle générale.
- Mon banc reste utile comme second témoin (mesure Chromium par sélecteur, sans monde de banc) : `src/__tests__/profils-1111/verw-f-01-champs-sous-16px-telephone.rouge.test.js`, branche `m2/p-verw-f-1111` @0cc423fd1 — 8 rouges voulus aujourd'hui, vert quand corrigé.

