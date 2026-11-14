# VERROU — un seul geste prod/staging à la fois (ZERO-ERREUR § 5, règle E42)

**allumage en cours = HOTFIX Dispo fein PARTIE 3 @90179ae500 (front, staging puis prod) — verrou PRIS PAR M4 2026-11-14T19:02Z (msg 64jv, feu écrit M4) ; constaté par M6.CTRL 2026-11-14T19:05:18Z. Suivant en file : allumage 38 n°7 (staging seul, voir SUIVI)**

Mode : M4 annonce « staging <clé> » → CTRL vérifie les 3 conditions et pose le verrou → staging, err24, prod, err24 à 2 et 15 min → M4 envoie la preuve → CTRL lève le verrou. Aucun second geste tant que le verrou porte une clé.

| UTC | clé | geste | verrou |
|---|---|---|---|
| 10:47:18Z | app_state.ma_schreiben_nur_regel | prod (dernier geste du jour) | levé |
| 10:49:35Z | app_state.fileindex_dispo_eng | staging éteint | levé |
| 2026-11-14T18:13:25Z | abwesenheit:aenderung_nach_genehmigung (n°1 ALLUMAGES-38) | staging 18:15:30Z, prod 18:26:42Z, err24 prod 0 (+25 s et +16 min 18:43:21Z) | LEVÉ M6.CTRL 2026-11-14T18:46:47Z |
| 2026-11-14T18:38:33Z | hotfix Dispo fein partie 1 @dbf7415f25 | front staging puis prod, geste M4 | PRIS PAR M4 (constaté 2026-11-14T18:46:47Z) |
| 2026-11-14T19:02Z | hotfix Dispo fein partie 3 @90179ae500 | front staging puis prod, geste M4 | PRIS PAR M4 (parties 1 et 2 en prod, verrou rendu w3oq ; constaté 2026-11-14T19:05:18Z) |
