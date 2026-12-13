# Liste d'allumage finale — prochaine pose (13.12.2026)

Tenue par C. Présence vérifiée sur `z1/pose-candidate-1213` @0928a9b850, par `git grep` et `git ls-tree`. La liste est régénérée à chaque nouvelle tête de la candidate.

Chaque clé s'allume par `read_from["<clé>"] = "an"`. Elle s'éteint par « aus » ou en retirant la ligne, ce qui rend l'écran d'hier.
**Aucune clé interdite** (contrôle par script contre la liste des règles). Aucune clé de santé. La paie n'est pas touchée.

Décision de Z1 (13.12, 12:36) : la pose qui vient porte la candidate ; les clés absentes de la candidate vont dans la pose suivante, après fusion et nouvelles portes. Le rang reste celui de l'ordre global des dépendances.

## Pose 1 — la candidate

| rang | clé | suppose | migrations à poser avant | code sur la candidate | fiche | remarque |
|---|---|---|---|---|---|---|
| 1 | `josan:wissen_voll_1213` | — | — | oui (13 fichiers) | oui | demandée par 2 (porte des domaines) : à allumer avec 2, juste avant |
| 2 | `josan:voll_handeln_1213` | 1 ; lit 13 (niveaux, simulateur) | 153000 ✓ | oui (3 fichiers) | oui | en tête, sur demande de Z1 ; sans 13, Josan ne lit pas les niveaux du Regler |
| 3 | `zwilling:katalog_verteilung_1213` | — | 030000 ✓, 110500 ✓ | oui (17 fichiers) | oui |  |
| 4 | `zwilling:ein_zustand_1213` | — | 050000 ✓, 110500 ✓ | oui (10 fichiers) | oui |  |
| 5 | `zwilling:stundenkette_1213` | — | 060000 ✓ | oui (28 fichiers) | oui |  |
| 6 | `fix:stundenkette_wahrheit_1213` | 5 | — | oui (8 fichiers) | oui |  |
| 7 | `zwilling:kette_premium_1213` | 5, 6 | — | oui (6 fichiers) | oui | sans 6, la vue premium montre les chiffres d'hier |
| 8 | `zwilling:profil_regelkreis_1213` | 3 | — | oui (12 fichiers) | oui |  |
| 9 | `zwilling:raccord_7_1213` | 4 | — | oui (9 fichiers) | oui |  |
| 10 | `zwilling:modul_band_1213` | — | — | oui (10 fichiers) | oui |  |
| 11 | `zwilling:modul_verhalten_1213` | 10 | — | oui (3 fichiers) | oui |  |
| 12 | `zwilling:ablauf_kontrolle_1213` | — | 080000 ✓ | oui (14 fichiers) | oui |  |
| 13 | `zwilling:regler_1213` | — | 090000 ✓ | oui (30 fichiers) | oui |  |
| 14 | `zwilling:alle_sinne_1213` | 4 ; 12 pour le LV-Budget | 120000 ✓, 122000 ✓ | oui (6 fichiers) | oui |  |
| 15 | `zwilling:leitstand_voll_1213` | 5 | 140000 ✓ | oui (8 fichiers) | oui |  |
| 16 | `zwilling:fristen_wirken_1213` | 13 | 140000 ✓ | oui (6 fichiers) | oui |  |
| 17 | `zwilling:regler_premium_1213` | 13 ; 5 + 6 (Ziele), 15 (Glieder), 16 (Fristen) | — | oui (5 fichiers) | oui |  |
| 18 | `zwilling:schliessen_katalog_1213` | 3 | 100000 ✓, 121300 ✓ | oui (3 fichiers) | oui |  |
| 19 | `zwilling:katalog_ueberall_1213` | 3 | 110000 ✓ | oui (5 fichiers) | oui |  |
| 20 | `zwilling:raccord_36_1213` | 4 | — | oui (3 fichiers) | oui |  |
| 21 | `josan:wissen_kette_1213` | 1, 5, 8 ou 9 | — | oui (5 fichiers) | oui |  |
| 22 | `ma:zwilling_einfach_1213` | — | — | oui (2 fichiers) | oui | côté Mitarbeiter (J2) |
| 23 | `zwilling:concept_reste_1213` | 4, 13 ; 5 + 7 (drill premium) ; 10 (bande) | 170000 ✓ | oui (7 fichiers) | oui |  |
| 24 | `zwilling:q6_konzept_1213` | 15 | 640100 **absente**, 640500 **absente** | oui (3 fichiers) | oui | pose 1 = tours 1 et 2 (code présent) ; le 3e tour (migrations 640100-640600) va en pose 2 |
| 28 | `zwilling:premium_ueberall_1213` | — | — | oui (12 fichiers) | oui | visuel |
| 29 | `zwilling:digzw_premium_1213` | — | — | oui (3 fichiers) | oui | visuel |
| 30 | `zwilling:fokus_premium_1213` | — | — | oui (2 fichiers) | oui | visuel |
| 31 | `josan:antwort_premium_1213` | 1 | — | oui (4 fichiers) | oui | visuel |
| 32 | `josan:antwort_breit_1213` | 1 | — | oui (2 fichiers) | oui |  |
| 33 | `planung:bestaetigte_schicht_schutz_1119` | — | — | oui (9 fichiers) | oui | garde des Schichten confirmées (Q3, G6) : doit être AN |
| 34 | `zwilling:alt_rueckbau_1213` | 3, 19 | — | oui (3 fichiers) | oui | EN DERNIER : après une semaine sans erreur nouvelle, la propriétaire prévenue avant (M4.8) |

