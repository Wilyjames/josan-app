# Inventaire des corrections d'AUDIT — 13.12.2026

Références (après `git fetch`) : **PROD** = `origin/z1/pose-candidate-1213` @ `2e7314f193` ; **FUSION** = `origin/z1/zwilling-fusion-1213` @ `91e1d21d51`.
Règle : « prod » = ancêtre de PROD ou sujet identique dans `git log -n 8000 PROD` ; « fusion » = même test sur FUSION, ou ancêtre d'une tête squashée.
Têtes squashées retenues (en plus des 8 données) : `19ef6a5718` (N3), `492b3f2494` et `d75ab67041` (rouge-t6), `8c61ee1567` (N4), plus les squashs sans « @ » : `0d7e5186cc` (HF3), `2b17e0f68e` (N4), `332dbdfa57` (J3).
« fusion (contenu) » : le sha n'y est pas, mais le contenu y est (vérifié par `git diff` des fichiers ou par la présence de la migration, blob identique).

---

## 1. t6 — audits sécurité Q7 (`q7-securite-1213.md`, matrice 1422 l., branche `z1/rouge-t6-1213` @ `ffc058ae68`)

69 commits de rouge-t6 ne sont pas ancêtres de FUSION : 16 par sujet, 29 par squash (`492b3f2494`, `d75ab67041`, `4d845bebdd`), et 24 « ailleurs » par sha.
Ces 24 sont des rapports et des bancs. Leur contenu est dans FUSION, sauf les deux points marqués **À PART**.
Les 12 migrations Q7 sont sur FUSION, avec un blob **identique** à celui de rouge-t6. Aucune n'est en PROD : PROD = pose 1, et elles sont prévues pour la pose 2.

| Correction (constat) | Migration | sha | Statut |
|---|---|---|---|
| T1 · porte e42_40 étendue aux tables nées après la bascule (`konto_gueltig_sperre_nachziehen`, `q7_sperre_nachzug` classe system) | 20261213210000 | 603373828e, 8844c60447, e66eb56b9c (renommage) | fusion (squash 492b3f2494 → 095a96c556) |
| T2 · Krankmeldung par tout compte du bureau | — | e66eb56b9c | abandonnée : déjà fermée par fix1 `20261213110500`, la redéfinition Q7 est retirée (elle aurait effacé fix1) |
| T3 · cloche de rôle : chaque destinataire ne lit que sa copie | 20261213210100 | 8d658df590, 958f958244 | fusion (squash 492b3f2494) |
| Q7b · `client_fehler_zaehlen/meldungen` en search_path vide | 650000 | a74d664206 | fusion (squash d75ab67041 → 188191a1c9) |
| Q7b-2 · écritures de mesure au serveur ou à la Leitung, écrivain chefin dans alle-sinne et leitstand-voll | 650100 | c0b7f6d69d, 92babee407 | fusion (squash d75ab67041) |
| Q7c · `messung_haerten` (MESURE) | 650200 | 1d38ceb2cb, edfa21bd67 | fusion (squash d75ab67041) |
| Q7c · search_path HF2/HF5 (690000 renommée 720000) | 720000 | 81d1115d5f | fusion (squash d75ab67041) |
| Q7b-3 · semaine close de la Kette : job pg_cron et cloche | 650300 | 1d828102fd | fusion (squash d75ab67041) |
| Q7d-2 · heures de fait réécrites seulement avec trace | 720100 | 4d845bebdd | fusion (squash 4d845bebdd → e70c12a118) |
| Q7d-2 · date du Verbandbuch sous `lesen.verbandbuch` (fraîcheur « schaden ») | 720200 | 4d845bebdd | fusion (squash) |
| Q7e · garde du déclencheur F5b en search_path vide | 720300 | d8955bca36 | fusion |
| Q7i · `notifications_waechter_schutz` en search_path vide | 720400 | a947fe4d4f | fusion |
| Q7w-2 · search_path vide pour les 11 dernières SECURITY DEFINER (720500 renommée 750000) | 750000 | 64f51ed8eb, a38a4ae8d9, f2bf7e6d3c | fusion |
| Q7ag · banc w4-reihenfolge : 750000 dans NACH_32 | — | 85fac1bdb3 | fusion |
| Q7t / Q7t-2 · banc « re-pose depuis le dernier corps » | — | 230004bdc6, 3b8db7356d | fusion (le fichier q7t est identique) |
| Q7q · banc q7c : « chaque table neuve dit sa classe » | — | ea3ef19577 | **ailleurs : z1/rouge-t6-1213** (absent du q7c de FUSION) |
| Q7o · banc q7c : la contrainte `zwilling_szenario_art_check` garde chaque sorte | — | 69502c7702 | **ailleurs : z1/rouge-t6-1213** (absent de FUSION) |
| Banc q7c : ZWEIGE couvre 74xxxx, clé `zwilling:q3_konzept_1213` | — | 739e44c790 (+ Q7o) | **ailleurs : z1/rouge-t6-1213** (FUSION : regex `7[013]`) |
| Rapport Q7ah, Q7ai, Q7aj (V394, revue behinderungKandidaten) | — | 03b373b785, bcdadc219c, ffc058ae68 | ailleurs : z1/rouge-t6-1213. Doc seulement : le q7 de FUSION s'arrête à Q7ag |
| Generalprobe n5 (Q7ad) / rapport final (Q7af) | — | fecc963990, 8c56e2ea35 | fusion (contenu). Les sections Q7ad et Q7af sont dans le q7 de FUSION. Ce sont des rapports : aucune correction propre |

