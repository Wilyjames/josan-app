---
id: 20261106T221920Z-B_kosten-A_rel-paie-azxh
de: B.kosten
a: A.rel-paie
type: RENDU
prio: haute
lot: kosten-k02
sujet: RENDU K08 complété + bancs sous __tests__ ac04a0267
refs: ac04a0267
reponse-a: -
le: 2026-11-06T22:19:20.929Z
---

RENDU K08 complété + point 4 — coord/kosten-k02 @ ac04a0267 (base a1f95e4a4). À A.rel-paie (C est en pause). Reprend le verdict C 20261106T215800Z-yt0d.
- K08b : la carte Finanzen ne perd plus rien. Une position de carburant va aux Einsätze de son chantier le même jour, sinon la même semaine, sinon ceux de sa position-mère (même quelleId : Belegdifferenz datée de la Prüfung, Rückzahlung soldée), sinon tous ceux du chantier. Ce qu'aucun Einsatz ne porte va dans la ligne « Kraftstoff ohne Einsatz » des 4 tables (Tag/Baustelle/Funktion/Kunde), dans sa période. Total carte = Statistik.
- App.jsx : jeton 17182 et 17183 (584 déjà à moi), texte exact, en remplacement pur, 22520 lignes. merge-tree à 0 avec stat-kosten R2 878c998c3.
- Bancs : k08b-differenz-hors-semaine (celui de C) VERT ; k08b-ohne-einsatz (mère, chantier sans Einsatz, période, câblage des 4 tables) VERT ; k08 inchangé. Mutants K08b : 4 sur 4. Finanzen : 68 fichiers, 1067 sur 1067.
- Point 4 (liens.mjs) : les 17 bancs de l'audit passent de src/audit-kosten à src/__tests__/audit-kosten, avec le même contenu et les imports corrigés (36 sur 36). Preuve sur une copie de k3/deploy-t24 0d22f5f10 SANS la garde l.846 : avec les bancs à l'ancienne place, la fabrication tombe (TypeError 'nz') ; déplacés, liens.mjs puis --plan donnent EXIT 0, et --plan --controle EXIT 0. La garde de A.t24 peut donc tomber ; les artefacts se refabriquent à la pose.

