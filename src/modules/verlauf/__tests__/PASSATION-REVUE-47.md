# Passation — revue 47 verlauf (a/rev-verlauf-1111), 11.11.2026 ~01:45Z

## Où je m'arrête
- Fait et vert : second audit V1–V4, fusion audit 205c789f98, parcours 050-F6, P020-F11/F12, P070-03/11,
  P100-03/05, F-080-1/2, n° 26 (écran derrière `verlauf:lohnsatz_maske` AUS ; serveur en 4 migrations
  numérotées 20261111304000/304100/304200/304300, inscrites `ausstehend`, `db-manifest vergleich` → 0,
  banc PGlite n26 + m02 verts ; runbook docs/schalter/verlauf-lohnsatz-maske.md). Rien n'est posé.
- 304200 = H5 (lecture directe event_log) : le « H4 » du coordinateur (current_date sante-prod, n° 32)
  est au lot H, je ne l'ai pas fait.

## Prochaine étape
- Les 4 migrations entrent dans toute la chaîne PGlite : jouer TOUS les bancs *pglite* qui touchent
  verlauf_seite / event_log_select / verlauf_med_verdeckt / event_log_partition_anlegen /
  verlauf_richtigstellungen / verlauf_zu_refs / verlauf_ohne_fixgehalt (liste : grep -rlE sur src
  --include=*pglite*.test.js) ; corriger ce qui rougit SANS assouplir ; puis le rapport final.
