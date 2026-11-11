# RAPPORT — a/rev-einsatzsteuerung-1111 (poste M1.c-einsatz, module einsatzsteuerung)

## Reprise (11.11, compte M1)
- Branche reprise à 496dff4d85 (Revue 15 de l'autre compte, « FINIE », sans rapport dans git ; point d'arrêt = relevé du chef groupe-2.md + dernier commit).
- a/mod-einsatzsteuerung-1111 @9fdcba36f1 : déjà contenue (fusion 13504d96d).
- Fusion de origin/coord/train-ecrans-5 @ac82d59cc (train 29) — merge, sans conflit.

## Déjà fait par la Revue 15 (rien refait)
- mod 1–15 (cloche « Plan senden », Befund Zweitfunktion, homonymes Unterkunft, Schulung, Zwilling, distances, import/adresses double tap, Befund semaine ~0,5 s → dizaines de ms).
- Revue 1–13 : Nachweis du Schicht-Detail, course de la matrice, « Meine Angaben », jour de Berlin (km), noms accessibles, F03 (R1 8301818920, R2 c5d4f91bd6, R3 d126570d99, logic.js 465a5a3790), bancs hotfix-0611 hors calendrier, TRANCHÉ D1 (heure de Berlin), « Plan senden » (compteur, singulier), P061-5.
- P036-F1 (0a1af25558), P036-F3 (496dff4d85).
- Reste hors module : affichage App.jsx:10992 (Lot C) ; F12 = lecture prod reportée (décision n° 16).

## Bancs après fusion du train 29
- `npx vitest run src/modules/einsatzsteuerung` : 122 fichiers, 1222 tests, EXIT=0
- `npx eslint src/modules/einsatzsteuerung` : 0 erreur, 2 avertissements, EXIT=0
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.

## Migrations
- Aucune.

## Revue en profondeur (compte M1) — en cours
- (à compléter : collisions, lenteur avant/après, CSS 390/820/1440)

## POINT D'ARRÊT
- Train 29 fusionné, bancs verts, RENDU (wagon) envoyé à A. Suite : revue en profondeur collisions / lenteur / CSS.