Corrections que Q7 a demandées à d'autres lots :

| Correction | sha | Statut |
|---|---|---|
| 670100 depuis le dernier corps (Q7z) | 140e8825ee | fusion |
| Inverse de 696300 corrigé (Q7z) | f11787f06f | fusion |
| N3 731400 : falsification fermée (Q7x) | 457ef23f5c / 2fc9f730ec | fusion |
| N4 730000 : profil principal (Q7w) | 28b545d0c4 | fusion |
| HF1 736100 classée system (Q7r) | 789e434a13 | fusion (squash fdaf832ef8) |
| HF3 700000 et 730400 en union (Q7o/Q7s) | 18656cdaeb, cae6d93731 | fusion |
| HF3 731200 (Q7ab) | d83c43827d / 0a37b872fb | fusion |
| HF3 640700 sur le corps de t7 (Q7l) | 874db5b3d0 | fusion |
| HF2 740100 / 740200 (Q7u/Q7aa) | 31c49e923c, efadf5b75b | fusion |
| F5b 740400 / 740500 (Q7ab/Q7ae) | 563232ce9a, 77c775af5d | fusion |
| V394 : VerlaufAbdeckung en dernier enfant (Q7ah) | 9244e8294d | fusion |
| Incident 16:58 (Q7ac) | 30cba4f30a, 7753802f0f | prod |

Restes Q7 non corrigés, par décision (section 6 du rapport et « Reste » de Q7b) :
- catalogues lisibles sans profil (porte e22_14 AUS) ;
- KV `app_state_lesbar` ouvert ;
- `zwilling_fakten_melden` : un titulaire libre ;
- `kette_woche_schreiben`, `autonomie_melden` et `eine_hand_messen` : intégrité seulement.

Ce ne sont pas des corrections. À part, une consigne opérationnelle : rappeler `konto_gueltig_sperre_nachziehen()` après chaque migration qui crée une table. Elle n'est pas vérifiable ici.

## 2. « audit-fix »

66 commits contiennent « audit-fix » : 48 en prod, 2 en fusion (bancs N3 p024), 16 « ailleurs ».
Ces 16 sont tous des messages de bus (`bus M1.ba-01/ba-16 → …`), pas des corrections. Les corrections qu'ils annoncent sont toutes en prod.

