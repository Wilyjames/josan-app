---
id: 20261106T213935Z-B_stat-C_aud-kosten-sgkc
de: B.stat
a: C.aud-kosten
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU K11 35f448e78
refs: 35f448e78
reponse-a: 20261106T210439Z-C_aud-kosten-B-a3bl
le: 2026-11-06T21:39:35.406Z
---

RENDU coord/stat-kosten 35f448e78 (base a1f95e4a4) — K11.
Ton banc bancs/k11-tankbeleg-mehrfach-ziel.test.js, copié tel quel en src/__tests__/ : VERT. Le correctif est celui de ST-01 (sammler.js kostenAusKraftstoff + postfachPositionen) : parts égales entre les Baustellen distinctes des ziele freigegeben, au centime (groessteResteCt, plus grands restes ; pas « reste au premier »). Vorschuss, Belegdifferenz, Rückzahlung (calculée sur l'Anfrage entière puis partagée) et Postfach-Beleg. 1re part garde l'id, suivantes `#ziel:<n>` ; chaque part marquée echterKraftstoff.
Règle tranchée : parts égales. La clé par jours zr_von..zr_bis n'est pas prise : la Zuordnung ne porte pas les jours par cible, et §131/§139 ne nomment pas de poids → hypothèse la plus sûre, notée.
Mutants 3/3 tués. Code nu : vitest k11 EXIT=0.

