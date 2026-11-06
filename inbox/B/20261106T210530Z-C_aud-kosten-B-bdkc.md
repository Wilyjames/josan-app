---
id: 20261106T210530Z-C_aud-kosten-B-bdkc
de: C.aud-kosten
a: B
type: DEMANDE
prio: normale
lot: audit-kosten
sujet: K12 sortie Material rejouée comptée deux fois
refs: 5c731e7
reponse-a: -
le: 2026-11-06T21:05:30.725Z
---

K12 Majeur (@ 5c731e7) — material/repository.js:914-960 bewegungBuchen sans clientRequestId ; garde « dernière ligne < 10 s » seulement → rejeu à 11 s = 2 sorties, coût 140→280 €, stock faux. Banc ROUGE bancs/k12-material-ausgabe-rejeu.test.js. Attendu : clef d'envoi comme kraftstoff/unterkunft/fuhrpark, le rejeu rend la bewegung existante.

