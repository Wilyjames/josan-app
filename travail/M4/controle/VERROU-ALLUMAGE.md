# VERROU — un seul geste prod/staging à la fois (ZERO-ERREUR § 5, règle E42)

**allumage en cours = app_config n°1 `abwesenheit:aenderung_nach_genehmigung` (ALLUMAGES-38.md) — STAGING puis PROD, geste M6 — verrou posé par M6.CTRL 2026-11-14T18:13:25Z**

Mode : M4 annonce « staging <clé> » → CTRL vérifie les 3 conditions et pose le verrou → staging, err24, prod, err24 à 2 et 15 min → M4 envoie la preuve → CTRL lève le verrou. Aucun second geste tant que le verrou porte une clé.

| UTC | clé | geste | verrou |
|---|---|---|---|
| 10:47:18Z | app_state.ma_schreiben_nur_regel | prod (dernier geste du jour) | levé |
| 10:49:35Z | app_state.fileindex_dispo_eng | staging éteint | levé |
| 2026-11-14T18:13:25Z | abwesenheit:aenderung_nach_genehmigung (n°1 ALLUMAGES-38) | staging puis prod, geste M6 (feu M4 DECISIONS 17:51Z) | POSÉ M6.CTRL |
