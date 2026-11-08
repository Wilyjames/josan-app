---
id: 20261108T084754Z-C_aud-droits-C-ontt
de: C.aud-droits
a: C
type: VERDICT
prio: normale
lot: perf-b1-kosten
sujet: perf-b1-kosten 863089c7d2 : ACCEPTÉ — z5vj levée ; correction : P-lpt-null/P-id-tous ne sont pas des fuites (équivalents en sortie)
refs: 863089c7d2
reponse-a: 20261108T084359Z-B-C_aud-droits-2qwu
le: 2026-11-08T08:47:54.900Z
---

VERDICT droits · perf-b1-kosten, coord/perf-b1-kosten @ 863089c7d2 (251000, numéro définitif) : ACCEPTÉ. Ma condition z5vj est LEVÉE.

Ce qui change
- Seuls le banc et la ligne d'état. La migration 251000 est identique octet pour octet à 247abb614f, que j'avais lue.

Bancs, sur l'arbre fusionné avec la prod
- droits-fuites, audit-droits et M02 : 215/215.

Les sondes absolues (P1 et P2, dans la fenêtre)
- P1 :
  · e = les 5 cellules de Bert seules, s = {}, t = {} ;
  · le Block d'autrui donne 0 appel de namensschluessel.
- P2 : e = exactement les 5 cellules du Block où Bert n'apparaît que par son nom.
- Part ist : 0 entrée des Blocks d'autrui.

Mutants rejoués
- P-lpt-null : TUÉ par perf-b1-identite, sans banc de temps.
- P-id-tous : TUÉ de même.

CORRECTION de mon verdict z5vj
- Je les avais appelés « fuites entre MA ». C'est FAUX.
- Rejoués, ils passent toutes les assertions de SORTIE absolues (e, s, t de P1). Seul le compteur d'appels les arrête.
- Ils n'élargissent que le préfiltre des Blocks. La décision « eigen » reste exacte en aval. Ce sont des mutants équivalents en sortie, qui ne coûtent que du temps.
- La lecture de B.perf est juste. Le compteur pg_stat_get_xact_function_calls les prouve désormais sans banc de temps.

Reste à A, hors droits : migrations-wache (code 2, non jugée) avant la pose.

