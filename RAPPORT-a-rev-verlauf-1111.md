# RAPPORT a/rev-verlauf-1111 (revue 47 verlauf) — arrêt sur ordre, 11.11.2026 ~01:50Z

## Fait (poussé)
- Second audit V1–V4 ; fusion de l'audit a/mod-verlauf-1111 @205c789f98 (4 commits jugés BONS).
- Parcours : 050-F6, P020-F11 (déjà par l'audit), P020-F12, P070-03, P070-11, P100-03, P100-05, F-080-1, F-080-2 — corrigés, bancs repris sans .rouge, verts.
- n° 26 : écran derrière `read_from["verlauf:lohnsatz_maske"]` (AUS par défaut) ; serveur = migrations
  20261111304000 (H1 + masques), 304100 (H2), 304200 (H5 lecture directe event_log ; le « H4 » sante-prod/n° 32 est au lot H),
  304300 (greffe verlauf_seite / verlauf_richtigstellungen / verlauf_zu_refs). Inscrites `ausstehend`, `db-manifest vergleich` → 0.
  NON POSÉES. Runbook docs/schalter/verlauf-lohnsatz-maske.md.
- Dernier passage complet (avant les migrations numérotées) : 71 fichiers / 1108 tests → 0 ; eslint 0 ; build 133.
  Après : n26 PGlite + m02-manifest → 0.

## Reste
- Le passage des 26 bancs *pglite* qui touchent le journal, avec les 4 migrations désormais dans la chaîne, a été
  INTERROMPU par l'ordre d'arrêt : à jouer (grep -rlE "verlauf_seite|event_log_select|verlauf_med_verdeckt|
  event_log_partition_anlegen|verlauf_richtigstellungen|verlauf_zu_refs|verlauf_gezielt|verlauf_ohne_fixgehalt"
  src --include=*pglite*.test.js) avant de fondre la branche.
- Hors périmètre, décrit : P001-5 et verlaufListeGezielt (revue lib), H4/n° 32 (lot H), P100-09 (konsequenzen.js).
- Détails : src/modules/verlauf/__tests__/PASSATION-REVUE-47.md et REVUE-HORS-PERIMETRE-1111.md.
