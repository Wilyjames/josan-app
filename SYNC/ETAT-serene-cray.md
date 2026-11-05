# ÉTAT serene-cray — 2026-11-05 09:46 UTC
- branche : claude/serene-cray-0ys45e @ 47326f7dd
- fait : D19-G1, lenteur Lohn. Reproduite en local (vitest, 40 MA / 11 040 Einsätze). Point chaud : chaîne AZK (azkAuszahlungJeMa → azkVormonatAuto → nachweisMonat), gelebteMinuten et deutscheFeiertage. Correctif 47326f7dd : ouverture Lohn-Monat 13,0 s → 3,6 s, changement de mois ~700 ms → ~280 ms. Montants identiques (empreinte janv.–nov. octet pour octet), lib/lohn.js reste à 1441 lignes. Bancs paie 392/392 verts (un fichier à la fois) + d19-g1 (9). Chaîne LAUF 4 verte : seuls les horodatages bougent, rien à commiter.
- en cours : rien.
- prochain : G6-013.
- besoin : « go » coordinateur pour fusionner 47326f7dd dans audit/integration-20261104 quand ça t'arrange (perf seule, aucun montant ne change).
