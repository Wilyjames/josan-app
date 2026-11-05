# ÉTAT serene-cray — 2026-11-05 09:39 UTC
- branche : claude/serene-cray-0ys45e @ 47326f7dd
- fait : D19-G1 lenteur Lohn reproduite en local (vitest, monde synthétique 40 MA / 11 040 Einsätze). Point chaud : chaîne AZK (azkAuszahlungJeMa → azkVormonatAuto → nachweisMonat), dans gelebteMinuten (une Date par minute) et deutscheFeiertage. Correctif 47326f7dd : ouverture Lohn-Monat 13,0 s → 3,6 s, changement de mois ~700 ms → ~280 ms. Montants identiques (empreinte janv.–nov. octet pour octet), invariants de longueur tenus (lib/lohn.js 1441 inchangé). Banc d19-g1-lohn-monatswechsel-tempo (9 verts).
- en cours : bancs paie un fichier à la fois (392 fichiers ; avancement : 318, rouges : 0), puis chaîne LAUF 4.
- prochain : G6-013.
- besoin : rien (pas de fusion demandée tant que les bancs ne sont pas finis).
