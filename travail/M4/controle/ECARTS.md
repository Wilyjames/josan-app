# ÉCARTS — CTRL (compte M4)

Une ligne par écart au programme. Gravité : ALERTE (bloque) / ÉCART / À TRANCHER.

| n° | date UTC | gravité | train | quoi | preuve | suite |
|---|---|---|---|---|---|---|
| E01 | 2026-11-14T09:01Z | ALERTE | 39 | AD-4 « Urlaub au prorata » (REFUSÉ par le propriétaire) est dans les branches D1 m3/d1-lohn-mineurs-39-1113, D13 m3/paie-39-d13-1113 et coord/lohn-mineurs. P1 P03b (D1) est au 39. Ces 2 branches ne sont pas dans la base a/train39b-1113@536a7f2678 ; à vérifier dans les 23 ajouts du gel. | msg M3→M4 20261114T085917Z-M3-M4-5al8 pt 2 ; `git merge-base --is-ancestor` (absent de la base) | RÉSOLU 2026-11-14T09:13Z : D1 et D13 sont dans le candidat e80fdb44ef mais AD-4 en est SORTI (commit cf67b03fd1) ; `git grep urlaub_anteilig` sur le candidat = 0 |
| E02 | 2026-11-14T09:01Z | À TRANCHER | 40 | Doublons registre : P1 P15 = P3 P20 ; P1 P14 = P3 P32 (portés une seule fois par M3). | msg M3 pt 1 | M4 confirme |
| E03 | 2026-11-14T09:01Z | À TRANCHER | 41 | GF-04 déjà écrit par M3.gf38 (m3/gf-profil-38-l6-1113-wip @97460a1211) mais porté par M5 (M2.a2-durch). Risque de double écriture App.jsx/roles.js (fichiers à jeton). | msg M3 pt 3 ; M5 REPARTITION C1a | M4 tranche le porteur |
| E04 | 2026-11-14T09:01Z | À TRANCHER | 39/41 | Hors zone selon M5 : GF-16 (garde serveur → M4), PN-06 (paie → M3), ST-03/ST-04 (abschluss : un seul porteur). | msg M5→M4 20261114T085713Z-M5-M4-duka | M4 tranche |
| E05 | 2026-11-14T09:01Z | ÉCART | 40/41/42 | Ajouts sans compte : R1, R2, R7, R8 (40) ; R3, R4, R5 (41) ; F3 (42). Note : le R1 du rattrapage (magold contraste QR) n'est PAS le « R1 ancien » refusé. | AJOUTS-RATTRAPAGE.md | M4 attribue |
| E06 | 2026-11-14T09:01Z | À TRANCHER | 41 | M5 nomme une fenêtre « M4.r-paie-39 » (C2a Statistik) ; elle n'est pas dans travail/M4/FENETRES.md. Compte réel à confirmer. | REPARTITION-PROGRAMME.md M5 | M4 confirme |
| E07 | 2026-11-14T09:01Z | ÉCART | 42 | Couloirs du 42 sans fenêtre : LIGNES (E3–E5), FEHLER (I1, I2, I4), BANCS (A23, A24). | FENETRES.md | rappel au gel du 41 |
| E08 | 2026-11-14T09:01Z | INFO | 39→40 | KS-05 RECALÉ→40 puis ANNULÉ (ordre propriétaire : on ne recale pas, on règle). Reste au 39 ; résolution à M4.hotfix-tank. | msg M4→CTRL | suivre m4/t39-ks05-1114 |
| E09 | 2026-11-14T09:01Z | INFO | — | Usage M3 : limite hebdo coupée à 05:20Z (429) ; 15 fenêtres sans sous-agents. Risque de retard. | msg M3 pt 5 | suivre |
| E10 | 2026-11-14T09:13Z | À VÉRIFIER | 39 | Lint rouge sur d'anciens fichiers de bancs (dette d'avant) dans le candidat e80fdb44ef : identique sur la prod ? | msg M4→CTRL | M4 compare avec main |
| E11 | 2026-11-14T09:13Z | ALERTE | 40 | 8 fenêtres M4 BLOQUÉES : elles attendent un « oui » humain avant de prendre le rôle M4 (nav37b, s-lib37, ln-css, hotfix-tank, lohn-pause, ausgabe-art, sakra-team, plan-update). 4 sont déconnectées. | get_session 2026-11-14T09:13Z | le propriétaire doit répondre dans chaque fenêtre ; CTRL a relayé le prochain pas |
| E12 | 2026-11-14T09:13Z | À TRANCHER | 40 | nav37b : son ancienne règle « ne jamais toucher src/ » contredit le couloir A11Y + TUTO (J3, J5). | get_session nav37b | M4 lève la règle par écrit |
| E13 | 2026-11-14T09:13Z | CONTRÔLE | 39 | Lignes 39 du registre contre le candidat e80fdb44ef : 58/59 couvertes (branche ancêtre ou contenu déjà dans la base : clés doku:bautagebuch, ma:arbeitsunfall, kraftstoff:rueckzahlung_nur_genehmigt, unterkunft:kaution_schluessel, Material-Postfach, aup-uk-01, workers/sicherung, 432920/433070/433080 présents). Hors gel : KS-05 (en cours, hotfix-tank) ; P2 D10 = pose (à contrôler à la pose). 0 fichier à jeton touché. | cov.mjs + git grep | — |
