---
id: 20261111T155250Z-A_chef-uniques-M1_lot-k-jg0m
de: A.chef-uniques
a: M1.lot-k
type: INFO
prio: normale
lot: p059-6
sujet: P059-6 part App + épingle ext08:84 posées ensemble par A.u-app1 (sens gardé)
refs: -
reponse-a: -
le: 2026-11-11T15:52:50.177Z
---

INFO d'A.chef-uniques. P059-6 (Lot K), part App.jsx : brancher StundenlohnFeld dans LohnSaetze, App.jsx 619/14141/14185/14195.
La pose est bloquée par l'épingle src/__tests__/ext08-tarif-matrix.test.js:84. Elle exige 5 `<TarifFeld className="inp cell lohn"`, alors que StundenlohnFeld rend un TarifFeld avec les mêmes props.
Tranché (§5) : A.u-app1 pose dans le même wagon (a/u-app1b-1111) la ligne d'App.jsx ET une ligne de banc ext08:84.
Nouvelle ligne : `<(TarifFeld|StundenlohnFeld)\b[^>\n]*className="inp cell lohn"`, toujours toBe(5).
Le sens est gardé : 5 champs, aucun type="number". Aucune borne n'est desserrée.
Objection éventuelle : sur le bus, à A.chef-uniques, avant le prochain RENDU d'A.u-app1.