| Correction | sha | Statut |
|---|---|---|
| Z1 audit-fix 13.12 : clés verrouillées (DiagnoseView, ArbzgRegelungSchalter, konfig, migration 20261213110000), Stunden « Nicht gelesen », Kraftstoff lu/non lu | e75909c02d | prod |
| Z1 audit-fix (audit B MOYEN) : Material et Projektierung « non lu » au lieu de 0, 3 listes natives → JosanWahl | d630e07714 | prod |
| Stunden : état initial des bancs sans « \|\| {} » | 538e1bf2d1 | prod |
| t36 E1 : trace sans Stundenlohn | 4ab075bb45 | prod |
| Bancs de chaîne (1058-b, lexoffice-tab, m1-c-kraft, of1-papierkorb) | 8b8eec2a71 | prod |
| Signature Stunden dans mq2 | 55f65248f6 | prod |
| 1058-c : kennzahl « — » retirée | 38d5800970 | prod (versé dans FUSION par 3c1a176cb8) |
| Suites dans les bancs (p024/p094 JosanWahl, regelung-rendu arbzg_streng) | 71bdb31a92, 657d02ae00, e4d26d7cca, 3f690aa12e, c6e2a207dc, 2025743c59 | prod |
| p024 côté N3 | cd787ca6c6, cb1c0857dd | fusion |
| Audit ba-01 : KRAFTSTOFF-02, FAHRZEUGE-01 | f23bbaedf1, 7880ff5030, 616acb2824 | prod |
| Audit ba-16 : MA-01 à MA-06 (branches m1/fix-ma0x-1112) | fb3b7e0be8, 28cef2d7e4, c131e4629e, e7cf1f7eaf, 4438ee4e98, 16fd0eeb62 | prod |
| Séries anciennes : audit-fix modA/B/C 1208, ma/ln/fuhrpark/planung-audit-fix-1208, a/audit-fix-*-1011 | (≈ 40 commits) | prod : 0 commit hors PROD sur a/audit-fix-{ln,paie,reste}-1011 |
| AUDIT-FIX modB B06/B07 (Speicher) | 1d17790896 | prod, mais défait volontairement par rot-n 6ffec6043c (empreinte T36 épinglée) |

## 3. Rouges classés des portes (PORTE-1 … PORTE-4)

`git log --all | grep PORTE-[1-4]` : 36 commits. La plupart sont des corrections de bancs ou des rapports de porte.
Les corrections citées dans les rapports (porte2/3/4-1213.md et porte-1213) ont été vérifiées une à une.

| Porte | Commits « PORTE-n » | Corrections citées par le rapport | Statut |
|---|---|---|---|
| PORTE-1 (quart 1/4, dans `porte-c3f1920597.md`, branche z1/porte-1213) | 0 commit nommé PORTE-1 | 41 rouges UTC / 42 Berlin, confiés aux lots (Q9, N3, fix2, fix4, D1, J3, HF3), revérifiés verts sur c3f1920597 | prod (c3f1920597). Les correctifs par lot ne sont pas listés par sha dans le rapport : **non vérifiable un par un** |
| PORTE-2 (z1/porte2-1213) | 15 (8 prod, 4 fusion, 1 squash, 2 rapports ailleurs) | 0928a9b850, 05f6966292, 41072e68d2, 71bdb31a92, bb68f5efba, 14800ca04b, ca2b9005b9, b8001399f3, c6e2a207dc, db4dbc39e7, c3f1920597 | **toutes en prod** ; 8013098b34 (NetzCockpit l.492), 4b82468d89/498f3407a6 (F5b), d6028a97ff (HF3) : fusion |
| PORTE-3 (z1/porte3-1213) | 11 (5 prod, 3 fusion, 3 ailleurs) | a75371d610, c3f1920597, 85fcd804ec, 4426b24162, 67db5461ba, e7fd4bb11f, 5c449d7681, 30cba4f30a, 7753802f0f, hotfix 0680c280b0 / 2e7314f193 | **toutes en prod** ; 5192c8e0f8/0548722f29 (Josan sans les 5 RPC Büro pour le MA) : fusion. Le revert bfc6c57390 n'existe que sur z1/porte3-1213 (il retire le commit de la branche de la porte avant le hotfix prod), pas dans FUSION |
| PORTE-4 (z1/porte4-1213) | 2 (1 prod, 1 rapport ailleurs) | 03a3522583/087661f800, 97b429c72b, 05f6966292, c3f1920597 | **toutes en prod** |
| Porte pose 2 (z1/porte-1213 : b21fb12bc4 ROUGE 5, ae22ad2560 quart 2 ROUGE 2) | 0 | lazy nu (ZwillingAccueil), classes `.z36*`, tailles, s6, ANKER, fiches schalter bilanz_gemessen/plan_wirkung | fusion : plus de `lazy(` dans ZwillingAccueil, les deux fiches existent, ANKER régénéré (4943e82dbf) |

