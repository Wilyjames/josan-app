# M40 · livré ↔ en prod (tenu par M40, D63)
Prod = **afd5b1e51c + lot 29 (20261205100700)**, front afd5b1e51c (M3, 05.12 07:10Z : adac-speichern ; avant : 92fc1205c6 primaire 06:27Z). Pose et allumage : M3 seulement, selon la règle des deux comptes. **Décision 141 : M3 pose tous les lots et allume leurs clés ; M40 fait le travail et écrit les lignes en §5, avec la preuve de la décision 137. Le gel 131 est levé (décision 135) : les lots du compte M3 se posent aussi, et la prod peut bouger.**
Clés laissées AUS exprès (décisions 129 et 130, propriétaire) : 6 restent AUS (testmodus_1201, arbzg_streng, woche_archivieren, treffpunkt_nur_uk_kraft, josan.arbzg_tor, ui:responsive_gesamt) ; 7 s'allument (vorwarnen, qe_saisie_1202, notifications:kv, verlauf:kv, tagesbericht:datenschutz, todo:frist_erinnerung, geld_sicht.material), allumage par M3 en cours.

| Lot | Branche @tête | Statut | Prochaine étape |
|---|---|---|---|
| Train 18 et lots antérieurs | — | **EN PROD** (36f731e830) | — |
| int5 (G2, T0, T2, T4/T5, T9–T13, T1, 201900/201910, porte V5) | m10/a-integration-5-1204 @86bb83e13b | **EN PROD** (08fbe1140e), 21 clés allumées | — |
| Garde netz_steuerung_zurueck (lot 29) | m10/netz-zurueck-garde-1205 @4291a90c71 (clé netz:zurueck_garde_1205, base afd5b1e51c) | **EN PROD** (M3, verrou libéré à 08:11:58Z ; migration 20261205100700) ; clé à allumer : netz:zurueck_garde_1205 ; relecture RC a posteriori | relecture, §5, pose M3 |
| Fermeture de netz_steuerung_anwenden (lot 32) | m10/netz-anwenden-zu-1205 @78d84ac5f7 (base afd5b1e51c ; clé zwilling:schritt_steuerung_1204, après T8) @0c3bbd76e0 (+ lot 29) | relu **GO** (R17) ; **GO de M3 08:48Z** | **EN PROD** 09:05Z (staging 09:03Z), cmp IDENTIQUE ×2 ; clé AUS jusqu'à T8 (int6) |
| train19 (M3/M13/M14 : material C2, todo, lauf4) | m3/train19-1205 @9e6fed5808 (base afd5b1e51c) | **EN PROD** (M3 : migration 20261205100000 staging 09:47Z / prod 09:51Z ; front staging 09:50Z / prod 09:54Z ; cmp IDENTIQUE ×2 ; verrou libéré 09:59Z) | — |
| train20 = M12 lot 2 + hotfix « Digitaler Zwilling » | m3/train20-1205 @c64e02ad4e (c589e582a2 + a5a3d9e4f7) | **EN PROD** (M3 : migrations prod 10:52Z, front prod 11:14Z ; clés fuhrpark:glocke_lot2_1205 et ui:ressort_zwilling_1205 = an à 11:20Z ; cmp IDENTIQUE) | — |
| int6 | m10/a-integration-6-1204 @155f393566 (base 92fc1205c6, 15 clés listées) | T15 ⑥ tranché (décision 132) → P8 ; merge du lot 29 ; puis relecture R17 | relecture R17, §5, pose |
| C (Offenbach LN-Versand) | m10/c-integration-1204 @e723c40373 (relu GO) | fusion de 92fc1205c6 en cours (P8) | relecture R17, §5, pose |
| B | m10/b-integration-1204 @4a2d53c4ff (relu **code GO, visuel GO avec remarques**, RC 08:11Z) | fusion de afd5b1e51c (P8) | fusion de 92fc1205c6, relecture, §5, pose |
| D1 (abruf) | m10/c-d1-abruf-1204 @01b5dd1585 (relu GO) | intermédiaire ; refusion de la C finale (D66) | relecture RC ou P8, §5, pose |
| int7 / int7-bis | m10/a-integration-7-1204 @3f8f297f2f @fadccde487 | ② ③ faits (NZ) sur int6 155f393566 ; 286/287, 1 rouge hérité qui dépend de l'horloge (question à M10) | dernier merge de l'int6 finale | relecture R17, §5, pose après int6 |
| Lot 29-bis (décision 134) | m10/netz-zurueck-garde-bis-1205 @6edf9df64a (migration 20261205101100) | **EN PROD** (M3 : staging 11:32Z, prod 11:33Z ; corps e005ec49… ; cmp IDENTIQUE ×2) | — |
| Hook de démarrage factice (décision 133) | m10/hook-build-factice-1205 | RC après le delta B | relecture R17, §5 (fichier sur main) |
| Train21 (M13 train 1 + M14 + inventaire des rôles) | m3/train21-1205 @2a6dfe85c4 | **EN PROD** (M3 : staging 12:14Z, prod 12:18Z ; cmp IDENTIQUE ×2 ; err24 0) | — |
| Train22 (M13 train 2 assistent-format + M11 audit Projekte) | m3/train22-1205 @e3873c04c0 | **EN PROD** (M3 : staging 13:26Z, prod 13:30Z ; cmp IDENTIQUE ×2 ; err24 0) | — |
| Lot Admin « Digitaler Zwilling » (NZ) | m10/zwilling-admin-voll-1205 @9544f12474 (migration 20261205102200) | **EN PROD** (M3 : staging 14:02Z, prod 14:05Z ; clé zwilling:admin_voll_1205 an 14:08Z ; cmp IDENTIQUE) | fichiers au front par un train suivant |
| Train23 (M12 lot 3 Fuhrpark D9 D10 F4 F5) | m3/train23-1205 @8de73ed3ef (migrations 100930, 100940) | **EN PROD** (M3 : migrations 14:19Z, front 14:25Z ; clé fuhrpark:glocke_lot3_1205 an 14:29Z ; cmp IDENTIQUE) | — |
| 05.12 16:41Z | train24 | m3/train24-1205 @4673c252db | Mein digitaler Zwilling (112300) + M9 Netz (audit, hotfix So entscheidet) + fichiers Admin | clés zwilling:mein_zwilling_1205, netz:audit_bild_1205 AN 16:46Z | cmp IDENTIQUE, err24 0 |
| 05.12 20:07Z | train25 | 9a974c34a3 | e2 + berichte-leer + B + M12 lot 4 ; 5 clés AN ; carte 1382 6527acb99b17 ; cmp IDENTIQUE |
| 05.12 21:02Z | train26a (int6) | f7dcc0fc8d | 17 migrations ; 12 clés AN dont schritt_steuerung ; fuehrerschein_d2 attend l'edge ; carte 1394 fcea26bebd15 ; cmp IDENTIQUE |
| 06.12 00:01Z | train25b | 9d27783c78 | lot5 emoji + K2 Mein Zwilling MA + hotfix premium ; 3 clés AN ; carte 1398 ef6552a083f9 ; cmp IDENTIQUE |
| 06.12 00:28Z | train27 (int7) | 9deda9507b | 7 migrations ; 3 clés AN (signal_regler, material_lage, signal_einmal_kanaele) ; signale_server_plan AUS ; carte 1401 a238c0a65b8e ; cmp IDENTIQUE |
| 06.12 02:11Z | C | c760c9b893 | 3 migrations + edge ln-mail v3 ; 14 clés AN ; mail_nummer_pflicht AUS (lettres F/K/L/M 1/4) ; carte 1415 cc3820cc0fee ; cmp IDENTIQUE |
| 06.12 03:10Z | D1 | a436ae41f5 | front seul (module pur sans appelant) ; clé AUS ; carte 1415 inchangée ; cmp IDENTIQUE |
| S80 objet stable (+ train28 bancs) | 4673161e5a | 2026-12-06 05:18Z mig / 05:33Z front | migration 20261206100000, aucune clé | cmp IDENTIQUE |
| Lettres LN F/K/L/M + clé ln:mail_nummer_pflicht_1204 | données + clé | 2026-12-06 05:35Z / 05:37Z | state:projekte v9 ; clé AN | cmp IDENTIQUE |
| D1 branchement (M10) | f593f8841a | 2026-12-06 06:42Z | front seul, clé AUS (allumage après porte visuelle) | cmp IDENTIQUE |
| Mission 21 B2 Rechnungen + Lexoffice (M10) | 41eaefe9d9 | 2026-12-06 08:03Z mig / 08:15Z front / 08:16Z clés | 100500 + 100700 ; 5 clés AN | cmp IDENTIQUE |
| Mission 21 Plan/PWA (M10) | 79df3b6abc | 2026-12-06 09:14Z front / 09:15Z clés | front seul ; 4 clés AN | cmp IDENTIQUE |
| 06.12 09:41Z | S80-text P8 (429afa4127) + edge netz-vorschlaege v13 + netz:signale_server_plan_1204 AN | cmp IDENTIQUE |
| 06.12 10:05Z | Libellés Netz P8 (d5f6d44218) | cmp IDENTIQUE |
| 06.12 10:16Z | Registres W2 (baa00c0dff, 3 rouges hérités verts) | cmp IDENTIQUE |
| 06.12 15:24Z | front ad752bd529 (m3/ab-pose-1206) : libellés alt P8 e688fe7096 + D1 rendu W2 1665c5330f | cmp IDENTIQUE staging/prod |
| 06.12 15:28Z | clé projekte:ln_abruf_vorschlag_1204 AN (staging + prod) | cmp IDENTIQUE |
| 06.12 17:13Z | front 6a0bf4beb7 (m3/menu-pose-1206) : hotfix menu, Zwilling + Tagesbericht en haut | cmp IDENTIQUE |
| 06.12 ~17:18Z | clé ui:zwilling_menue_oben_1206 AN | cmp IDENTIQUE |
| 06.12 18:33Z | migration 20261206110300 (kunde niveau 3, factures/Storno/paie ≤1) | cmp IDENTIQUE staging/prod |
| 06.12 18:42Z | front 7398063176 (m3/kunde-pose-1206) | cmp IDENTIQUE |
| 06.12 18:45Z | clé netz:kunde_stufe3_1204 AN (15 gestes kunde au niveau 3, 64 à 1) | cmp IDENTIQUE |
| 06.12 19:10Z | front c37f7715ca (m3/offenbach-pose-1206) : rouges Offenbach, bouton « Korrigieren » LN (D6a) | cmp IDENTIQUE staging/prod |
| 06.12 21:30Z | Verteilung T16 appliquée par la propriétaire (v1, 31 éléments ; Lohn et quatre yeux non écrits) | cmp IDENTIQUE |
| 06.12 22:00Z | front 8de12a0ec2 (m3/m20-pose-1206) : bancs seuls mission 20 + VIDE_PAR_DESSEIN AbrufVorschlaege | cmp IDENTIQUE staging/prod |
| 07.12 05:25Z | front f97ffc1f7e (m3/abruf-pose-1207) : AbrufVorschlaege « nicht gelesen », miroir gardé, « Erneut laden » (S32) | sans migration ni clé ; cmp IDENTIQUE staging/prod |
| 07.12 06:25Z | front ea13d86761 (m3/b-pose-1207) : TEAM & ROLLEN ne reste plus sur « Lädt … » après un changement de profil (KontoView, kontenAnfordern) | sans migration ni clé ; cmp IDENTIQUE staging/prod |
| 07.12 07:54Z | migration 20261206120500 + front bdf5f78bde (m3/profil-pose-1207) : LOT 1 PROFIL (étapes à un profil Cockpit) ; clé netz:profil_empfang_1206 AN 07:59Z | cmp IDENTIQUE staging/prod, carte inchangée, smoke 0/0, err24 0 |
| 07.12 09:40Z | front 08ca96387d (m3/hotfix-postfach-wahl-1207) : HOTFIX Baustellen-Postfach, le sélecteur « Baustelle » garde sa valeur dans sa case au téléphone | sans migration ni clé ; cmp IDENTIQUE staging/prod, carte inchangée |
| 07.12 09:48Z | migration 20261207070500 + front 4de960805e (m3/profil2-pose-1207) : LOT 2 PROFIL (parties parallèles ; garde Lohn par identité d'étape ; repli profil vide → porteur Leitung) ; clé netz:profil_teile_1206 AN 09:48Z | cmp IDENTIQUE staging/prod, carte inchangée, smoke 0/0, err24 0 |
