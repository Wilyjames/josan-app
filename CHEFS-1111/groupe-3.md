# Groupe 3 (Audit/Revue 18–34) — passage 36, 11.11.2026 00:50:25Z
État vivant (auto) : TOURNENT → C:RUNN · J:RUNN · R22:RUNN · x12:RUNN · x50:RUNN | PENDING → — | changements de ce passage → R25 IDLE COMPLETED 00:48 |  |  (avant: RUNNING WORKING)
Compte (00:46Z) : 16 revues en WAGON PRÊT (toutes sauf 22) · 1 à l'ouvrage (22 ln) · suites en cours : 21 (l. 14, en attente de machine), 30 (D1/D2), 33 bis (audit 402eab2dc4, W1, W2) · audits : 17/17 ARCHIVÉS
Rouges ouverts : 2, aucun dû à une branche du groupe — F92 (w2-datenschicht.test.js:192 : artefact echtzeitKarte.js périmé, déjà rouge sur la base candidate ; POUR LE COORDINATEUR, chaîne du train) · F75 (banc sante-prod rouge seulement entre 00h et 01h Berlin, lot H ; décision n° 32)
WAGON PRÊT : a/rev-gemeinsam-1111 @b0fc6f763b — migrations : aucune
WAGON PRÊT : a/rev-ketten-1111 @f618cbe99f — migrations : aucune
WAGON PRÊT : a/rev-koordination-1111 @15484df735 — migrations : aucune
WAGON PRÊT : a/rev-ma-design-1111 @ee97bdcdd5 — migrations : aucune (contient a/corr-antraege-1111 @189766bac2 ; plus aucune faute en attente)
WAGON PRÊT : a/rev-ma-einreichen-1111 @3f130d7a51 — migrations : aucune (garder son banc p005-05, pas le .rouge de a/parcours-005-1111)
WAGON PRÊT : a/rev-suche-1111 @8430358de2 — migrations : aucune
WAGON PRÊT : a/rev-fuhrpark-1111 @fa3f38648e — migrations : 20261111318000 (droit sonder.fuehrerschein_pflegen → Geschäftsführung, décision n° 30 ; écrite, posée nulle part)
WAGON PRÊT : a/rev-maheute-1111 @3de0eeec8b — migrations : aucune (contient a/corr-antraege-1111 @189766bac2)
WAGON PRÊT : a/rev-mab3-1111 @52a1350849 — migrations : aucune
WAGON PRÊT : a/rev-matabbar-1111 @ff2c71a4fe — migrations : aucune
WAGON PRÊT : a/rev-mitteilungen-1111 @42b90a0 — migrations : aucune
WAGON PRÊT : a/rev-navigation-1111 @61440b1996 — migrations : aucune
WAGON PRÊT : a/rev-notation-1111 @731f5f9881 — migrations : aucune (la relecture de l'audit 402eab2dc4 viendra en plus)
WAGON PRÊT : a/rev-notifications-1111 @7c72f48c2e — migrations : aucune
WAGON PRÊT : a/rev-mateam-1111 @efe89684c8 — migrations : aucune (contient a/corr-antraege-1111 @189766bac2 ; une suite D1/D2 viendra en plus)
WAGON PRÊT : a/rev-ma-profil-1111 @c511ee53f5 — migrations : aucune — ATTENTION : src/__tests__/w2-datenschicht.test.js:192 y est rouge, mais il l'est DÉJÀ sur la base claude/coord-trains-27-28-pamhni (racine `nachweis` absente de src/lib/echtzeitKarte.js) : artefact à refabriquer par la chaîne du train (`node scripts/echtzeit-karte.mjs`), interdit aux fenêtres.
Aussi disponible, déjà fondu et bâti : a/wagon-3-1-1111 @07ea4e2f85 = mitteilungen + notation + notifications + ma-design 9a21c17489 + navigation + ma-profil da9581ad90 (base 78a8e01ea3 ; build 0 ; seul rouge = F92). À savoir : depuis 431b502ce5 (gemeinsam) les bancs navigateur de gemeinsam échouent sur une machine sans Chromium.
EN ATTENTE DE MACHINE — BLOCAGE non levé en 3 essais : Revue 21 (00:21Z, 00:37Z, 00:47Z ; reste : koordination l. 14 sous AUS ; son wagon @15484df735 n'en dépend pas) · Revue 30 (message D1/D2 de 00:46Z pas encore pris ; son wagon @efe89684c8 n'en dépend pas) · hors groupe : Revue 44 todo (F90, F93), Lot B. Cause : « Sandbox allocation failed : rate_limited » au réveil des fenêtres au repos.
Lot C : mission donnée par le coordinateur (AV9) — mes 10 points App.jsx (F36-F44, F70) y sont routés, à suivre.

| titre | session (01UVC4…) | branche | tête | état | résumé | prochaine étape donnée |
|---|---|---|---|---|---|---|
| Audit 18 fuhrpark | SsHYRwFomXC4E5Xczd | a/mod-fuhrpark-1111 | 8e3995c | ARCHIVÉE ~23:15Z (agent relance) | 8 fautes corrigées | restes passés à la revue du domaine |
| Audit 19 gemeinsam | Sse8wB29HHKiZMGKQt | a/mod-gemeinsam-1111 | 70a81e41bc | ARCHIVÉE ~00:00Z (agent relance ; restes → revue du domaine) | 14 corrigées ; D1 TRANCHÉ 74c614e0c6 (KW gardée expire au changement de semaine), D2 CORRIGÉ 87630042e3 ; 7321 verts | attend la Revue 19 (PENDING) qui fusionnera cette tête ; puis archive |
| Audit 20 ketten | Srv4rkAsxZF55VQW2u | a/mod-ketten-1111 | 7fa6d8d | ARCHIVÉE ~23:15Z (agent relance) | K-1..K-8 corrigées | restes passés à la revue du domaine |
| Audit 21 koordination | SuFD6GrTUawA5xgmzY | a/mod-koordination-1111 | 2b7656f25a | ARCHIVÉE ~00:00Z (agent relance ; restes → revue du domaine) | 16 commits ; l. 11, 13, 15 CORRIGÉES ; l. 12 TRANCHÉ 6aef87b0b6 ; l. 14 POUR WILFRID (décrit, aucun code) ; P016-F2, F4 corrigées | attend la Revue 21 (en attente de machine) ; puis archive |
| Audit 22 ln | SrdqYnURtErSxmLT5y | a/mod-ln-1111 | 92de469 | ARCHIVÉE ~23:15Z (agent relance) | 33 corrigées | restes passés à la revue du domaine |
| Audit 23 ma-profil | Ssw4QwLDtfKxDNWxB1 | a/mod-ma-profil-1111 | 4a3a76a | ARCHIVÉE ~23:15Z (agent relance) | 8 bancs rouge→vert | restes passés à la revue du domaine |
| Audit 24 ma-design | Srv9p1jgsvUZVbRo2n | a/mod-ma-design-1111 | 92dcf1a742 | ARCHIVÉE 23:50Z | jugé et fusionné par la revue 24 | — |
| Audit 25 ma-einreichen | SrV3THLM2HCxkogF63 | a/mod-ma-einreichen-1111 | 4c44ee6693 | ARCHIVÉE 00:19Z | jugé et fusionné par la revue 25 (3 commits BONS) | — |
| Audit 26 suche | SsEaLt57HDt1nr5Er4 | a/mod-suche-1111 | 910f6cfeaa | ARCHIVÉE 23:59Z | jugé et fusionné par la revue 26 ; jamais reparti (sans machine) : ses restes K1/K2 passés à la revue | — |
| Audit 27 maB3 | SrEBztXGXNXioXHtB4 | a/mod-mab3-1111 | 0bbc800633 | ARCHIVÉE 00:23Z | jugé et fusionné par la revue 27 | — |
| Audit 28 maHeute | Ss58Zc6LmbBnwWowCP | a/mod-maheute-1111 | 9bd3658eb8 | ARCHIVÉE 00:27Z | jugé et fusionné par la revue 28 ; restes D1-D4 corrigés par elle | — |
| Audit 29 maTabbar | SrY6WeE3ngrjW7z7Ps | a/mod-matabbar-1111 | 227aa79 | ARCHIVÉE 00:23Z | jugé et fusionné par la revue 29 ; T3 passé à la revue | — |
| Audit 30 maTeam | StsyQaHJHukL8Vk5Gi | a/mod-mateam-1111 | 1c82a91eab | ARCHIVÉE 00:46Z | jugé et fusionné par la revue 30 ; restes N1, N2 traités par elle | — |
| Audit 31 mitteilungen | StefT6hhDQjFc6QuWQ | a/mod-mitteilungen-1111 | 4be2808 | ARCHIVÉE ~23:15Z (agent relance) | M1, M2 corrigées | restes passés à la revue du domaine |
| Audit 32 navigation | SqqHqkDRsNeBFAa4Xt | a/mod-navigation-1111 | 4b2283d362 | ARCHIVÉE 23:50Z | jugé et fusionné par la revue 32 | — |
| Audit 33 notation | SuDtiLrmPoiyR5GP9P | a/mod-notation-1111 | 402eab2dc4 | ARCHIVÉE ~00:00Z (agent relance ; restes → revue du domaine) | a fusionné la revue 731f5f9881 + n° 7, 8 TRANCHÉS/CORRIGÉS ; W1, W2 POUR WILFRID ; H1, H2 hors périmètre | attend que la Revue 33 juge 402eab2dc4 ; puis archive |
| Audit 34 notifications | SqWU1Lx98pbDbxxmTm | a/mod-notifications-1111 | 7c72f48c2e | ARCHIVÉE 23:50Z | 10 commits tous jugés BONS par la revue 34 | — |
| Revue 26 suche | SqtECVuEM6bJRj9H3w | a/rev-suche-1111 | 8430358de2 | FINI (rapport final), sans rouge | audit 910f6cfeaa jugé ; R1 (= K1), R2, R3, R5 (= K2, f9be0a9544) ; P082-3 → revue lib (décision n° 20, AUS) | WAGON PRÊT |
| Revue 19 gemeinsam | StXnUJjMezZrSgBGPY | a/rev-gemeinsam-1111 | b0fc6f763b | FINI 00:13Z (rapport final), sans rouge | audit 70a81e41bc : 18 commits BONS ; R1-R4, R6, R7, R8 ; (f)2 TRANCHÉ 431b502ce5 (sans Chromium ses bancs navigateur échouent au lieu de passer à vide) ; 560 tests verts ; aucune faute connue dans le périmètre | PRÊTE → wagon 3.2 |
| Revue 20 ketten | Sr29wPh4PhUuCBqv4V | a/rev-ketten-1111 | f618cbe99f | FINI 00:11Z, sans rouge | audit 7fa6d8d3b5 : 4 commits BONS (60ea2d7 corrigé par 3f00f29) ; D-3, R-1, R-2, R-3 corrigées ; D-1, D-2 TRANCHÉS ; 581 tests verts ; aucune migration | PRÊTE → wagon 3.2 |
| Revue 25 ma-einreichen | SrfzGW4A63Cw5RJqkt | a/rev-ma-einreichen-1111 | 3f130d7a51 | FINI 00:48Z (2ᵉ rapport), sans rouge | audit 4c44ee6693 : 3 BONS ; R1 85a3005fbc ; P005-05 ; puis (fichier confié par le coordinateur) H1 3c0d3e2, H2 TRANCHÉ (« Thema (optional) », étoile retirée), H4 (bouton libéré après échec d envoi) | WAGON PRÊT ; à la fusion garder son banc p005-05, pas le .rouge de a/parcours-005-1111 |
| Revue 21 koordination | SqZJuesxeP936uLSyg | a/rev-koordination-1111 | 15484df735 | FINI 00:13Z, sans rouge | audit 2b7656f25a : 16 BONS, n° 11 corrigé 8d4eb1981c ; 066-F3, H1-H3 (audit todo), R3, R4, R5 ; 3469 tests verts ; X1-X3 hors périmètre routées | PRÊTE → wagon 3.2 |
| Revue 27 maB3 | SuJmepAJA3ZzRFmT2a | a/rev-mab3-1111 | 52a1350849 | FINI 00:24Z (rapport final), sans rouge | audit 0bbc800633 : 13 BONS, 2 corrigés ; R1-R7 ; n° 12 TRANCHÉ et codé (confirmation « Wirklich 0 € ? ») ; plus aucune faute ni décision | WAGON PRÊT ; archivage quand son train est déployé |
| Revue 29 maTabbar | SuQBLtQAYcNrTotAvR | a/rev-matabbar-1111 | ff2c71a4fe | FINI 00:21Z (rapport final), sans rouge | audit 227aa79079 : 1 BON, 1 corrigé ; R1 f76eb4d912 ; T3 CORRIGÉE ff2c71a4fe (tablette tactile : le menu de gauche reste) ; aucune faute connue | WAGON PRÊT ; archivage quand son train est déployé |
| Revue 18 fuhrpark | StovpjaCKzo1BYjFtY | a/rev-fuhrpark-1111 | fa3f38648e | FINI 00:23Z, sans rouge | audit 8e3995ccb3 : tous BONS ; n° 10, pts 2, 7 tranchés ; P069-02 (décision n° 30) : migration 20261111318000 ÉCRITE (droit fuehrerschein_pflegen → GF), posée nulle part ; 3389 tests verts ; H1-H3 hors périmètre routées | WAGON PRÊT (avec migration) |
| Revue 28 maHeute | SrfTHDHEg94VKjheVv | a/rev-maheute-1111 | 3de0eeec8b | FINI 00:21Z, sans rouge | audit 9bd3658eb8 : 5 BONS ; restes D1-D4 corrigés ; F83, F84 corrigées (db617bcdb3, bb07af0205) ; contient a/corr-antraege-1111 @189766bac2 ; X1, X2 hors périmètre routées | WAGON PRÊT |
| Revue 30 maTeam | StXpSrysHEK8yQfyWz | a/rev-mateam-1111 | efe89684c8 | RENVOYÉE 00:46Z (rapports 00:40-00:42Z, sans rouge) | audit 1c82a91eab fusionné ; X3 (F87) CORRIGÉE c171c74333 (contient a/corr-antraege-1111 @189766bac2) ; N1 f17eecf078 ; N2 en partie (a5c7162c37 ; TeamVollbild.jsx:41 refusée motivée) ; F16 du groupe 1 efe89684c8 ; build 0 | trancher D1 (AUS ou inchangé), D2 → rapport final → wagon |
| Revues 18, 20, 21, 22, 25, 27 (au travail) ; 28 (allouée) ; 29, 30 (PENDING) | ids en bas | a/rev-<nom>-1111 | — | à l'ouvrage depuis 23:52Z–00:06Z | — | démarrage envoyé 23:17-23:19Z ; consignes : fusionner l'audit, AV2, décisions à trancher (AV8) ; R18/R20/R22/R23 héritent des restes de leur audit archivé ; R25 reçoit F61 |
| Revue 23 ma-profil | Sr3LdhWmrPzLBGWwpJ | a/rev-ma-profil-1111 | c511ee53f5 | FINI 00:26Z (rapport final) | audit 4a3a76adb5 jugé ; parcours 006, 009, 010 corrigés ; D1, D2, D3, A6 tranchés ; D2 actif seulement quand App.jsx:20045 passe `mutiereStammdaten` (Lot C) ; 177 tests verts ; w2-datenschicht:192 rouge MAIS déjà rouge sur la base candidate (racine nachweis), pas dû à la branche | WAGON PRÊT (rouge d artefact à lever par la chaîne) |
| Revue 24 ma-design | SqjHgZN6gyYdty7igb | a/rev-ma-design-1111 | ee97bdcdd5 | FINI 00:19Z (4ᵉ rapport), sans rouge | audit 92dcf1a742 jugé ; R1-R6 ; parcours 001, 002, 008 ; F88 CORRIGÉE 126fe712c7 ; F87 (MaHeute.jsx:99) CORRIGÉE ee97bdcdd5 ; contient a/corr-antraege-1111 @189766bac2 (fusion f4525175db) ; 1803 tests verts | WAGON PRÊT ; archivage quand son train est déployé |
| Revue 31 mitteilungen | SrCGAV26m2VUZMAxjh | a/rev-mitteilungen-1111 | 42b90a0 | FINI | audit 4be2808 jugé BON avec réserve ; R1.1-R1.5 corrigées | dans Wagon 3.1 |
| Revue 32 navigation | SuKxqyBeLKnKvGkc52 | a/rev-navigation-1111 | 61440b1996 | FINI (2ᵉ rapport 23:41Z) | audit 4b2283d362 : 5 commits BONS ; R1-R7 (P019-F6 corrigée) ; P009-06 refusée (FrageHost.jsx → components) | wagon 3.1 prend @dc35810b8d ; la suite 61440b1996 → wagon 3.2 |
| Revue 33 notation | SrDaHCSdJyBtqZSySg | a/rev-notation-1111 | 731f5f9881 | ARCHIVÉE 00:31Z (ne se réveillait plus : 2 messages sans effet, 23:30Z et 00:21Z) | audit 1042ccc819 : 6 commits BONS ; R1-R5 ; 2720 tests verts | remplacée par « Revue 33 bis » |
| Revue 33 bis notation (créée par moi 00:30Z) | So8ReQD1dKKaz8zws | a/rev-notation-1111 | — | PENDING | reprise : fusionner et juger l'audit @402eab2dc4, W1 (migration écrite), W2 (AUS) | rapport final → mise à jour du wagon notation |
| Revue 34 notifications | Ss4PRGgzkAqsC3VWZD | a/rev-notifications-1111 | 7c72f48c2e | FINI (2ᵉ rapport 23:46Z) | audit 7c72f48c2e fusionné : 10 commits BONS (réserves mineures notées) ; 754 fichiers, 10528 tests verts | PRÊTE → wagon |
| Wagon 3.1 | Ssb4P82WtDPZLFTCYH | a/wagon-3-1-1111 | 07ea4e2f85 | FINI 00:15Z — 1 ROUGE d artefact | 6 branches fondues sans conflit (mitteilungen 42b90a0, notation 731f5f9881, notifications 7c72f48c2e, ma-design 9a21c17489, navigation 61440b1996, ma-profil da9581ad90) ; build 0 ; rouge w2-datenschicht.test.js:192 (echtzeitKarte.js à refabriquer, origine ma-profil) ; base 78a8e01ea3 | remplacé par les wagons par revue (AV12) ; reste au repos, à archiver si le coordinateur ne le prend pas |
| Correctifs G3 (material, kraftstoff, i18n, styles, verwaltung) | SuZrWi49Xav6vu83g5 | a/corr-g3-divers-1111 | — | TRAVAILLE depuis ~23:38Z | fautes 1-7 traitées, parcours 004 en cours ; 00:06Z : n° 8-10 envoyés (F79, F80, F74) | rapport final 10 fautes |

Ids revues : 18 StovpjaCKzo1BYjFtY · 19 StXnUJjMezZrSgBGPY · 20 Sr29wPh4PhUuCBqv4V · 21 SqZJuesxeP936uLSyg · 22 SsHrXgsTaJMvCSUUvm · 23 Sr3LdhWmrPzLBGWwpJ · 25 SrfzGW4A63Cw5RJqkt · 26 SqtECVuEM6bJRj9H3w · 27 SuJmepAJA3ZzRFmT2a · 28 SrfTHDHEg94VKjheVv · 29 SuQBLtQAYcNrTotAvR · 30 StXpSrysHEK8yQfyWz

## Fautes (id · trouvée par · domaine/fichier · envoyée à · état) — toutes ENVOYÉES au passage 3 (23:05–23:10Z)
| id | trouvée par | fichier | envoyée à | état |
|---|---|---|---|---|
| F01-F03 | A18 n° 9, 11, 12 | fuhrpark (signature avant validation ; > 60 protocoles ; eslint __dirname) | Revue 18 (audit archivé) | ENVOYÉE |
| F04 | A19 D2 | gemeinsam/ModulNavigation.jsx:137 tiroir dialog | Audit 19 | CORRIGÉE 87630042e3 (+70a81e41bc) — à juger par la Revue 19 |
| F05 | A20 D-3 | ketten/ErsatzVorbereiten.jsx:177,204 noms techniques | Revue 20 (audit archivé) | ENVOYÉE |
| F06-F08 | A21 l. 11, 13, 15 | koordination/TeamleiterBereich.jsx | Audit 21 | CORRIGÉES 2462ee655f, 5d7dc25a21, aa35c571c6 — à juger par la Revue 21 |
| F09-F13 | A22 D3, D6, D7, D8, D9 | ln | Revue 22 (audit archivé) | ENVOYÉE |
| F14-F15 | A23 D1, D3 | ma-profil/ProfilMaquette.jsx | Revue 23 (audit archivé) | CORRIGÉES a300f66927, 52a010c7c9 |
| F16 | A25 H5 | ma-einreichen champ fichier hidden | Audit 25 → Revue 25 | CORRIGÉE c2e1af4539 (nom du fichier affiché + « Datei entfernen », jugé BON par la revue) |
| F17-F18 | A26 K1, K2 | suche/SucheKopf.jsx, MaC2Suche.jsx | Revue 26 | K1 CORRIGÉE (R1) ; K2 CORRIGÉE f9be0a9544 |
| F19-F24 | A27 n° 9, 10, 11, 13, 14, eslint | maB3 | Audit 27 | CORRIGÉES (aa42a7ea91, 9a5d5db07e, … tête 731860398d) — à juger par la Revue 27 |
| F25-F27 | A28 D2 (= A29 H1), D3, D4 | maHeute TabBadges, KopfZeile, SchichtFahrgemeinschaft | Revue 28 | CORRIGÉES f829458f78 (D2, D3), f3f5fcc0c3 (D4) |
| F28 | A29 T3 | maTabbar/maquette-tabbar.css:38-40 | Revue 29 | CORRIGÉE ff2c71a4fe |
| F29-F30 | A30 N1, N2 | maTeamB1 | Revue 30 | N1 CORRIGÉE f17eecf078 ; N2 CORRIGÉE a5c7162c37 (chatsZeilen) + REFUSÉE motivée (TeamVollbild.jsx:41, règle de dev sans effet utilisateur) |
| F31 | A32 D1 | navigation/Tastenblatt.jsx focus | Revue 32 | CORRIGÉE f6771b238d |
| F32-F34 | A34 D2, R34 (repository.js:776), relecture ereignisse.js | notifications | Audit 34 | CORRIGÉES, jugées BONNES par la Revue 34 (7c72f48c2e) |
| F35 | A28 X2 | ma-design/MaHeute.jsx:466 | Revue 24 | CORRIGÉE 7399440155 |
| F36-F44 | A20 H-2, H-3 ; A22 D5 ; A32 H1-H3 ; A24 H5 ; A18 (App.jsx:6310) ; A25 H3 | src/legacy/App.jsx | Lot C (Sr5mVCrQ5vEbVtLXtJ) | ENVOYÉE |
| F45 | A20 H-1 (haute) | projekte/AkteAnsicht.jsx:829,888,901 | Revue 38 projekte | ENVOYÉE |
| F46-F48 | A19 H1 ; A20 H-4, H-5 | src/lib/maSuche.js:19 ; src/lib/ketten/repository.js | Revue 50 lib | ENVOYÉE |
| F49 | A34 H1 | public/sw.js:349-351 | Revue 39 pwa | ENVOYÉE |
| F50 | A28 X1 | smart/LageMitarbeiter.jsx:160 | Revue 41 smart | CORRIGÉE a96dc62aeb (a/rev-smart-1111 ; à fondre avec maHeute) |
| F51 | A18 | todo/logic.js:367 singulier | Revue 44 todo | ENVOYÉE |
| F52 | A31 H1 / R31 | dispoteam/komm/AnfragenTeam.jsx:31-32 | Revue 12 dispoteam | ENVOYÉE |
| F53 | A24 H4 | champ « Suchen » Team 278×40 | Revue 08 chat | ENVOYÉE |
| F54-F56 | A26 H1-H3 | src/components/MaSearch.jsx | Revue 49 components | H1 CORRIGÉE 03f867b0ca · H2 CORRIGÉE ea93a4bc22 · H3 REFUSÉE (gleicherName ≡ clean().toLowerCase(), format.js:104-105 : motif valable) — tête a/rev-components-1111 @2052d16012 |
| F57-F61 | A31 H2-H5 ; A25 H1 | mitteilungen/warteschlange.js ; ma-c2-verdrahtung.js:25 | Lot J → F57-F60 CORRIGÉES b30517a162 (a/lot-j-geld-sicht-1111) ; F61 REFUSÉE par J (pas son fichier) → Revue 25 | F61 CORRIGÉE 85a3005fbc |
| F62 | A25 H4 | MaC2Antrag.jsx:46-55 | Revue 25 (demande au Lot B annulée) | CORRIGÉE (rev 6, tête 3f130d7a51) |
| F63-F69 | A27 n° 15, 16 ; A20 H-6 ; A22 D4 ; A24 H2, H3 ; A26 H4 | material/logic.js:2832 ; kraftstoff/tankHeld.js ; i18n.js ; styles/ma-app.js ; verwaltung/PersonalSuche.jsx:19 | Correctifs G3 (SuZrWi49Xav6vu83g5) | ENVOYÉE |
| F70 | R32 H3 | App.jsx:2410 toast dans l'updater de setData | Lot C | ENVOYÉE |
| F71 | A28 X3 | antraege/logic.js:925 check-in après minuit | Correctifs antraege (Sr1LKzdJjm99ux8FUL) | CORRIGÉE 7a7de5daf2 |
| F72 | R24 (parcours 008, P008-1 part heures) | App.jsx:20765 `total` : l'en-tête du Plan compte encore les heures d'une Schicht passée jamais confirmée | Lot C | ENVOYÉE 23:45Z |
| F73 | A33 H1 | antraege/repository.js:1590 check-in sans heure planifiée compté « pünktlich » | Correctifs antraege | CORRIGÉE 07e08f0fcd |
| F74 | A33 H2 | src/styles.js `.st-regel-feld`, `.st-regel-chk` : cases « Aktiv » du barème 24×24 px à 360 px → 32 px | Correctifs G3 (n° 10) | ENVOYÉE 00:06Z |
| F75 (ROUGE) | A34 H2 | src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js:190 : 3 cas rouges entre 00h et 01h à Berlin | Lot H (StFBaXN6EPVrfuhGCG) | ENVOYÉE 23:36Z |
| F76 | R32 H4 (P019-F6) | App.jsx:4698, 4711-4713 appel de `ansichtVerweigertText` | Lot C | ENVOYÉE 23:45Z |
| F77 | R32 H5 (P009-06) | src/components/FrageHost.jsx:31, 39 | components (à router par le chef du parcours 009 ; correction écrite dans HORS-PERIMETRE.md de a/rev-navigation-1111) | NOTÉE |
| F78 | R23 D2 | ma-profil/ProfilMaquette.jsx:190, :168 : `setVerf` / `setStammdaten` réécrivent la carte entière depuis le téléphone (collisions) → `mutiereStammdaten` (App.jsx:2441) + mutation par id | chemin d'écriture (lot kvEigenZeile) | POUR LE COORDINATEUR |
| F79-F80 | A27 (restes P004-03, P004-06) | material/MaterialMaBereich.jsx:455-456 et :100 (ancien écran : « mitgenommen + zurückgebracht » pour un refus ; « Noch bei mir » brut) | Correctifs G3 (n° 8, 9) | ENVOYÉE 00:06Z |
| F81 | R20 (c) | src/lib/ketten/repository.js `vorbereiten` écrit sur une chaîne interrompue → refus `schon_abgebrochen` | Revue 50 lib | ENVOYÉE 00:15Z |
| F82 | R20 (c) | src/legacy/App.jsx:12230 hôte Wochenplan sans `maIdVon` | Lot C | ENVOYÉE 00:15Z |
| F83-F84 | Correctifs antraege (restes F15, X3) | maHeute/checkin.js:17 ; maHeute/components/HeuteHeld.jsx:26 | Revue 28 | CORRIGÉES db617bcdb3, bb07af0205 |
| F85-F86 | R25 H1, H2 | ma-einreichen/MaC2Antrag.jsx:191 (message « Bitte Betrag angeben » pour un montant illisible), :192 (« Thema » étoilé mais non exigé) — lignes exactes dans docs/REVUE-1111/ma-einreichen.md de a/rev-ma-einreichen-1111 | Revue 25 (fichier confié par le coordinateur ; demande au Lot B ANNULÉE 00:51Z) | CORRIGÉES 3c0d3e2 (H1), rev 5 (H2 tranché) |
| F87 | Correctifs antraege (reste X3) | ma-design/MaHeute.jsx:99 ; maTeamB1/useTeamMaChats.js:85 ; chat/components/MaTeamHeld.jsx:76 ; chat/teamHeld.js:6 (horaire non passé à `checkinTagFehler`) | Revue 24 (MaHeute.jsx:99) CORRIGÉE ee97bdcdd5 ; Revue 30 (maTeamB1) CORRIGÉE c171c74333 ; chat : hors groupe (au chef du domaine chat) | PARTIELLE |
| F88 | audit tutorial (relais coordinateur 00:19Z) | ma-design/MaKopfTor.jsx:57 « Diese Seite erklären » ne referme pas le menu de l'avatar → `onClick={zu}` | Revue 24 | CORRIGÉE 126fe712c7 |
| F89 | R21 X1 | src/legacy/App.jsx:6078 (`weeks`, `qualis` non passés au TeamleiterBereich) | Lot C | ENVOYÉE 00:19Z |
| F90 | R21 X2 | todo/teamAufgabe.js:80 `gesetztVon` = nom au lieu du profil | Revue 44 todo | ENVOYÉE 00:19Z |
| F91 | R21 X3 (= audit todo H4) | src/styles.js:12270 | Correctifs G3 (n° 11) | ENVOYÉE 00:19Z |
| F92 | Wagon 3.1 ; vérifié par R23 | ROUGE src/__tests__/w2-datenschicht.test.js:192 : src/lib/echtzeitKarte.js périmé (racine `nachweis`, 8 lignes) — déjà rouge sur la base candidate, plus aucune clé du Profil en cause | chaîne du train (refabrication interdite aux fenêtres) | POUR LE COORDINATEUR |
| F98 | R23 (c) | src/legacy/App.jsx:20045 passer `mutiereStammdaten` au Profil (active D2 = F78) ; mutation par id pour `setVerf` | Lot C | ENVOYÉE 00:30Z |
| F99 | R23 (f) | banc frage-doppeltipp (parcours 009) porte sur src/lib/frage.js | Revue 50 lib | À ENVOYER au prochain passage |
| F93 | R18 H2 | todo/logic.js:367 « in 1 Tagen » → « morgen » | Revue 44 todo | ENVOYÉE 00:27Z |
| F94 | R18 H3 | src/lib/rechteKatalog.js:105 valeur de secours sans `chefin` (à livrer avec la migration 20261111318000) | Revue 50 lib | ENVOYÉE 00:27Z |
| F95 | R26 P082-3 (décision n° 20) | src/lib/globalSuche.js : Anträge d'autrui dans la recherche → fermer derrière AUS | Revue 50 lib | ENVOYÉE 00:26Z |
| F96 | R28 X1 | ma-design/MaHeute.jsx:467 Fahrgemeinschaft du mauvais jour après minuit | Revue 24 | DÉJÀ CORRIGÉE 7399440155 (banc fg-nachtschicht-vortag) |
| F97 | R28 X2 | src/modules/smart/components/LageMitarbeiter.jsx:160 : nuit d'hier, titre « Vor deiner Schicht » alors que le héros dit « Läuft » → `schichtPhase(s0, zeit).phase === "vor"` | domaine smart (groupe 4) | voir QUESTION AU GROUPE 4 |

QUESTION AU GROUPE 4 : peux-tu donner à ta revue smart la faute F97 (src/modules/smart/components/LageMitarbeiter.jsx:160, décrite dans src/__tests__/rev-maheute-1111/RAPPORT.md de a/rev-maheute-1111 @3de0eeec8b) ? Je n'ai pas l'identifiant de cette fenêtre.

## Pour le coordinateur
**Prêtes à fondre (sans rouge)** : a/rev-mitteilungen-1111 @42b90a0 · a/rev-notation-1111 @731f5f9881 · a/rev-notifications-1111 @61a624dadb → montées dans le Wagon 3.1. Leurs audits sont rouverts (avenant 2) : la suite passera par un wagon ultérieur.
**Fenêtres créées par moi** : Revue 33 bis — notation (session_01UVC4Sso8ReQD1dKKaz8zws, 00:30Z, remplace la Revue 33 qui ne se réveillait plus) ; Wagon 3.1 (étiquette josan-wagon-1111) ; Correctifs G3 divers (étiquette josan-correctifs-1111, branche a/corr-g3-divers-1111) — d'autres chefs peuvent toucher les mêmes fichiers (i18n.js, styles/ma-app.js, material/logic.js) : conflit possible au wagon.
**Messages envoyés hors de mon groupe** : Lot C, Lot J, Lot B, Revues 08, 12, 38, 39, 41, 44, 49, 50 (une faute ou un paquet chacun, voir tableau).
**Tranché (pour information de Wilfrid)** — consigne AV8 envoyée 23:20-23:22Z à chaque fenêtre concernée (« tranche selon ta recommandation la plus prudente ») ; résultat à lire dans leurs rapports : fuhrpark n° 10, pts 2 et 7 (R18) · gemeinsam D1 KW gardée (A19) · ketten D-1, D-2 (R20) · koordination l. 12 « überfällig » (A21) · ln D1, D2, corr. 5 et 7 (R22) · ma-profil A6 (R23) · ma-einreichen H2 « Thema » (A25) · maHeute D1 « bis heute Abend » (A28), X3 check-in après minuit (Correctifs antraege) · maTeam D2 libellé à 7 jours (A30) · notation 4 points (A33) · notifications D1, D3, KV « Ablehnen après Bestätigen » (A34). Non envoyés, tranchés par prudence = ne rien changer : mitteilungen D1 (portail de l'ancien écran jamais monté, App.jsx:5810-5824), navigation D2 (pièces schale montées nulle part : gardées), ma-design H1 (couleurs d'avatars de la palette, tokens.js:27).
**AV13 relayé 00:28Z** (DECISIONS-1111.md) : ln n° 5 → R22 · fuhrpark n° 30 → R18 · n° 6, 7 → R23, R21 (+ n° 21 todo D1 NON ; koordination l. 14 → règle générale, AUS) · material n° 9, 34 → R27 (n° 12 « 0 € » : confirmation avant envoi, à coder), Correctifs G3 · n° 20 P082-3 → Revue 50 lib (AUS), R26 informée · notation W1, W2 → R33 (règle générale, AUS). Restent à dire à leur fenêtre quand elle rend son rapport : maTeam D1 (R30), ma-einreichen plafond du Vorschuss (règle générale : rien n'est ajouté tant que personne ne le recommande ; Lot B tient le fichier).
**POUR WILFRID** (gestes seulement) : aucun geste à ce jour dans le groupe 3. À venir quand les fichiers seront écrits et passés en staging par le coordinateur : migration ln « digital » (n° 5, R22), migration fuhrpark `sonder.fuehrerschein_pflegen` GF (n° 30, R18) ; interrupteurs AUS livrés à basculer un jour : P082-3 (lib), koordination l. 14, notation W1/W2 s'ils sont codés.
**Écarts de règle signalés** : audits 28 et 30 ont lancé un `git stash`/`pop` par erreur (pile vide, rien perdu). Audit 27 : commit intermédiaire f4ea3dc2ed rouge (tête 1f049a0078 verte).
