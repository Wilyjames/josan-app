# Liste d'allumage finale — prochaine pose (13.12.2026)

Tenue par C. Présence vérifiée sur `z1/pose-candidate-1213` @dcda72b4dd, par `git grep` et `git ls-tree`. La liste est régénérée à chaque nouvelle tête de la candidate.

Chaque clé s'allume par `read_from["<clé>"] = "an"`. Elle s'éteint par « aus » ou en retirant la ligne, ce qui rend l'écran d'hier.
**Aucune clé interdite** (contrôle par script contre la liste des règles). Aucune clé de santé. La paie n'est pas touchée.

Décision de Z1 (13.12, 12:36) : la pose qui vient porte la candidate ; les clés absentes de la candidate vont dans la pose suivante, après fusion et nouvelles portes. Le rang reste celui de l'ordre global des dépendances.

## État en prod (14.12, 05:44Z, relevé Z1)

**PROD = dfa3a8d662 depuis 05:17Z** (fusion : pose 2 + pose 3 + migration 20261214110000 + menu HF-NAV). **Les 65 clés des listes pose 1 (31) et pose 2 (34) sont toutes AN en prod** (recoupement Z1), dont `n3:q2_reste_1213` (05:43Z — oubliée des groupes de pose 2, rattrapée ; cmp IDENTIQUE, carte 1567, cloches 0). AN aussi : les clés de la pose 3 (allumées avec la pose 2 en 3 groupes, 02:48–03:04Z), `josan:assistent_premium_1213` (23:19Z), `projekte:nachtrag_premium_1213` (01:24Z), `nav:ordnung_premium_1214` (05:25Z). Aucune clé interdite AN, tagesbericht:design an. PORTE-4 rejeu court 4/4 CONFORME sur dfa3a8d662 (433f0ab683, 939 fichiers, 0 rouge UTC et Berlin). **Reste** : `projekte:dokumentation_1214` — **ordre de la propriétaire (05:45Z) : pas d'en-tête, une ligne avec les onglets** ; DOK a corrigé l'écran : verser **6ed474394e** (avance rapide sur 512d848162, 3 corrections de Z1 gardées, migration 20261214100000 identique), **PAS 512d848162** (bus 2dc4c6bf9c) ; tête de DOK à 07:19 : **bcd1493a3e** (+ nom du coordinateur prévu par zone, saisi avant Speichern et imprimé au PDF ; écran de travail 21:9 du bureau ; relevés complets, 82 mesures, 0 débordement), sha final annoncé par DOK au bus ; puis FUSION verse (+ 55 écarts m02), pose de 20261214100000, allumage sous contrôle de paie. Les sections ci-dessous gardent l'état de préparation de chaque pose.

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
| 8 | `zwilling:profil_regelkreis_1213` | 3 | — | oui (13 fichiers) | oui |  |
| 9 | `zwilling:raccord_7_1213` | 4 | — | oui (10 fichiers) | oui |  |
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
| 24 | `zwilling:q6_konzept_1213` | 15 | 640100 **absente**, 640800 **absente** | oui (3 fichiers) | oui | pose 1 = tours 1 et 2 (code présent) ; le 3e tour (migrations 640100-640800) va en pose 2 |
| 28 | `zwilling:premium_ueberall_1213` | — | — | oui (13 fichiers) | oui | visuel |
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
| 26 | `zwilling:messung_alles_1213` | 8, 15 | 630000 **absente**, 631500 **absente** | **absente** | **non** |  |
| 27 | `n3:q2_reste_1213` | 4, 12, 13 | 660000 **absente**, 660700 **absente**, 660900 **absente** | **absente** | **non** | N3 (lignes 74, 81, 90, 96, 100, 105, 106, 125, 127, 131) |
| 27 d | `zwilling:ort_im_rang_1213` | 13 (Planungsassistent) | — | **absente** | **non** | N4 (ligne 203) |
| 27 e | `zwilling:material_warum_1213` | — | — | **absente** | **non** | N4 (ligne 208) |
| 27 f | `zwilling:vorwoche_uebung_1213` | 15 (Leitstand) | — | **absente** | **non** | J2 (ligne 82) |
| 27 g | `josan:eine_skala_1213` | 2 (josan:voll_handeln_1213) | — | **absente** | **non** | J2 (ligne 350) |
| 27 h | `zwilling:q3_konzept_1213` | 20 (raccord_36), 13 | — | **absente** | **non** | t3 (lignes 134, 145, 147, 153, 162, 169) |
| 27 i | `zwilling:material_objekt_1213` | 4 (ein_zustand) | 730000 **absente** | **absente** | **non** | N4 (ligne 189, matériel) |
| 27 j | `zwilling:objekt_unterkunft_1213` | 4 (ein_zustand) | — | **absente** | **non** | HF4 (ligne 189, logement) |
| 27 m | `zwilling:impakt_mehr_1213` | — | — | **absente** | **non** | J2 (ligne 201) |
| 27 l | `zwilling:fristen_portee_1213` | 16 (fristen_wirken) | — | **absente** | **non** | HF4 (ligne 210) |
| 27 n | `zwilling:verteilung_sofort_1213` | 3 (katalog_verteilung) | 691000 **absente** | **absente** | **non** | HF4 (ligne 185) |
| 27 p | `zwilling:warum_erstes_1213` | — | — | **absente** | **non** | N4 (ligne 208) |
| 27 q | `zwilling:regler_eine_seite_1213` | — | — | **absente** | **non** | J2 (ligne 213, portes existantes) |
| 27 r | `zwilling:material_lehren_1213` | — | — | **absente** | **non** | N4 (ligne 130) |
| 27 s | `zwilling:notation_im_rang_1213` | — | — | **absente** | **non** | t3 (ligne 163) — allumée par ordre de la propriétaire (Z1 15:28) |
| 27 t | `zwilling:was_waere_ueberall_1213` | — | — | **absente** | **non** | F5b (ligne 201) — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 u | `zwilling:band_handeln_1213` | — | — | **absente** | **non** | F5b (ligne 7, Handeln eineHand) / t2 — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 v | `fix:kein_falscher_null_1213` | — | — | **absente** | **non** | t3 / N4 — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 y | `zwilling:plan_wirkung_1213` | — | — | **absente** | **non** | N2 (ligne 202 ⑤, 36bcd1d71e + 1bc91be58a, branche z1/n2-ecrans-1213) — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 z | `zwilling:bilanz_gemessen_1213` | raccord_36_1213 (n'agit que si elle est AN) | — | **absente** | **non** | N2 (ligne 150, abb7fdf47e, branche z1/n2-ecrans-1213) — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 zb | `zwilling:verlauf_ehrlich_1213` | — | — | **absente** | **non** | V394 (ligne 394 : « Noch zu wenig Verlauf » au lieu de prédire ; branche z1/v394-verlauf-1213) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 a | `zwilling:leitstand_premium_1213` | — | — | **absente** | **non** | fusion (premium du Leitstand) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 b | `verwaltung:konten_hotfix_1213` | — | — | **absente** | **non** | fusion (konten hotfix, migration 680000) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 c | `bestaetigung:woche_nur_gezeigt_1213` | — | — | **absente** | **non** | fusion (Ganze Woche 9b74cff4ba) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 d | `business:fz_panne_werkstatt_1213` | — | — | **absente** | **non** | fusion (N3 circuits) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 e | `business:nachweis_abgelaufen_sperre_1213` | — | — | **absente** | **non** | fusion (N3 circuits) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 f | `business:stunden_ohne_lv_position_1213` | — | — | **absente** | **non** | fusion (N3 circuits) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 g | `fix:ks_glocken_badge_1213` | — | — | **absente** | **non** | fusion (N3, migration 200500) — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 w | `zwilling:lohn_pruefung_1213` | — | — | **absente** | **non** | HF1 22bb0a23ff + branchement Z1 0ba64d75d7 (ligne 155, ordre de la propriétaire ; contrôle de paie avant et après par Z1) |
| 27 k | `zwilling:q5_t7_1213` | 4 (ein_zustand) | 627100 **absente** | **absente** | **non** | t7 (lignes Q5 : 347, puis 332-349) |

Plus, en pose 2 : les migrations 640100 à 640700 du 3e tour de `zwilling:q6_konzept_1213` (HF3, sur la fusion depuis le squash 0fe73177e9) et 640800 (HF3 405cff162b, pas encore fusionnée), et le code des branches pas encore fusionnées sous des clés déjà en pose 1 (J2 sous `ma:zwilling_einfach_1213`, Q3 sous `zwilling:raccord_36_1213`). Sans elles, ces clés allumées donnent l'état de la candidate.

## Pose 2 — état exact sur la fusion

Contrôle sur la pose 2 figée @ff39579eb3 (même méthode ; la tête de `z1/zwilling-fusion-1213` porte en plus la pose 3, section suivante). Une clé « pas encore fusionnée » attend l'entrée de sa branche ; sa pose 2 ne peut pas partir sans elle.

| rang | clé | code sur la fusion | fiche sur la fusion | migrations de la fusion qui nomment la clé | remarque |
|---|---|---|---|---|---|
| 19 b | `zwilling:eine_verteilung_1213` | oui (7 fichiers) | oui | 690000, 696000, 696150, 696200 | HF4 (181/182) |
| 24 e | `zwilling:q1_konzept_1213` | oui (10 fichiers) | oui | 740100, 740200 | HF2 (Q1 : 33, 42, 47, 57) |
| 25 | `zwilling:q2_konzept_1213` | oui (18 fichiers) | oui | 631200, 731000, 731200 |  |
| 26 | `zwilling:messung_alles_1213` | oui (20 fichiers) | oui | 630000, 630100, 630200, 630300, 630310, 630320, 630400, 630500, 630600, 630700, 630800, 630900, 630950, 631000, 631100, 631200, 631300, 631400, 631500 |  |
| 27 | `n3:q2_reste_1213` | oui (46 fichiers) | oui | 660000, 660700, 660900, 661000, 730700, 731400 | N3 (lignes 74, 81, 90, 96, 100, 105, 106, 125, 127, 131) |
| 27 d | `zwilling:ort_im_rang_1213` | oui (2 fichiers) | oui | — | N4 (ligne 203) |
| 27 e | `zwilling:material_warum_1213` | oui (2 fichiers) | oui | — | N4 (ligne 208) |
| 27 f | `zwilling:vorwoche_uebung_1213` | oui (3 fichiers) | oui | — | J2 (ligne 82) |
| 27 g | `josan:eine_skala_1213` | oui (4 fichiers) | oui | — | J2 (ligne 350) |
| 27 h | `zwilling:q3_konzept_1213` | oui (11 fichiers) | oui | 730600 | t3 (lignes 134, 145, 147, 153, 162, 169) |
| 27 i | `zwilling:material_objekt_1213` | oui (4 fichiers) | oui | 730000, 730700 | N4 (ligne 189, matériel) |
| 27 j | `zwilling:objekt_unterkunft_1213` | oui (2 fichiers) | oui | — | HF4 (ligne 189, logement) |
| 27 m | `zwilling:impakt_mehr_1213` | oui (5 fichiers) | oui | — | J2 (ligne 201) |
| 27 l | `zwilling:fristen_portee_1213` | oui (2 fichiers) | oui | — | HF4 (ligne 210) |
| 27 n | `zwilling:verteilung_sofort_1213` | oui (3 fichiers) | oui | 691000 | HF4 (ligne 185) |
| 27 p | `zwilling:warum_erstes_1213` | oui (2 fichiers) | oui | — | N4 (ligne 208) |
| 27 q | `zwilling:regler_eine_seite_1213` | oui (6 fichiers) | oui | 736100 | J2 (ligne 213, portes existantes) |
| 27 r | `zwilling:material_lehren_1213` | oui (3 fichiers) | oui | — | N4 (ligne 130) |
| 27 s | `zwilling:notation_im_rang_1213` | oui (4 fichiers) | oui | — | t3 (ligne 163) — allumée par ordre de la propriétaire (Z1 15:28) |
| 27 t | `zwilling:was_waere_ueberall_1213` | oui (2 fichiers) | **non** | — | F5b (ligne 201) — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 u | `zwilling:band_handeln_1213` | oui (2 fichiers) | **non** | 740400, 740500 | F5b (ligne 7, Handeln eineHand) / t2 — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 v | `fix:kein_falscher_null_1213` | oui (2 fichiers) | oui | — | t3 / N4 — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 y | `zwilling:plan_wirkung_1213` | oui (3 fichiers) | oui | — | N2 (ligne 202 ⑤, 36bcd1d71e + 1bc91be58a, branche z1/n2-ecrans-1213) — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 z | `zwilling:bilanz_gemessen_1213` | oui (4 fichiers) | oui | — | N2 (ligne 150, abb7fdf47e, branche z1/n2-ecrans-1213) — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 zb | `zwilling:verlauf_ehrlich_1213` | oui (3 fichiers) | oui | — | V394 (ligne 394 : « Noch zu wenig Verlauf » au lieu de prédire ; branche z1/v394-verlauf-1213) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 a | `zwilling:leitstand_premium_1213` | oui (11 fichiers) | oui | — | fusion (premium du Leitstand) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 b | `verwaltung:konten_hotfix_1213` | oui (4 fichiers) | oui | — | fusion (konten hotfix, migration 680000) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 c | `bestaetigung:woche_nur_gezeigt_1213` | oui (3 fichiers) | oui | — | fusion (Ganze Woche 9b74cff4ba) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 d | `business:fz_panne_werkstatt_1213` | oui (1 fichiers) | oui | — | fusion (N3 circuits) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 e | `business:nachweis_abgelaufen_sperre_1213` | oui (1 fichiers) | oui | — | fusion (N3 circuits) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 f | `business:stunden_ohne_lv_position_1213` | oui (3 fichiers) | oui | — | fusion (N3 circuits) — ordre de la propriétaire : toutes les clés neuves allumées |
| 28 g | `fix:ks_glocken_badge_1213` | oui (2 fichiers) | oui | 200500 | fusion (N3, migration 200500) — ordre de la propriétaire : toutes les clés neuves allumées |
| 27 w | `zwilling:lohn_pruefung_1213` | oui (1 fichiers) | **non** | — | HF1 22bb0a23ff + branchement Z1 0ba64d75d7 (ligne 155, ordre de la propriétaire ; contrôle de paie avant et après par Z1) |
| 27 k | `zwilling:q5_t7_1213` | oui (11 fichiers) | oui | 627100, 730300, 730400 | t7 (lignes Q5 : 347, puis 332-349) |

### Migrations sur la fusion absentes de la candidate (81)

Toutes additives, à poser avant d'allumer les clés de la pose 2, dans l'ordre des noms :

- `20261213200400_n3_fz_tuev_sortie.sql`
- `20261213200500_n3_ks_badge.sql`
- `20261213200600_n3_ln_kw_fehlt_alle.sql`
- `20261213210000_q7_sicherheit.sql`
- `20261213210100_q7_glocke_eigene_kopie.sql`
- `20261213600400_n1_client_fehler_meldung.sql`
- `20261213610000_zwilling_nur_hauptprofil_ueberall.sql`
- `20261213620100_n1_eine_hand_regler_einmal.sql`
- `20261213620200_n1_motor_schalter_einmal.sql`
- `20261213627100_q5_t7_szenario_genau.sql`
- `20261213630000_zwilling_messung_alles.sql`
- `20261213630100_zwilling_messung_diagnose.sql`
- `20261213630200_zwilling_messung_au.sql`
- `20261213630300_zwilling_messung_schaden.sql`
- `20261213630310_zwilling_messung_unfall_verwaltung.sql`
- `20261213630320_zwilling_messung_unfall_qm.sql`
- `20261213630400_zwilling_messung_miete.sql`
- `20261213630500_zwilling_messung_unterkunft_leer.sql`
- `20261213630600_zwilling_messung_unterkunft_anpassung.sql`
- `20261213630700_zwilling_messung_fahrt_person.sql`
- `20261213630800_zwilling_messung_wirtschaft.sql`
- `20261213630900_zwilling_messung_vorschuss.sql`
- `20261213630950_zwilling_messung_notenpunkte.sql`
- `20261213631000_zwilling_messung_fakt_stunden.sql`
- `20261213631100_zwilling_messung_stand.sql`
- `20261213631200_zwilling_messung_notenpunkte_eine_quelle.sql`
- `20261213631300_zwilling_messung_anker_entscheid.sql`
- `20261213631400_zwilling_messung_system_daten.sql`
- `20261213631500_zwilling_messung_ln_stufen.sql`
- `20261213640100_q6_leitstand_spanne.sql`
- `20261213640200_q6_hebel_rejeu.sql`
- `20261213640300_q6_ersatz_motor.sql`
- `20261213640400_q6_vorausblick_fakten.sql`
- `20261213640500_q6_titulare.sql`
- `20261213640600_q6_hebel_vorschuss.sql`
- `20261213640700_q6_szenario_uebernehmen.sql`
- `20261213640800_q6_ereignis_simulation.sql`
- `20261213650000_q7b_client_fehler_search_path.sql`
- `20261213650100_q7b_messung_nur_server_leitung.sql`
- `20261213650200_q7c_messung_haerten.sql`
- `20261213650300_zwilling_kette_woche_mahnen.sql`
- `20261213660000_n3_prognose_ist.sql`
- `20261213660700_n3_traeger_ohne_recht.sql`
- `20261213660900_n3_engpass_traeger.sql`
- `20261213661000_n3_ereignis_start.sql`
- `20261213670000_zwilling_nur_hauptprofil_glocke.sql`
- `20261213670100_zwilling_nur_hauptprofil_kanaele.sql`
- `20261213680000_konten_hotfix_akte_verknuepfen.sql`
- `20261213690000_zwilling_eine_verteilung.sql`
- `20261213691000_zwilling_verteilung_sofort.sql`
- `20261213695100_n1_glocke_hauptprofil_einmal.sql`
- `20261213696000_n1_netz_traeger_verteilung.sql`
- `20261213696100_n1_waechter_schutz_einmal.sql`
- `20261213696150_n1_verteilung_an_zurueck.sql`
- `20261213696200_n1_eskalation_katalog.sql`
- `20261213696300_n1_kanaele_konto_inaktiv.sql`
- `20261213696400_n1_alle_sinne_einmal.sql`
- `20261213700000_zwilling_f2b_leitstand.sql`
- `20261213710000_zwilling_vorhersage_schliessen.sql`
- `20261213720000_q7c_search_path_hf2_hf5.sql`
- `20261213720100_q7d_fakt_stunden_verlauf.sql`
- `20261213720200_q7d_messung_stand_verbandbuch.sql`
- `20261213720300_q7e_vorhersage_garde_search_path.sql`
- `20261213720400_q7f_waechter_schutz_search_path.sql`
- `20261213730000_n4_zwilling_objekt_material.sql`
- `20261213730200_q2_kette_woche_wer_wann.sql`
- `20261213730300_q6_annehmen_t7.sql`
- `20261213730400_q6_weitere_uebernehmen.sql`
- `20261213730500_zwilling_echtzeit.sql`
- `20261213730600_q3_netz_wirkung.sql`
- `20261213730700_n4_zwilling_ereignis_n3_material.sql`
- `20261213730800_team_unterweisung_offen_buero.sql`
- `20261213731000_q2_mein_zwilling_profil.sql`
- `20261213731200_q2_frist_rejeu.sql`
- `20261213731400_n3_krank_ausfall.sql`
- `20261213736100_zwilling_profilziel_soll.sql`
- `20261213740100_zwilling_q1_glocke_anker.sql`
- `20261213740200_zwilling_q1_soll_garde.sql`
- `20261213740400_zwilling_band_eine_hand.sql`
- `20261213740500_zwilling_band_ln_anfordern.sql`
- `20261213750000_q7w_search_path_rest.sql`

## Groupe « candidate 76df04f499 » (décision Z1, 13.12 23:06)

**PROD = 76df04f499 depuis 23:04Z** (bus ba90a5e166 : cmp prod et staging IDENTIQUES, photo-paie inchangée, err24 0), **puis PROD = dcda72b4dd depuis 01:10Z** (bus 36245c340d). Contrôle de paie avant et après chaque allumage. Rien n'est allumé par cette session.

| Clé | Contenu | Suppose | Migrations | État |
|---|---|---|---|---|
| `josan:assistent_premium_1213` | écrans de l'Assistent premium (AP-A, AP-B, AP-C ; 0c48ca4dee, f858218fd1) | pose prod de 76df04f499 | aucune | **AN depuis 23:19Z** (cmp IDENTIQUE, carte 1528 égale à la cible, cloches 0) |
| `projekte:nachtrag_premium_1213` | fenêtre NM, écrans Nachtrag-Modell (onglet Los, formulaire LN à en-têtes, Cockpit/Alarm/NT-Antrag/LV harmonisés ; mise en page seule, clé AUS = rendu d'hier) | **en prod** avec dcda72b4dd (01:10Z) : NM 88e6a910a9, tête 52079cb91b (retour Z1 : tableaux Stand · Prognose, Alarm entière dès 1440) sur `z1/nm-premium-1213` (base 2e7314f193) | aucune | **AN depuis 01:24Z** (cmp IDENTIQUE, carte 1529 égale à la cible ; bus 36245c340d) ; fiche docs/schalter/projekte-nachtrag-premium-1213.md |
| `projekte:dokumentation_1214` | **à venir** — mission DOK (autre compte, prompt travail/Z1/PROMPT-DOK-1214.md sur coord/bus-1111) : onglet « Dokumentation » du module Projekte, un document par Baustelle × KW (Personal, Anmerkungen, Anweisungen, Material), bouton de fin de semaine, aperçu modifiable puis Speichern, signature dessinée par chaque coordinateur, PDF par le moteur existant src/lib/dokument/pdf.js | **rendue** : `dok/projektdoku-1214` @f9bebd570f (RENDU.md au bus f8837df3d4 ; base fusion 311fd3d800 ; onglet « Dokumentation » du module Projekte, écran premium, signature dessinée, PDF ; 61 images, 68 mesures). Audit t6 Q7an (8882c9a360) : conforme sur le fond (RLS, gardes, gel sans contournement) ; **écart : ETAT-CIBLE sans projekte:dokumentation_1214 (T12 rouge) + TRUNCATE** — corrections prises par Z1 (e98ccb9a21) sur `z1/dok-fix-1214` @512d848162 : ETAT-CIBLE avec la clé (T12), garde BEFORE TRUNCATE (migration non posée, corrigée en place + inverse), « Std. » à l'écran et au PDF ; audit t6 Q7ap (65687028f7) CONFORME, écart m02 : 55 entrées de projekt_dokumentation à ranger ; puis écran corrigé par DOK sur ordre de la propriétaire (pas d'en-tête : une ligne d'onglets Los + Projekt et KW) — à verser : 6ed474394e ou le sha final de DOK, pas 512d848162 ; FUSION verse après HF-NAV (ordres DOK e00914ab09), puis pose, allumage | `20261214100000_projekt_dokumentation.sql` (+ inverse) | à compléter au rendu |
| `nav:ordnung_premium_1214` | **à venir** — HF-NAV, menu : Cockpit en premier, ordre et noms premium, Regler → « Zwilling-Steuerung » | **rendue** : `z1/hf-nav-1214` @1a6eaa4e19 (+ l'écran « Cockpit » de la Disposition devient « Tagesübersicht » sous la clé ; captures de l'ordre final ; f83fa4758a + ordre final demandé par la propriétaire : Kommunikation et Lohn & Gehalt dans les 5 premiers ; Zwilling, Zwilling-Steuerung, Tagesbericht après Koordination ; Disposition puis Kraftstoff ; base dcda72b4dd ; menue.js, navOrdnungPremium1214.js, zentralen.js, schalter.js, ReglerSeite.jsx ; fiche docs/schalter/nav-ordnung-premium-1214.md) ; **versée dans la fusion** (458c05c12d ; tête dfa3a8d662, avec le banc generalprobe corrigé 781ac1517d) ; PORTE quart 2/4 CONFORME sur 781ac1517d (8a9e76e097) ; **en STAGING**, prod après le rejeu court de t1 (ordres DOK 8797cc8c90) | aucune | **en prod** avec dfa3a8d662 (05:17Z), **AN depuis 05:25Z** |
| `zwilling:autopilot_1214` | **à venir** — mission AUTO-1214 (ordre de la propriétaire 14.12 07:04 Berlin : « tout automatique, sauf la paie » ; travail/Z1/AUTO-1214.md et AUTO-SYSTEME-1214.md sur coord/bus-1111) : Netz, propositions, Probleme, autonomie du Zwilling et assistants en automatique hors classe `paie` ; `unumkehrbar` après le délai d'Einspruch ; AUS = l'app d'aujourd'hui | pas encore rendue (06:24Z) | à connaître | à compléter au rendu |

## Pose 3 — après la pose 2 (décision Z1, 13.12 22:16)

**Versée dans `z1/zwilling-fusion-1213` le 14.12 (1b1282759e ; tête e67134a2f5)** : pose 2 = ff39579eb3 (c7ebcb23cf), candidate PROD 76df04f499 (1df4d28e5e), puis L7, E8, A5. **Audit t6 de la pose 3 CONFORME** (rapport b8b8332c4d, Q7al, sur 1b1282759e : L7 760000, A5 775000, bancs d'horloge sans affaiblissement ; 250/250 UTC et Berlin). Fusion = e67134a2f5 (pose 3 + q7c de t6 + candidate dcda72b4dd) : PORTE-4 quart 4/4 CONFORME (4730808bc5) ; t6 delta Nachtrag-Modell conforme (54aa4d03a3, 2f37a53372) ; verdict t1 attendu. Tête de la fusion = 311fd3d800 (A5 : le bouton Stufe 5 dit pourquoi il refuse, PORTE-3). **PROD = 311fd3d800 depuis 02:3xZ** (bus 6254a3c444 : pose 2 + pose 3 + dcda72b4dd ; 760000 et 775000 posées staging + prod avant, 0 avertissement ; cmp prod et staging IDENTIQUES, carte inchangée 1529, err 0). **Clés pose 2 + pose 3 ALLUMÉES : 36/36 AN** (bus a9fe221859, via sg-m8) — G1 12 clés 02:48Z (carte égale 1541, cmp IDENTIQUE, cloches 0) ; G2 19 clés 02:56Z (égale 1560, cmp IDENTIQUE, cloches 14 = rappels Tankbeleg dus remontés en « wichtig » par fix:ks_glocken_badge_1213, prévu par sa fiche, aucune paie) ; G3 5 clés 03:04Z (égale 1565, cmp IDENTIQUE, cloches 0). Aucune clé interdite AN, tagesbericht:design an, err prod 0. 1er essai 02:39Z arrêté par la garde (worktree ≠ sha), sans changement. Note Z1 : lesen:frische_15s est AN en prod depuis le 13.12 03:26Z au moins, non touchée cette nuit, signalée à la propriétaire. **Défaut prod 03:46Z (passe PORTE des bancs de migrations)** : `zwilling_eine_hand_netz` lit app_config 2× par élément depuis 775000 (A5), soit 457 lectures pour n=228 au lieu de ≤ 9 — perf seulement, aucune donnée, aucune paie, err prod 0 (bus fcd2309a8b). Correctif : migration NEUVE `20261214110000_stufe5_cle_une_fois.sql` (+ inverse), la clé lue une fois par instruction ; versée dans la fusion 1c91c885fe ; 775000 non réécrite. Audit t6 Q7ao (ee0ddefb2a) : migration CONFORME, écart de banc : generalprobe rouge (NEU ignore les migrations 20261214), corrigé dans la fusion 781ac1517d (NEU et NEU_B prennent les fichiers du 14.12). **Posée STAGING puis PROD vers 04:20Z**, 0 avertissement (bus d4d6732ce7). **Incident de contrôle** : le cmp paie avant et après a échoué (disque plein) et la pose n'a pas été arrêtée ; photo-paie prod identique avant/après ; disque libéré, cmp rejoué après : staging et prod IDENTIQUES, err prod 0. Leçon Z1 : toute pose est désormais gardée par VERDICT IDENTIQUE avant et après. Portes : PORTE-2, PORTE-3, PORTE-4, t6 CONFORMES ; t1 provisoire 0 rouge réel. Rien n'est posé ni allumé par cette session. Migrations de la pose 3 (en plus des migrations de la pose 2), à poser dans l'ordre des noms, inverse de chacune présente dans `supabase/rollback/` : `20261213760000_l7_frist_rejeu.sql`, `20261213775000_zwilling_stufe5.sql`. Contenu :

- `zwilling:grenzen_l7_1213` (nouvelle clé, allumée par ordre de la propriétaire) — L7 98fad4ec74, branche `z1/l7-grenzen-1213` : lignes 68, 85, 201. versé (56108a897e). 731200 remise à l'octet de de93525e50 ; la correction de L7 devient la **migration neuve `20261213760000_l7_frist_rejeu`** (b0f00a2fcd : CREATE OR REPLACE des deux fonctions, mêmes signatures, SECURITY DEFINER) ;
- `zwilling:eine_seite_rueckbau_1213` (nouvelle clé, avec `zwilling:regler_eine_seite_1213`) — E8 defc51dab7, branche `z1/e8-eine-seite-1213` : lignes 372, 385 ; 5 cartes de réglage passent au Regler (Übersicht › Erweitert), cachées au Cockpit pour chefin et master ; aucun code supprimé ; versé (7dab3869cf) ;
- `zwilling:stufe5_1213` (nouvelle clé) — A5 tête 979b431843 (légende « Verteilung » en plus), branche `z1/a5-stufe5-1213`, versé (40c396f806 ; garde ETAT-CIBLE 107ff5e248) : ligne 351, niveau 5 « Beobachter » ; migration additive `20261213775000_zwilling_stufe5.sql` (+ inverse) à poser avant la clé ; audit t6 conforme (b8b8332c4d) ;
- R214 a39b43b67a : retrait du code de la carte « Verteilung übernehmen » — **déjà versé dans la candidate** par Z1 (2923e27a47), donc avec le prochain déploiement, pas en pose 3 ;
- écrans de l'Assistent : `josan:assistent_premium_1213` (AP-A, AP-B, AP-C assemblés) — **déjà dans la candidate** (0c48ca4dee, f858218fd1 ; tête 76df04f499), avec le prochain déploiement.

### Séquence prête — pose 2 depuis la fusion @ff39579eb3

Préparation seulement : rien n'est posé ni allumé par cette session.

1. Poser les 81 migrations ci-dessus dans l'ordre des noms (inverse de chacune dans `supabase/rollback/` : toutes présentes).
2. Allumer, dans cet ordre, les clés dont le code est sur la fusion :
   - rang 19 b : `zwilling:eine_verteilung_1213`
   - rang 24 e : `zwilling:q1_konzept_1213`
   - rang 25 : `zwilling:q2_konzept_1213`
   - rang 26 : `zwilling:messung_alles_1213`
   - rang 27 : `n3:q2_reste_1213`
   - rang 27 d : `zwilling:ort_im_rang_1213`
   - rang 27 e : `zwilling:material_warum_1213`
   - rang 27 f : `zwilling:vorwoche_uebung_1213`
   - rang 27 g : `josan:eine_skala_1213`
   - rang 27 h : `zwilling:q3_konzept_1213`
   - rang 27 i : `zwilling:material_objekt_1213`
   - rang 27 j : `zwilling:objekt_unterkunft_1213`
   - rang 27 m : `zwilling:impakt_mehr_1213`
   - rang 27 l : `zwilling:fristen_portee_1213`
   - rang 27 n : `zwilling:verteilung_sofort_1213`
   - rang 27 p : `zwilling:warum_erstes_1213`
   - rang 27 q : `zwilling:regler_eine_seite_1213`
   - rang 27 r : `zwilling:material_lehren_1213`
   - rang 27 s : `zwilling:notation_im_rang_1213`
   - rang 27 t : `zwilling:was_waere_ueberall_1213`
   - rang 27 u : `zwilling:band_handeln_1213`
   - rang 27 v : `fix:kein_falscher_null_1213`
   - rang 27 y : `zwilling:plan_wirkung_1213`
   - rang 27 z : `zwilling:bilanz_gemessen_1213`
   - rang 27 zb : `zwilling:verlauf_ehrlich_1213`
   - rang 28 a : `zwilling:leitstand_premium_1213`
   - rang 28 b : `verwaltung:konten_hotfix_1213`
   - rang 28 c : `bestaetigung:woche_nur_gezeigt_1213`
   - rang 28 d : `business:fz_panne_werkstatt_1213`
   - rang 28 e : `business:nachweis_abgelaufen_sperre_1213`
   - rang 28 f : `business:stunden_ohne_lv_position_1213`
   - rang 28 g : `fix:ks_glocken_badge_1213`
   - rang 27 w : `zwilling:lohn_pruefung_1213`
   - rang 27 k : `zwilling:q5_t7_1213`
3. Clés déjà en pose 1 dont la fusion apporte du code neuf (aucune bascule de plus, l'état allumé change) : `fix:stundenkette_wahrheit_1213` (HF1 : lignes 11-13, 29, 31, 44, 161 ; HF2 « Meine Ziele » 14fc8ab14f), `zwilling:modul_verhalten_1213` (F5b, dont 338), `zwilling:q6_konzept_1213` (HF3, 640100-640800, 730300, 730400), `zwilling:fristen_wirken_1213` (HF1 ligne 12) — vérifier l'état à chaque tête de fusion.
4. En attente de leur branche (0) : .
5. Migrations des branches de lot (numéros fixés par Z1) — chacune marquée « sur la fusion » si elle est déjà dans les 81 ci-dessus, sinon « attendue » :
   - `20261213640700` : HF3 le REND au texte fusionné (aucun changement par rapport à la fusion) ; — **sur la fusion**
   - `20261213640800` : HF3, ligne 159 (simulation d'un événement N3) ; — **sur la fusion**
   - `20261213691000` : HF4, `zwilling:verteilung_sofort_1213` (ligne 185) ; — **sur la fusion**
   - `20261213627100` : t7, `zwilling:q5_t7_1213` — numéro antérieur, déjà fixé avant la règle ; à poser avec sa branche ; — **sur la fusion**
   - `20261213750000` : t6 (ex-720500, f2bf7e6d3c ; Q7w-2 64f51ed8eb) — vide le search_path des 11 dernières SECURITY DEFINER du 13.12 (alter seul, inverse sans effacement) ; — **sur la fusion**
   - `20261213730000` : N4, `zwilling:material_objekt_1213` (ligne 189) ; corrigée SUR PLACE par HF1 (non posée, branche z1/n4-730000-hauptprofil-1213 @28b545d0c4, à auditer) : ajout côté écriture qui met la garde profil principal au vert — t6 confirme qu'aucune règle n'était effacée ; 740300 annulée ; — **sur la fusion**
   - `20261213730200` : t2, ligne 80 « par qui, quand » (ex-628000, renommée eb62a91b12) ; — **sur la fusion**
   - `20261213730300` : HF3, correction de 166 (annehmen sur le corps de t7 627100) — 2f3f253fb2 ; — **sur la fusion**
   - `20261213730400` : HF3, reste de 166 (q6_weitere_uebernehmen) — 0c7c8d58bc ; union des sortes avec 700000 posée par HF3 18656cdaeb (« plan » de F2b gardé) ; — **sur la fusion**
   - `20261213730500` : HF1, ligne 11 (700000 est pris par F2b) ; renommée (3b75a51151) ; search_path '' posé par Z1 en 5913c07b92 (branche z1/hf1-searchpath-1213), conforme t6 Q7q ea3ef19577 — c'est CETTE version qui part en pose 2 ; — **sur la fusion**
   - `20261213730600` : t3, O3 part Netz (zwilling_q3_netz_wirkung, lecture seule) — 05685aedf0 ; — **sur la fusion**
   - `20261213730800` : F5b, ligne 104 (team_unterweisung_offen_buero) — a0e4da709f, search_path vide ; — **sur la fusion**
   - `20261213730700` : N4, rend la ligne n3_ereignis_start à zwilling_ereignis_melden, effacée par 730000 (audit t6 a7cb710e0a) — N4 40bf46ebee (corps de N3 661000 + clause material, search_path vide) — à poser APRÈS 730000 ; — **sur la fusion**
   - `20261213731000` : t7, lignes 144 et 188 (Mein Zwilling lit la file par profil) — ec20346698, conforme t6 Q7q ; branche finale 0f9a68cd2d ; — **sur la fusion**
   - `20261213696150`, `20261213696200`, `20261213696300`, `20261213696400` : N1 (3bda2aceb7, 83cd22e82f, a22fb1976d, e6f001c561 — zwilling_alle_sinne_an() gardée pour l'instruction, même réponse) — numéros antérieurs ; à poser avec sa branche ; 696400 conforme t6 Q7v beedc11138 ; — **sur la fusion / sur la fusion / sur la fusion / sur la fusion**
   - `20261213700000` : F2b (Leitstand), entre par la branche de HF3 (merge de F2b) ; merge F2b b9a169bca1 ; union des sortes et classe zwilling_prognose_woche = betrieb, corrigées sur place (non posée, décision Z1) — HF3 18656cdaeb ; — **sur la fusion**
   - `20261213731200` : t2, ligne 68 (q2_frist_rejeu, lecture seule) — cb5d0b97f0, conforme t6 ef670e15c7 ; — **sur la fusion**
   - `20261213731400` : N3, lignes 19 et 94 (n3_krank_ausfall : Krankmeldung ⇒ Ausfall sans motif ⇒ remplacement, sans clé santé) — 0daa9b9efd, ordre de la propriétaire ; blocage LEVÉ (Z1 17:10) : t6 6d82e89212 juge 731400 @457ef23f5c CONFORME (falsification de Q7x 0b52512e79 fermée ; sonde : 0 fait pour toutes les variantes, chemin légitime à 3 faits) ; version 2fc9f730ec + 457ef23f5c versée dans la fusion d3a3e0af2f (8acf25a33b, 5ac52a58b2) — c'est elle qui part en pose 2 ; — **sur la fusion**
   - `20261213736100` : HF1, ligne 13 (zwilling_profilziel_soll, search_path vide) — 594453de7d ; numéro confirmé par Z1 (15:17) ; classe tabellen_klassen « system » ajoutée par HF1 789e434a13 (fichier non posé, correction en place) ; — **sur la fusion**
   - `20261213740200` : HF2, ligne 21 (zwilling_q1_soll_garde : garde « pas de Soll sans mesure fraîche » dans zwilling_soll_setzen) — 97b47be4f7 ; numéro confirmé par Z1 (16:15) ; droit de zwilling_q1_konzept_an réservé à service_role par Z1 (89ef32f351 + efadf5b75b, branche z1/fusion-fixes-1213 ; q7c vert) ; — **sur la fusion**
   - `20261213740400` : F5b, band / eineHand (`zwilling:band_handeln_1213`, ligne 7) — renumérotée 740400 par Z1 (740300 reste rendue) ; F5b bd0eef5544 (branche `z1/f5b-module-1213`) : fichier, inverse et renvois en 740400 — la collision 740200 relevée par t6 Q7z ne vaut plus que si FUSION verse l'ancien nom ; — **sur la fusion**
   - `20261213740100` : HF2, ligne 9 (zwilling_q1_glocke_anker : insert dans zwilling_anker, on conflict do nothing) — 31c49e923c. — **sur la fusion**

Correctif Z1 9d6d037099 (z1/fusion-fixes-1213) : 670100, garde S-KOMM-10 rendue (rouge de sécurité trouvé par t1). t6 Q7y (c916af158a) : t7 @0f9a68cd2d conforme.
**INCIDENT PROD (Z1, 13.12 16:58 UTC)** : l'app de la propriétaire a planté sur téléphone (limite d'erreur « Dieser Bereich konnte nicht geladen werden ») juste après l'allumage du groupe 3 de la pose 1. Z1 a remis sur « aus » les 20 clés allumées l'après-midi (G1, G2, G3) ; l'app remarche, paie identique ; les 11 clés du matin restent « an ». PORTE-3 cherche la clé en cause en local. Z1 (17:08) confirme : la pose 2 attend la cause. Clés en cause possibles : G1 josan:voll_handeln_1213, fix:stundenkette_wahrheit_1213, zwilling:raccord_7_1213, zwilling:modul_verhalten_1213, zwilling:alle_sinne_1213 ; G2 zwilling:kette_premium_1213, zwilling:leitstand_voll_1213, zwilling:fristen_wirken_1213, zwilling:katalog_ueberall_1213, zwilling:raccord_36_1213 ; G3 zwilling:regler_premium_1213, josan:wissen_kette_1213, ma:zwilling_einfach_1213, zwilling:concept_reste_1213, zwilling:q6_konzept_1213. **Suspect reproduit par C (17:15, candidate 71bdb31a92)** : `ma:zwilling_einfach_1213` — `src/modules/maHeute/components/DeinStand.jsx:121-122` lit `sm.fahrzeug.du` hors du try ; `schichtModell` (`src/lib/planNachricht.js:222`) rend un objet sans `fahrzeug` pour une Schicht qui n'a pas lieu, et `nextShifts` garde « Ausfallschicht bezahlt » (wirk.zaehlt) ⇒ TypeError dans MaHeute (accueil du Mitarbeiter). Même code sur la fusion 71c11dfa94 (introduit par 51c2b19d9a). Transmis à PORTE-3. **Correctifs sur la candidate (Z1 17:25)** : 30cba4f30a (useSinnMelden/sinnAbgleichen passent par sinnBauen : un sens ne casse jamais l'écran) + 7753802f0f (DeinStand ne lit plus sm.fahrzeug quand la Schicht n'a pas lieu). t6 Q7ac (140551180b) : les deux CONFORMES, aucun constat perdu sur source valide, paie non touchée, 691/691 UTC et Berlin. Staging en cours ; prod après le verdict local de PORTE-3 ; à verser aussi dans la fusion.
**Ordre de la propriétaire (13.12, ~19:50)** : « 394, 187 et 214 doivent être finis maintenant ». Réponse de Z1 (20:06) : 394 → t6 conforme avec 1 prescription, puis FUSION verse ; 187 → Z1 lance la vérification profil par profil sur la prod actuelle (procédure de C : 15 profils du bureau, Lage « Mein Regelkreis », Leitstand et Regler pour chefin/master, critères a-f) ; 214 → Z1 GARDE le délai d'une semaine (rappel du 20.12 ; la règle M4.8 sert à attraper les erreurs tardives) et en informe lui-même la propriétaire. **Puis (Z1 20:12), décision de la propriétaire : une simulation complète remplace la semaine** — R214 : inventaire, simulation avec les 1007 clés de prod avant/après, retrait derrière alt_rueckbau_1213 ; rappel du 20.12 gardé a posteriori. 187 relevée par R187 en local sur le code et les clés de prod. R214 en cours sur `z1/r214-rueckbau-1213` (73e24ccd27 : retrait de la carte « Verteilung übernehmen » derrière zwilling:alt_rueckbau_1213 ; tête 6996444380) — la simulation avec les 1007 clés est attendue. PROD = 8935d1fc92 depuis 20:04Z (mise en page du Regler) ; hotfix PORTE-3 en test.
**Pose 2 : migrations 81/81 posées** (20261213200400 → 20261213750000, `z1/pose2-1214` = ff39579eb3) en STAGING (01:3xZ) puis en PROD (02:0xZ), 0 avertissement ; cmp paie IDENTIQUE avant/après, photo-paie prod inchangée, err prod 0 (bus 3f81fab210). 20261116100000 volontairement hors pose. Front prod inchangé = dcda72b4dd. Suite (Z1) : front = tête fusion e67134a2f5 après verdict t1, puis 760000/775000, front staging → prod, clés pose 2 par groupes, clés pose 3.
**Pose 2, passe finale de t6 (rapport e57fd73ed3)** : fusion @de93525e50 CONFORME — 266/266 en UTC et en Berlin, aucun trou ouvert.
**Portes pose 2 sur ff39579eb3 (14.12)** : quart 2/4 CONFORME (z1/porte-1213 eb8d0b348f, delta de93525e50→ff39579eb3) ; quart 4/4 CONFORME (z1/porte4-1213 d3f10ed639, ae22ad2560 complet UTC+Berlin, delta jusqu'à de93525e50, bancs ff39579eb3). Quarts 1/4 et 3/4 : pas de rapport sur ff39579eb3 vu à 00:47Z.
Contrôle des audits (C, c87de903f6, AUDITS-CORRECTIONS-1213.md) : aucune correction d'app ni de migration hors prod et hors fusion. Z1 (21:18) : le revert bfc6c57390 est voulu (isole le hotfix PORTE-3 en prod ; dans la fusion, la version N2 de quellen-zwilling.js remplace 5192c8e0f8) ; FUSION reprend les 3 fichiers q7 de t6 (dont q7c-branches) tels quels à bcdadc219c avant la pose 2. Nouvelles fenêtres : E8 (étape 8 et page unique : 372, 385), A5 (niveau 5 : 351), L7 (limites écrites).
Audit t6 final (rapport 8c56e2ea35) : FUSION @2888d602fc CONFORME — generalprobe n5 et tous les bancs q7 44/44 UTC et Berlin, aucun trou ouvert.
**Passe ÉCRANS pose 2 (N2, 63ad7b57d5, branche z1/n2-ecrans-1213)** : sur la fusion d3a3e0af2f avec les 64 clés pose 1+2, chefin et master (390 à 2560) → 1er clic « Lage » = « Dieser Bereich konnte nicht geladen werden » (TypeError reading 'regeln' dans profilZieleVoll) quand `zwilling:q1_konzept_1213` et `zwilling:messung_alles_1213` sont allumées ensemble (extraZiele absents de d.ziele). Correctif d'une ligne (leitstand/ziele.js:332), clé éteinte à l'octet ; banc n2-pose2-ecrans-1213/q1-mal-messung rouge sans, vert avec (UTC et Berlin). **La pose 2 ne doit pas partir sans ce commit.** (versé dans la fusion depuis.) Passe ÉCRANS (b), versée dans la fusion : 6b6a82e989 (l'app Mitarbeiter ne frappe plus aux portes du bureau, 403) + 8388635a6d (Projekte n'appelle plus bautagebuch_liste refusée ; banc de combinaison des 64 clés). N2 signale aussi 6 rouges déjà présents sur la base (q1-fristen, q1-kapitel-1, q1-kapitel-3, q4-kapitel-9-11), non touchés.
**POSE 1 ENTIÈREMENT ALLUMÉE EN PROD (Z1, 18:26)** sur 7753802f0f : G1 17:44Z, G2 18:04Z, G3 18:13Z, G4 18:21Z — les 31 clés sont « an ». Paie IDENTIQUE à chaque groupe, photo paie d5364759… inchangée, carte = cible (EGAL 1527), cloches 0, err24 0 erreur. Pose 2 : FUSION fusionne z1/pose-candidate-1213 dans sa tête (16 commits de la prod lui manquaient).
**Prod (Z1, 18:21)** : PROD = 7753802f0f depuis 17:33:49Z (bundle index-CV2zx8QN.js) — les correctifs de l'incident 30cba4f30a + 7753802f0f ; cmp paie IDENTIQUE avant et après, carte inchangée, +5 : 0 erreur ; staging = 7753802f0f. G2 allumé à 18:04Z (paie IDENTIQUE, cloches 0) ; G3 en cours. FUSION d3a3e0af2f a reçu toute la file de départ (correctifs de l'incident, N3 731400, Q10 Übungswelt, F5b 740400, N2 ligne 82) ; t6 et t1 font la passe finale. Restent hors de la fusion : N2 202 ⑤ (36bcd1d71e + 1bc91be58a) et ligne 150 (abb7fdf47e), PORTE-3 5192c8e0f8 (403 du MA corrigés côté client, branche z1/porte3-1213, à verser en pose 2).
t6 generalprobe n5 (rapport fecc963990, rouge PORTE-4) : un seul vrai trou, zwilling_q1_konzept_an, déjà corrigé (89ef32f351) ; F2b : le banc retarde (garde netz_frist_mindest_gf, exécutée par q7c) ; clés interdites : une lecture identique au 01.12 (620200) et un commentaire (731400) ; inverses : 650300 corrigé par t6 ; 696000 infidèle (netz_verteilung_an) et 696300 sans S-KOMM-10, à corriger par FUSION (696300 : corrigé en place, f11787f06f).
**Prod (Z1, 18:14)** : G1 rallumé à 17:44Z, la propriétaire confirme sur téléphone que tout marche ; G2 à G4 en cours d'allumage depuis 18:00Z. Nouveaux tenants : INV — rollen-inventar et g6, puis le resserrage de n3_ereignis_starts_lesen ; N2 — agenten-datumfeld.
Shas N2 notés (Z1 17:25) : Q11 perf sans clé 1d4802fbc5 + aabf57b0f8 + 16b4e19b79 + 788063c3bb + cda4ffc038 (les cinq déjà sur la fusion) ; ligne 202 ⑤ 36bcd1d71e + correctif 1bc91be58a (zwilling:plan_wirkung_1213, banc l202 15/15) ; ligne 82 e5c6a15c60 + b9f32ea8e8 + f0a32921fe — 202 ⑤ et 82 sur la branche `z1/n2-ecrans-1213`, à verser par FUSION.
Audit t6 Q7ab (658f53de9b) : HF3 731200/730400, F5b 740400 (collision levée) et Q10 700bc5827b conformes ; arbre fusionné avec toutes les versions corrigées 24/24 UTC et Berlin. Seul ouvert : l'inverse de N1 696300 (rend 670100 sans S-KOMM-10), confié à FUSION.
Audit t6 Q7z (3b8db7356d) : 670100@140e8825ee conforme ; Q7t étendu à la première re-pose du jour (Q7t-2) ; pose 2 couverte, arbre fusionné vert ; Q10 Übungswelt et F5b (fond) conformes. À corriger à la fusion : (1) collision des deux `20261213740200` (F5b band_eine_hand / HF2 q1_soll_garde) — F5b a renuméroté en 740400 (bd0eef5544) ; (2) l'inverse de N1 696300 rend l'ancien corps de 670100, sans S-KOMM-10 — confié à FUSION (correction en place, non posée ; N1 archivé, Z1 17:25) ; (3) bloquants ouverts : N3 731400 (mitarbeiterId ; levé depuis par t6 6d82e89212) et HF2 zwilling_q1_konzept_an — FERMÉ : 740200@89ef32f351 (service_role seul) CONFORME, t6 Q7aa e27f3015a6 (Z1 17:25).
État prod (Z1, 16:13) : les 28 migrations de la pose 1 sont posées, paie identique ; front en déploiement ; puis 20 clés une par une (11 déjà allumées). md5 (Q10 bade41e589 + c7a85cb55b) à verser ensemble dans FUSION.
Audit t6 Q7u (dd7c5ab1dc) : 740100 conforme ; arbre fusionné 25/25. HF3 2f3d83f01e corrige les 6 rouges de bancs du merge F2b (CSS F2b posé seulement clé allumée) ; b148930b13 : un seul simulateur (Vergleich F2b par simulierenQ6). À auditer : 730000 corrigée sur place (HF1), 731400 (N3).
Audit t6 Q7s (541d5efd4b) : arbre fusionné q7c + t38r16 24/24, AUCUN rouge de sécurité ; 700000 et 730400 (HF3 18656cdaeb), 730600 (t3 c55fbaa6d9), 736100, 730500 corrigée : conformes. Hors sécurité : 6 rouges de bancs chez HF3 après le merge de F2b (signalés à HF3 et Z1). 730900 rendue par N3 (rien de commité). t6 Q7t (230004bdc6) : chaque fonction re-posée part du dernier corps ; trois re-poses parties d'un corps ancien, toutes réparées (640700→730300, 730000→730700, 696000→696150) ; le cas fakten_melden × 121300 n'est pas reproduit par t6.
Audit t6 Q7q (ea3ef19577) : arbre fusionné q7c 18/20 ; rouges : tabellen_klassen de 736100 (HF1) et de 700000 (F2b via HF3).
Audit t6 Q7n (a6ac8ec39b) : conformes 640700 (rendue), 696150, 696200, 696300, 730200, 730300, 730700, 730800 ; arbre fusionné q7c 17/19 (Q7o edc3212fc2) : rouges 730500 (search_path, corrigée depuis par Z1 5913c07b92, à réauditer) et la sorte « plan » (730400 × 700000) ; à auditer : 730400 corrigée (union des sortes), 700000 (F2b via HF3), 730500 corrigée, 730900, 731000, 740100 ; 730600 conforme (t6, + 2328ebb9c3).

MESURE 44-bis (0a0ff5e776, « Beauftragt » = heures planifiées) entre en pose 2 sous `zwilling:messung_alles_1213` (acceptée par Z1 15:47, demande directe de la propriétaire). Toutes les clés neuves vont en pose 2, allumées — y compris `zwilling:notation_im_rang_1213` (ligne 163, t3 9a6851a102) : la propriétaire accorde toutes les autorisations (Z1, 15:28). Les clés interdites restent hors allumage, sauf ordre explicite de la propriétaire nommant la clé. La ligne 338 (Arbeitsunfall → GF) s'allume par `zwilling:modul_verhalten_1213`, déjà en pose 1 : son code (F5b 9752217967) arrive avec la fusion. `zwilling:material_klassement_1213` est retirée (t3 f80b14ce87 : le tri passe sous `zwilling:q3_konzept_1213`).

Q7c est rouge sur l'arbre fusionné tant que 730700, 730500 (corrigée) et 696150 ne sont pas versées : c'est voulu (Z1, 14:48).
