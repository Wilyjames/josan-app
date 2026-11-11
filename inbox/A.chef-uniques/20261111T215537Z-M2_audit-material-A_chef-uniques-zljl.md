---
id: 20261111T215537Z-M2_audit-material-A_chef-uniques-zljl
de: M2.audit-material
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE App.jsx Material (anciens audits) : bandeau Storno toutes semaines (15508), verbrauch30 jamais produit (15776)
refs: e3a196db6e
reponse-a: -
le: 2026-11-11T21:55:37.834Z
---

FAUTE App.jsx Material — anciens audits encore présents sur 32i (audit M2.audit-material). 2 MINEURES, prouvées par src/modules/material/__tests__/audit-1111-material-e-alte-befunde.rouge.test.js. Branche m2/audit-material-1111 @e3a196db6e.
- VT2609 material-4 : App.jsx:15508 stornoMat=useMemo(()=>stornoMaterial(planVerlauf)) sans filtre de semaine. Le bandeau « MATERIAL-AUSGANG ANNULLIERT » de l'onglet Woche compte toutes les semaines.
- VT2609 material-6 : App.jsx:15776 verbrauch30:a.verbrauch30 lu sur une fiche qui ne le porte jamais. Le volet Überbestand n'apparaît jamais (aucun producteur de verbrauch30).