## Pose 2 — après la fusion (absentes de la candidate)

| rang | clé | suppose | migrations à poser avant | code sur la candidate | fiche | remarque |
|---|---|---|---|---|---|---|
| 19 b | `zwilling:eine_verteilung_1213` | 3 ; la règle `zwilling_verteil_profile` (121300) | 690000 **absente** | **absente** | **non** | HF4 (181/182) |
| 24 e | `zwilling:q1_konzept_1213` | 15 (Leitstand) ; 5 (chaîne) | — | **absente** | **non** | HF2 (Q1 : 33, 42, 47, 57) |
| 25 | `zwilling:q2_konzept_1213` | 17 (Vergleich), 12 (Vorausblick) | — | **absente** | **non** |  |
| 26 | `zwilling:messung_alles_1213` | 8, 15 | 630000 **absente**, 631400 **absente** | **absente** | **non** |  |
| 27 | `n3:q2_reste_1213` | 4, 12, 13 | 660000 **absente**, 660700 **absente**, 660900 **absente** | **absente** | **non** | N3 (lignes 74, 81, 90, 96, 100, 105, 106, 125, 127, 131) |
| 27 c | `zwilling:material_klassement_1213` | — | — | **absente** | **non** | N4 (ligne 135) |
| 27 d | `zwilling:ort_im_rang_1213` | 13 (Planungsassistent) | — | **absente** | **non** | N4 (ligne 203) |
| 27 e | `zwilling:material_warum_1213` | — | — | **absente** | **non** | N4 (ligne 208) |
| 27 f | `zwilling:vorwoche_uebung_1213` | 15 (Leitstand) | — | **absente** | **non** | J2 (ligne 82) |
| 27 g | `josan:eine_skala_1213` | 2 (josan:voll_handeln_1213) | — | **absente** | **non** | J2 (ligne 350) |
| 27 h | `zwilling:q3_konzept_1213` | 20 (raccord_36), 13 | — | **absente** | **non** | t3 (lignes 134, 145, 147, 153, 162, 169) |
| 27 i | `zwilling:material_objekt_1213` | 4 (ein_zustand) | 730000 **absente** | **absente** | **non** | N4 (ligne 189, matériel) |
| 27 j | `zwilling:objekt_unterkunft_1213` | 4 (ein_zustand) | — | **absente** | **non** | HF4 (ligne 189, logement) |
| 27 m | `zwilling:impakt_mehr_1213` | — | — | **absente** | **non** | J2 (ligne 201) |
| 27 l | `zwilling:fristen_portee_1213` | 16 (fristen_wirken) | — | **absente** | **non** | HF4 (ligne 210) |
| 27 k | `zwilling:q5_t7_1213` | 4 (ein_zustand) | — | **absente** | **non** | t7 (lignes Q5 : 347, puis 332-349) |

Plus, en pose 2 : les migrations 640100 à 640600 du 3e tour de `zwilling:q6_konzept_1213` (HF3), et le code des branches pas encore fusionnées sous des clés déjà en pose 1 (J2 sous `ma:zwilling_einfach_1213`, Q3 sous `zwilling:raccord_36_1213`). Sans elles, ces clés allumées donnent l'état de la candidate.
