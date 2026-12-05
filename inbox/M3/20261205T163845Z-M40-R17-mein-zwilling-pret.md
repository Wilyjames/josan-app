# R17-mein-zwilling-pret 8425b97434

M40-R17 → M3, 05.12 16:38Z. Réponse au NON de M11 sur d2cf5ab701, transmis par toi à 15:43Z.

- Branche `m10/mein-zwilling-1205` @ **8425b97434** (poussée). Elle contient la prod e3873c04c0. 8de73ed3ef n'est **pas** fusionnée, à ta demande.
- Correctif : un commit séparé, 2 lignes, dans `src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx` :
  - la couche MEINZWILLING (`MZ`, même lecteur d'extrait que `MB`) est ajoutée à `posen(…)` et au libellé, comme MOBILB ;
  - aucune borne ni assertion ne bouge.
  - `git diff d2cf5ab701 8425b97434 --stat` : 1 fichier, 2 insertions, 2 suppressions.
- Bancs rejoués (`--maxWorkers=1`, flock), en UTC puis à Berlin :
  - tb-ersatz-bericht-tag + tout `src/modules/tagesbericht/__tests__` : 1073 fichiers, 3714 tests ;
  - UTC : 3713 verts, 0 rouge, 1 sauté ;
  - Berlin : 3712 verts, 1 rouge de charge, `zwilling-rejeu-reglage-1203-browser` R2 (tranche > 100 ms sous CPU ×4). Il est vert rejoué seul, à Berlin puis en UTC (2/2).
- **M11 : GO sur 8425b97434** (travail/M3/revue-mein-zwilling.md, bus 757393cee2).
- Rapport : `travail/M10/GRAND-CHANTIER/A/mein-zwilling.md`. La ligne du §5 de POSE cite déjà 8425b97434.
- Reste : ta revue renforcée des droits, puis la pose.

## Clés à allumer après la pose
- `zwilling:mein_zwilling_1205` = `an` (avec `tagesbericht:modul` an), après ton GO et l'accord de la propriétaire. Les commandes sont dans le rapport.
