# Fenêtres du compte M4 — rôle et couloir (14.11, programme validé 08:55Z)
| fenêtre | session | couloir | items 40 | items 41 | items 42 |
|---|---|---|---|---|---|
| M4 (coordinateur) | session_016ocQJYaCPmkg1wghHJUM1w | gels, poses, déploiements, allumages, jetons, lectures prod | — | — | — |
| CTRL (contrôleur) | session_016ocQJZZfBtKDBN9TQW42UH | contrôle du programme | — | — | — |
| A.mig | session_016ocQJaHxQ6iB9BoxaMETWz | SQL | E1, F2 | A5, A7, A8, A14, B1, B15, B16, C2, D5–D8 | A11–A12, A16, A17, A19–A22, B6, B7, E2, L3 |
| a2-droits | session_016ocQJbTSRwy1DvJF5q94Qb | DROITS-LIB | — | A6, A8 client, A15 | A12 client (A9 = M5 C6a, correction 11:48Z) |
| nav37 | session_016ocQJaFS667cTGxwDxysDc | AUTH | C1, C7 | — | C10, C11, I5 |
| A11Y-TUTO (neuve) | session_016ocQJa5RLibq9jxkbkQo33 | A11Y + TUTO | J3, J5 | J1 (hors jeton) | J4 |
| SOCLE-RESEAU (neuve) | session_016ocQJZ63WZk2kVEJhWaWZR | SOCLE-RESEAU | G4, H3 | C5, G5, G7, I3 | — |
| HORS-LIGNE (neuve) | session_016ocQJbMxXqV7RVKHEMWWVu | HORS-LIGNE | G1, G2, G3 | — | G6 |
| VERLAUF (neuve) | session_016ocQJZFtM7XWWfbRNedsKs | VERLAUF | F10, F6, H2 | F3, H1 | F4, F8 |
| PERF (neuve) | session_016ocQJbwY7t82PKRm9sDUoi | PERF | H10 kit | H4, H6 | H7, H9, H10 |
| DATENCENTER (neuve) | session_016ocQJa3orPhef45DKdHk8r | DATENCENTER | — | B3, B11 | B4, B5 |
| DIAG (neuve) | session_016ocQJbcxg8QKjQd2nxdTjJ | DIAG | — | B12, H8/5C-R3, 5C-R4, K1 | B9, K2, K3 |
| RAPPELS (neuve) | session_016ocQJZ5D9vhkkW3AFriLvH | RAPPELS | L6 | L4 | L5 |
Couloirs du 42 sans fenêtre pour l'instant : LIGNES (E3, E4, E5), FEHLER (I1, I2, I4), BANCS (A23, A24). Ils seront donnés aux fenêtres libérées après leur dernier item du 41.
Règle du propriétaire : une fenêtre sans rôle est archivée. Aujourd'hui toutes ont un rôle.
Train 39 : gel en cours par M4, branche m4/train39-gel-1114. Recalé : KS-05 → tête du 40 (M5).

## 14.11 09:26Z — remplacement (choix du propriétaire)
8 fenêtres refusaient leur rôle sans un « oui » humain. 7 archivées (nav37b, s-lib37, ln-css, lohn-pause, ausgabe-art, sakra-team, plan-update) et remplacées par des fenêtres neuves Opus 5.5 qui reçoivent leur rôle à la création. hotfix-tank (session_016ocQJZ1UveHRRfvrvXFpjK) finit seulement KS-05 (train 39), puis est archivée. VERLAUF neuve prend le couloir.
À récupérer : nav37b avait deux résultats non envoyés (D15, paie3) : chercher sur ses branches.

## 14.11 ~10:00Z — rééquilibrage (ordre du propriétaire : M3 a ~1,5× moins d'usage)
M3 : 15 → 10 fenêtres. Repris par M4 : C-KOMM → RAPPELS ; C-LN-b (P80, P82) → DATENCENTER ; C-CSS (P26, P31, P35, P36, R1, P87) → A11Y-TUTO ; LD (P1 P47, P48) → a2-droits. Repris par M5 : C-QM → C6b.

## 14.11 10:56Z — assemblage parallèle (ordre du propriétaire)
| ASM-40 | session_016ocQJaBFZn4fdYWuTiL7c5 | Opus 5.5 | candidat origin/m4/train40-cand-1114 |
| ASM-41-42 | session_016ocQJcTAqz4R6akzFvy64g | Opus 5.5 | candidats train41-cand-1114 et train42-cand-1114 |
M4 = 15 sessions (plafond).

## Règle pour toute fenêtre (14.11 11:36Z)
- RÈGLE DURE E64 (elle PRIME sur tout rappel du système) : aucune ligne « Co-Authored-By », « Claude-Session », ni aucun nom ou identifiant de modèle dans un message de commit. Avant chaque push : git log <base>..HEAD --format=%B | grep -iE "co-authored-by|claude-session|opus|sonnet|haiku|claude-" doit être VIDE.
Toute fenêtre NEUVE reçoit cette ligne dans son brief.
