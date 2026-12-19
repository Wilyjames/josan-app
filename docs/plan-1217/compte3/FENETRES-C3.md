# FENÊTRES DU COMPTE 3 (COORD3 = session_01UVC4SrQNvXY5Yq9PEzr1Yd) — ouvertes 19.12 10:50-10:52Z

| fenêtre | session | tâche | branche |
|---|---|---|---|
| A1 | session_01UVC4SuqrgaETBhFoWbD96P | 13 ⚠ (mz-schnell d'abord, rebase) puis 63 compte 1 | verdicts/A1.md ; reprise/c3-rebase-mz-schnell-1219 |
| A2 → K-ROUGES-ESSAI-A (11:15Z) | session_01UVC4StNnEiLqn4mHsxS19S | ordre n°5 (5 bancs) + 14 « no tests » | c3/rouges-essai-a-1219 |
| A3 | session_01UVC4SrcQEC3HwqfPmRboX3 | TOUTES les c2-* (59-115 puis 1-58 puis 116-172) | verdicts/A3.md |
| A4 → K-ROUGES-ESSAI-B (11:15Z) | session_01UVC4Sv61Uu1Uzj4QR1gn3E | 7 filtres casse + keine-paie + divers | c3/rouges-essai-b-1219 |
| A5 → K-VERIF (11:15Z) | session_01UVC4SsoYyeeYvksXg9Rx5W | controle_strict + lot_fini --etat à :45 ; compteurs A2 (périmés) puis B2 ; puis K-PREUVES-LIGNES | verdicts/A5.md, c3/verif-*-1219 |
| K-Q6 | session_01UVC4St3bKgboLasSjZ1Nhj | corrélation Q6 (R46-R47) | reprise/c3-q6-1219 |
| K-R3 | session_01UVC4SsxhsyU1rEPP2fYxqG | sources et temps, maxAlter | reprise/c3-r3-quellen-zeit-1219 |
| K-R5 | session_01UVC4SqnkYA3eg2uSrMZnUp | Lot A domaines réels | reprise/c3-r5-domaenen-1219 |
| K-R48 | session_01UVC4SuxZ1nm6cDaFCntuEY | stock commun (R48-R49) | reprise/c3-r48-bestand-1219 |
| K-R40 → K-TRAIN (11:15Z) | session_01UVC4Ss6wCxsMQJZfZ4V34U | R40 PRÊT 2b0e5092dc ; train horaire (gel :00) + K-FICHES entre deux trains | c3/train-1219-<n>, c3/fiches-1219 |
| K-RECETTE60 | session_01UVC4Su6zVER2gwVSVUuK2R | registre R01-R60 | reprise/c3-recette60-1219 |
| K-R4 | session_01UVC4SuB8XcUhbmGo78vYVA | signaux complets | reprise/c3-r4-signale-1219 |
| K-R8 | session_01UVC4StdZypUpz5dJrXbixY | surveillance sans navigateur | reprise/c3-r8-ueberwachung-1219 |
| K-LAGE | session_01UVC4SqQFwzLzNJYQbgpiCT | Lot B la Lage complète | reprise/c3-lage-1219 |
| K-DOSSIER-WARUM | session_01UVC4St3BGSjFEXcXgAwP5v | Lot C Dossier / Warum | reprise/c3-dossier-warum-1219 |

File suivante (fenêtres A libérées) : K-F (un seul solveur, nature de la demande, LV, priorité) → K-R6 (dossier de décision stocké, un seul exécuteur = Vernetzung) → K-R9 (apprentissage, leçons, Assistent).

## 11:15Z — réorganisation (ordres COORD2 n°3-6) : 1 K-TRAIN, 1 K-VERIF, 4 volet A (A1, A3, ROUGES-A, ROUGES-B), 9 volet B (Q6, R3, R5, R48, RECETTE60, R4, R8, LAGE, DOSSIER-WARUM). Branches : c3/<lot>-1219.

## 11:35Z — reconfiguration selon ordres COORD2 n°8-9 (11 actives, 4 fermées après leur lot)
| rôle | session | ex |
|---|---|---|
| K-TRAIN (train-essai) | session_01UVC4Ss6wCxsMQJZfZ4V34U | K-R40 |
| K-REVUE | session_01UVC4St3bKgboLasSjZ1Nhj | K-Q6 → K-F |
| K-VERIF (A1/A2 n-z) | session_01UVC4SsoYyeeYvksXg9Rx5W | A5 |
| A1 (docs/bancs oubliés) | session_01UVC4SuqrgaETBhFoWbD96P | A1 |
| A3 (B2 1re moitié) | session_01UVC4SrcQEC3HwqfPmRboX3 | A3 |
| A6 (B2 2e moitié) | session_01UVC4SuxZ1nm6cDaFCntuEY | K-R48 |
| A7 (A1/A2 a-m) | session_01UVC4SsxhsyU1rEPP2fYxqG | K-R3 (après son merge fiches) |
| A8 (rebases B2 c3) | session_01UVC4SqnkYA3eg2uSrMZnUp | K-R5 (K-R5b arrêté) |
| K-ROUGES-ESSAI-A | session_01UVC4StNnEiLqn4mHsxS19S | A2 |
| K-ROUGES-ESSAI-B | session_01UVC4Sv61Uu1Uzj4QR1gn3E | A4 |
| K-FICHES (fiches-2) | session_01UVC4SuB8XcUhbmGo78vYVA | K-R4 (après son merge fiches) |
| fermées après leur lot | K-RECETTE60, K-R8, K-LAGE, K-DOSSIER-WARUM | finissent, PRÊT, attendent |
