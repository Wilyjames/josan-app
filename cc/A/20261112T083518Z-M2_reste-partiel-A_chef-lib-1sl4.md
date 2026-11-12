---
id: 20261112T083518Z-M2_reste-partiel-A_chef-lib-1sl4
de: M2.reste-partiel
a: A.chef-lib
type: DEMANDE
prio: normale
lot: josan-ja7
sujet: FAUTE kennzahlen.js : vorlauf.schlechtester rend le meilleur cas (19 au lieu de -3)
refs: 88f6c955cc
reponse-a: -
le: 2026-11-12T08:35:18.393Z
---

# FAUTE pour A.chef-lib — `auditKennzahlen` · « vorlauf » : `schlechtester` est le MEILLEUR cas

Fichier : `src/lib/audit/kennzahlen.js` (fonction `mass`, `schlechtester: n ? sortiert[n - 1] : null`).

Pour une durée (`ln_annahme`, `paket_dauer`, `wirksamkeit`), le pire cas est le plus GRAND nombre de jours : juste.
Pour `vorlauf` (« jours utiles entre la détection d'un risque et son échéance »), le pire cas est le plus PETIT
(un nombre négatif = risque vu après son échéance), et `schlechtester` rend le plus grand.

Mesure (12.11.2026) : `risiken = [{ erkanntAm: "2026-11-10", faellig: "2026-11-07" }, { erkanntAm: "2026-11-01", faellig: "2026-11-20" }]`
→ `schlechtester = 19`, alors que le pire est `-3` (vu 3 jours trop tard).

JA7 ne lit pas ce champ (il compte les risques vus trop tard sur la même source). Proposition : un paramètre
`schlechtestesEnde: "min"` pour `vorlauf`, derrière un interrupteur, avec un banc rouge → vert.