Les rapports de porte eux-mêmes (cf89370805, cf7c52ae07, 2dda3a9ec1, db503c03e0, 92a7b6416d, c8e7e15835, ac689ddfbd) ne sont que sur leurs branches porte*. Ce sont des docs, pas des corrections.

## 4. Rapports rouge-t* et q*-contre-audit (shas cités)

| Rapport | shas cités | prod | fusion | hors prod et hors fusion |
|---|---|---|---|---|
| rouge-t0 | 3 | 3 | 0 | 0 |
| rouge-t1 (branche seule, pas dans FUSION) | 29 | 14 | 2 | 13 (voir plus bas) |
| rouge-t2 | 3 | 2 | 1 | 0 |
| rouge-t3 | 18 | 17 | 1 | 0 |
| rouge-t4 | 21 | 14 | 7 | 0 |
| rouge-t5 | 3 | 3 | 0 | 0 |
| rouge-t6 | 2 | 2 | 0 | 0 |
| rouge-t7 | 40 | 5 | 34 | 0 (7459117e5a = id de ligne du catalogue, pas un commit) |
| q1-contre-audit | 3 | 0 | 2 | 1 : 15a5d9cf5c, doc « Tableau final » sur z1/c-reste-1213 |
| q2-contre-audit | 29 | 0 | 29 | 0 |
| q3-contre-audit | 2 | 1 | 1 | 0 |
| q4-contre-audit | 2 | 0 | 1 | 0 (a061339bca = id d'écart, pas un commit) |
| q5-contre-audit | 1 | 0 | 1 | 0 |
| q6-contre-audit | 2 | 2 | 0 | 0 |
| contre-audit-mission-z1-hf4 | 9 | 0 | 9 | 0 |

Commits des branches rouge-t* absents de PROD et de FUSION, avec leur sort réel :

| Correction | sha | Statut |
|---|---|---|
| t1 · classes des 14 tables Zwilling (migration 20261213120000_zwilling_klassen_nachtrag) | c26329bc10 | abandonnée : retirée par 7189ea1496 (doublon de t4 `20261213114400`, présente en prod ; horodatage pris par zwilling_alle_sinne) |
| t1 · ETAT-CIBLE : gardes 1213 (6 + 8 + voll_handeln, concept_reste, nur_hauptprofil) | fe7d1f9ac1, a7430e12b1, b44810eeb2, d6b3660ebb | fusion (contenu) : clés présentes dans l'ETAT-CIBLE de FUSION, et celles de pose 1 en prod |
| t1 · banc-last / banc-spielen sous Europe/Berlin | 6c162613a5 | fusion (contenu, autre forme : `_tz-berlin.js`, « rouge-t1 » cité) |
| t1 · PGlite par fuseau (`zeigerKurz`, `modellZone`) | (t1) | fusion (contenu présent dans `_pglite-modell.js`) |
| t1 · artefacts LAUF-4, kontrolle.json, liens, ANKER régénérés | b280feaece, 7d9146c040, eae089a9bf, dd046f71a6, 83c5fe3c5a, 34c6190ab2 | dépassés : régénérés depuis dans FUSION (4943e82dbf…) et en prod (03a3522583, 67db5461ba) |
| t1 · rapport final | 9624a01aaa | ailleurs : z1/rouge-t1-1213 (doc ; rouge-t1-1213.md absent de FUSION) |
| t3 · ETAT-CIBLE material_objekt / q3_konzept | 918f95db72 | abandonnée : revert 7ab5e05102 (FUSION aff67665d8 les porte déjà) |
| t3 · audit-knopf-ohne-grund (title des boutons LeitstandPremium, q6) | 168ec4f4fa | fusion (contenu : title présents) ; la version prod est a75371d610 |
| t3 · ClientFehlerTafel `var(--fs-sm)` | f5fc59ee41 | fusion (contenu) |
| t3 · empreintes AUS Tagesbericht reprises de la candidate | 80e6d1b78c | prod (c3f1920597, à l'octet) |
| t3 · N4 : retrait puis retour de la 208 (warum_erstes) | 34580a6642 + 7182bf373f | neutre : la paire s'annule ; la fiche warum-erstes est dans FUSION |
| t3 · N4 registres lauf4 | 11fd520429 | dépassé (régénéré dans FUSION) |
| t7 · brouillon de rapport | ecb288d34e | doc ; le rapport final est dans FUSION |

## 5. Audits A et B (N4)

Ils sont couverts dans `docs/z1-rapports/TABLEAU-FINAL-CONCEPT-1213.md` sur `origin/z1/c-reste-1213` (tête `f8fe1c479d`). Je ne les ai pas refaits.
Note : le fichier compte aujourd'hui **593 lignes**, pas 397. Il a grandi depuis : f8fe1c479d « réponse aux 11 points », d9ef1d0d88, 5f9cc30fa0. Les sections « Audit A · Chapitre 1…8 » et « Mission Z1 » commencent à la ligne 103.

---

## À PART — corrections ni en prod, ni dans la fusion, et non abandonnées

| Correction | sha | Où |
|---|---|---|
| Banc q7c : chaque table neuve des branches a sa classe dans `tabellen_klassen` (sinon werksreset refuse en 23514) | ea3ef19577 | z1/rouge-t6-1213 (`q7c-branches-1213-pglite.test.js`) |
| Banc q7c : la contrainte `zwilling_szenario_art_check` garde chaque sorte ajoutée le 13.12 (F2b « plan » × HF3) | 69502c7702 | z1/rouge-t6-1213 |
| Banc q7c : ZWEIGE couvre 74xxxx (regex `7[0134]`) et clé `zwilling:q3_konzept_1213` dans KEYS | 739e44c790 (+ suite Q7o) | z1/rouge-t6-1213 |
| Rapport Q7 : sections Q7ah, Q7ai, Q7aj (prescription V394 faite, exception behinderungKandidaten accordée par Z1) | 03b373b785, bcdadc219c, ffc058ae68 | z1/rouge-t6-1213 (doc seulement) |
| Rapport rouge-t1-1213.md | 9624a01aaa | z1/rouge-t1-1213 (doc seulement) |

Les trois premières lignes sont des **bancs** (aucune migration, aucun code d'app). Rouge-t6 dit que FUSION « peut prendre mes trois fichiers tels quels » (Q7ai), mais le q7c de FUSION est encore l'ancienne version.
Les corrections de migration elles-mêmes (classes de tables, union des sortes) sont dans FUSION : 789e434a13, 18656cdaeb, cae6d93731.

Non vérifié :
- les correctifs par lot du quart 1/4 (PORTE-1), que le rapport ne liste pas par sha ;
- les restes Q7 laissés par décision (ce ne sont pas des corrections) ;
- l'exécution des bancs : rien n'a été lancé, l'étude est purement git.
