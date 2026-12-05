# M40 · livré ↔ en prod (tenu par M40, D63)
Prod = **afd5b1e51c** (M3, 05.12 07:10Z : adac-speichern ; avant : 92fc1205c6 primaire 06:27Z). Pose et allumage : M3 seulement, selon la règle des deux comptes.

| Lot | Branche @tête | Statut | Prochaine étape |
|---|---|---|---|
| Train 18 et lots antérieurs | — | **EN PROD** (36f731e830) | — |
| int5 (G2, T0, T2, T4/T5, T9–T13, T1, 201900/201910, porte V5) | m10/a-integration-5-1204 @86bb83e13b | **EN PROD** (08fbe1140e), 21 clés allumées | — |
| Garde netz_steuerung_zurueck (lot 29) | m10/netz-zurueck-garde-1205 @31773f1c32 (clé netz:zurueck_garde_1205) | livré (NZ) ; merge afd5b1e51c puis relecture RC | relecture, §5, pose M3 |
| Fermeture de netz_steuerung_anwenden (lot 32) | m10/netz-anwenden-zu-1205 | à faire après le 29 (NZ) | idem |
| int6 | m10/a-integration-6-1204 @155f393566 (base 92fc1205c6, 15 clés listées) | merge afd5b1e51c (P8), relecture R17 en cours | relecture R17, §5, pose |
| C (Offenbach LN-Versand) | m10/c-integration-1204 @e723c40373 (relu GO) | fusion de 92fc1205c6 en cours (P8) | relecture R17, §5, pose |
| B | m10/b-integration-1204 @4a2d53c4ff | relecture finale RC en cours | fusion de 92fc1205c6, relecture, §5, pose |
| D1 (abruf) | m10/c-d1-abruf-1204 @01b5dd1585 (relu GO) | intermédiaire ; refusion de la C finale (D66) | relecture RC ou P8, §5, pose |
| int7 / int7-bis | m10/a-integration-7-1204 @3f8f297f2f | ② ③ après la tête int6 finale | relecture R17, §5, pose après int6 |
