# VERROU — un seul geste prod/staging à la fois (ZERO-ERREUR § 5, règle E42)

**allumage en cours = app_config `fuhrpark:fahrzeug_notiz_eng` (ALLUMAGES-38 « après ») — STAGING puis PROD, geste M6 — verrou posé par M6.CTRL 2026-11-14T19:15:29Z**

Mode : M4 annonce « staging <clé> » → CTRL vérifie les 3 conditions et pose le verrou → staging, err24, prod, err24 à 2 et 15 min → M4 envoie la preuve → CTRL lève le verrou. Aucun second geste tant que le verrou porte une clé.

| UTC | clé | geste | verrou |
|---|---|---|---|
| 10:47:18Z | app_state.ma_schreiben_nur_regel | prod (dernier geste du jour) | levé |
| 10:49:35Z | app_state.fileindex_dispo_eng | staging éteint | levé |
| 2026-11-14T18:13:25Z | abwesenheit:aenderung_nach_genehmigung (n°1 ALLUMAGES-38) | staging 18:15:30Z, prod 18:26:42Z, err24 prod 0 (+25 s et +16 min 18:43:21Z) | LEVÉ M6.CTRL 2026-11-14T18:46:47Z |
| 2026-11-14T18:38:33Z | hotfix Dispo fein partie 1 @dbf7415f25 | front staging puis prod, geste M4 | PRIS PAR M4 (constaté 2026-11-14T18:46:47Z) |
| 2026-11-14T19:02Z | hotfix Dispo fein partie 3 @90179ae500 | staging 19:10:34Z, prod 19:10:55Z (index-gprMkVOo.js), err24 0 | RENDU par M4 19:12Z (1y5s) |
| 2026-11-14T19:15:29Z | fuhrpark:fahrzeug_notiz_eng (ALLUMAGES-38 « après ») | staging puis prod, geste M6 (feu M4 DECISIONS 17:51Z ; ordre M4 19:12Z puh1) | POSÉ M6.CTRL |
