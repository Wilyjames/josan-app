PÉRIMÈTRE CLOS — M8.personal relève 2 (2026-11-21T06:02Z). Sujet n°145 et ses suites de M6 (gpmy), tous rendus.
| n° | lot | branche @ tête | état |
|---|---|---|---|
| 145 → 204 | mesure de l'écran Personal en squelette | m8/nuit-personal-lesefehler-mesure-1121 @0635d83a72 (base 7bb3913653) | banc seul, vert ; au train des bancs (M6). Note : sa ligne 1 « /* global Buffer */ » est refusée par eslint (no-redeclare) — un commit de plus sur la branche si tu le veux. |
| 202 | une reprise au lieu de trois (GET 503/520) | m8/nuit-lese-reprise-1121 @a2f1d1f1de (N2 2fa30c8c64) | RENDU ocn5 ; LOT SEUL ; clé AUS netz:lese_reprise_einmal_1121 ; squelette 13,9 s → 1,9 s sous « an » ; à peser avant l'allumage : relectures de fond ≈ 3,5 × plus serrées pendant une panne. |
| 203 | texte bureau sans clé technique | m8/nuit-buero-fehlertext-1121 @2aea02ab51 (N2 2fa30c8c64) | RENDU jq6f ; texte seul, sans clé ; 1 banc adapté (046-1 l.88). |
Questions ouvertes pour M6 : (1) n°202 touche aussi backendFlag.js l.413 (lecteur de la clé, à cause du cycle d'import) — accepté ? (2) n°202 : faut-il le OUI de M3 (lectures Lohn par le même client, aucun fichier Paie touché) ?
Rien de non corrigé dans mon périmètre. Aucune écriture en base, aucun SQL, aucun deploy, aucune PR. Tableau : travail/M8/NUIT-1121/personal/CIRCUITS.md (section « Relève 2 »).
