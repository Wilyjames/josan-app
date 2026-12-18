# ÉTAT — fenêtre ROUGES (plan 1217) · session_016ocQJaZeiNVPxK57X79wLu · branche reprise/rouges-1218 (depuis reprise/pose-1217-k 71cde215fe)

## PASSÉ (18.12)
| # | Rouge | Cause (une phrase) | Correction | Preuve UTC / Berlin |
|---|---|---|---|---|
| 1 | motor-id-1217 (③) | K8 (5300499f36) a ajouté une ligne d'import dans netzVorschlaege.js : les lignes citées par D2 (rassembler : appariement par fichier:ligne) ont glissé d'une ligne, le catalogue du code a gagné 2 doublons (tagesbericht_einstufungrepository#1 = d2_tagesbericht_netz_steuern#6 ; steuerungrepository#1 « Simulation Melden » = d2…#1) et diffère de 400000/prod | import replié sur la ligne 26 (déjà deux imports repliés) ; gen.json + CATALOGUE-RASSEMBLE.md régénérés par rassembler.mjs : 534 Abläufe / 1376 Schritte, à l'octet de 3e2ba4e058 (= la table prod). AUCUN delta, aucune migration touchée | 3/3 · 3/3 |
| 2 | jumeau-motor-ids-1217-pglite | même cause (steuerungrepository#1) | même correction | 5/5 · 5/5 |
| 3 | jumeau-katalog-waisen-1217-pglite | même cause (1376 vs 1377) | même correction | 5/5 · 5/5 |
| 4 | tagesbericht-erinnerung-buero-1217-pglite | même cause | même correction | 5/5 · 5/5 |
| 5 | hotfix-profil-1213-transversal-pglite | 3 fichiers des LOTS 47/48 (adminTuer.js, vernetzung/ich.js, wirkung/zugangTuer.js) lisent droles sans revue | revus : droit (setDroles, administration des Zugänge), identité de session, retour — aucune distribution ; ajoutés à l'instantané avec la raison | 21/21 · 21/21 |
| 6 | audit2-f2-kein-nacktes-lazy | PlanspielVues.jsx (O6, 15.12) appelait React.lazy nu (pas de filet de chunk) | faul(…, { still: true }) (même fallback null) ; vues-1215 admet FaulerBildschirm.jsx (déjà dans l'entrée) | 6/6 · 6/6 ; vues-1215 16/16 · 16/16 |

Commits : d7db601e73 (1-4), (5), 6e53cc698e (6).

## PRÉSENT
Build factice puis banc K7 (77 fichiers) UTC puis Berlin.

## FUTUR
Rapport « ROUGES LOT 1 PRÊT » à la coordination.
