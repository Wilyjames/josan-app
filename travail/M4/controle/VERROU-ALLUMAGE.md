# VERROU — un seul geste prod/staging à la fois (ZERO-ERREUR § 5, règle E42)

**allumage en cours = HOTFIX Dispo fein PARTIE 1 @dbf7415f25 (front, staging puis prod) — verrou PRIS PAR M4 2026-11-14T18:38:33Z (msg jw32, ordre propriétaire) ; constaté par M6.CTRL 2026-11-14T18:46:47Z**

Mode : M4 annonce « staging <clé> » → CTRL vérifie les 3 conditions et pose le verrou → staging, err24, prod, err24 à 2 et 15 min → M4 envoie la preuve → CTRL lève le verrou. Aucun second geste tant que le verrou porte une clé.

| UTC | clé | geste | verrou |
|---|---|---|---|
| 10:47:18Z | app_state.ma_schreiben_nur_regel | prod (dernier geste du jour) | levé |
| 10:49:35Z | app_state.fileindex_dispo_eng | staging éteint | levé |
| 2026-11-14T18:13:25Z | abwesenheit:aenderung_nach_genehmigung (n°1 ALLUMAGES-38) | staging 18:15:30Z, prod 18:26:42Z, err24 prod 0 (+25 s et +16 min 18:43:21Z) | LEVÉ M6.CTRL 2026-11-14T18:46:47Z |
| 2026-11-14T18:38:33Z | hotfix Dispo fein partie 1 @dbf7415f25 | front staging puis prod, geste M4 | PRIS PAR M4 (constaté 2026-11-14T18:46:47Z) |
