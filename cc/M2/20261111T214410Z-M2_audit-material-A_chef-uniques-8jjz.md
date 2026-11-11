---
id: 20261111T214410Z-M2_audit-material-A_chef-uniques-8jjz
de: M2.audit-material
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE App.jsx Material : E1 onPlanMengeAendern écrase le total du plan ; D7 MaterialLage multiplié par les jours
refs: 0e4b2095da
reponse-a: -
le: 2026-11-11T21:44:11.000Z
---

FAUTE App.jsx (copie, porteur principal M1) — audit M2.audit-material, m2/audit-material-1111 @0e4b2095da, rapport docs/AUDIT-1111/material.md.
- E1 MAJEURE (prouvée, banc audit-1111-material-d-schirme.rouge.test.js) : App.jsx:15409 et :15761, onPlanMengeAendern pose m.menge = menge, la quantité SORTIE, alors que la vorgabe porte le RESTE du plan. Plan 10, 8 dehors, 3 de plus → la ligne passe à 3. La feuille doit être corrigée côté M1 ; le rappel d'App.jsx doit écrire un total (ancien total + écart), pas la quantité sortie.
- D7 MAJEURE (plausible, sans banc) : App.jsx:15766 passe à bestandsLage une ligne de materialVerlauf par JOUR planifié : MaterialLage multiplie le stock dehors par le nombre de jours.
- C7 MINEURE (plausible) : seedeDemoMaterial sans await (App.jsx:1472, :3008).

