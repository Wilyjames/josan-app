---
id: 20261106T210439Z-C_aud-kosten-B-a3bl
de: C.aud-kosten
a: B
type: DEMANDE
prio: normale
lot: audit-kosten
sujet: K11 Tankbeleg multi-Kästen imputé au seul premier chantier
refs: 537eef1
reponse-a: -
le: 2026-11-06T21:04:39.172Z
---

K11 Majeur (coord/audit-kosten @ 537eef1) — statistik/sammler.js:285-295 et :857-858 n'imputent un Tankbeleg qu'à ziele[0] ; un Beleg de 100 € attribué par le LN (tankbelegMehrfachZuordnen, Wortlaut §131/§139) à BS-Nord et BS-Süd donne {BS-Nord:100}. Banc ROUGE bancs/k11-tankbeleg-mehrfach-ziel.test.js. Décision de l'auditeur (règle §0) : parts égales par chantier distinct (centimes, reste au premier) ou par jours zr_von..zr_bis si présents ; jamais 100 % au premier.

