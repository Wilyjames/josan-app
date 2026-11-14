# AUDIT PAR LES ORDRES — passations M2/M3/M4-M5/M1-M3 et travail/chef-36…39 (A.mig, lecture seule)
Démarré 05:30Z. **Heure de fin visée : 07:00Z.** PROD = origin/coord/train-ecrans-5 @86cba9abef.
Sources (en cours) : passation/M2-chef-37, passation/M2-vers-M1 (42 fichiers), passation/M3, passation/M4-M5, passation/M1-M3, travail/chef-36 (GO-36, gel/balayage-62, gel/c15-13), travail/chef-37 (WAGONS.md, GO-EXPRESS-LN, express-ln/RESULTATS-chef37, suite-37/LISEZ-MOI), travail/chef-38 (ORDRE-38, REPARTITION-AUDIT-38-39, ENTREE-38, OUBLIES-REPARTITION, VISUEL-38), travail/chef-39 (PLAN-39, D11-TRI, D26-TRI).
Non lus comme sources d'ordres : les sorties de bancs et listes de lecteurs de chef-36/chef-37 (lecteurs-*, suite-*, rejeu-*, final-*, *-propres, moitie-*, full-*, gp-/sp-*, procedures-587, pglite-hors-340, nav-exclus) — ce sont des journaux de tests, pas des ordres.
Comptes : B (190 : 91 EN PROD, 99 PAS) et C (139 : 64 EN PROD, 75 PAS) faits ; paquet A (M2-vers-M1) en cours.

## Paquet B — chef-36, chef-37, chef-39 (190 lignes : 91 EN PROD, 99 PAS EN PROD)
PROD = origin/coord/train-ecrans-5 @86cba9abef. Train 38 posé en prod par le squash d1566eb86a de a/train38-1113 @945914d17c : « ANC38 » = commit ancêtre de 945914d17c, donc contenu en prod. Train 39 (a/train39-1113, a/train39b-1113 @536a7f2678) jamais posé (HALTE propriétaire 05:05Z) : non ancêtre de la prod.
Fichiers lus en entier : chef-36/GO-36.txt, chef-36/gel/balayage-62.txt, chef-36/gel/c15-13.txt, chef-37/WAGONS.md, chef-37/GO-EXPRESS-LN.txt, chef-37/express-ln/RESULTATS-chef37.txt, chef-37/suite-37/LISEZ-MOI.md, chef-39/PLAN-39.md, chef-39/D11-TRI.md, chef-39/D26-TRI.md.
COMPTES : 190 lignes — 91 EN PROD — 99 PAS EN PROD. (« conforme » = un ordre de NE PAS poser, respecté.)

| source (fichier:ligne) | date | qui | ce qui était demandé | statut | preuve |
|---|---|---|---|---|---|
| GO-36.txt:1-3 | 13.11 avant 03:58Z | coordinateur | GO du train 36 : poser la tête a/train36-1112 @ee18deeb2c | EN PROD | ee18deeb2c ancêtre de la prod (merge-base --is-ancestor OK) |
| GO-36.txt:4 | 13.11 avant 03:58Z | coordinateur | Poser les 5 migrations de la FILE-36 (431350, 431410, 431420, 432100, 432110) ; 431220 déjà en prod | EN PROD | supabase/migrations/20261112431350_m2_verlauf_lohn_verdeckt.sql, 20261112431410_verlauf_lohn_maske_anwenden_crlf.sql, 20261112431420_m2_dokumente_ketten_einmal_vorher.sql, 20261112432100_ln_ordre_umlauf_natur.sql, 20261112432110_ln_ordre_w6_porte_ln.sql, 20261112431220_m2_dokument_version_archivieren_ohne_warten.sql |
| GO-36.txt:5 | 13.11 avant 03:58Z | coordinateur | Wagons du 36 qui partent (dumps-raus, wocheArchivieren, KS-02, FZ-01, lohn-01, DOKU-01, ba-17, umlauf-natur-3, w9-zone, pile ln-ordre, ba-16, archivage 431220, SICHT-03c, SICHT-01, SICHT-03, lohn-02, ba-01 manifeste, import mort, express 431350, LnDossier, sombre, ba-13 B + LN, ketten 431420, 431410 v2, FAKTEN, kette.sh) | EN PROD | tous fusionnés dans ee18deeb2c, ancêtre de la prod ; migrations ci-dessus présentes |
| GO-36.txt:6 + WAGONS.md:61 | 13.11 | coordinateur | W9 (+①) et W11 sortent du 36, reviennent au 37 | EN PROD | 45e56e929a (W9 remis) et 4400d25a9a (W11 remis) ancêtres ; têtes 67a8f1ccff et af5d7aff74 ancêtres |
| GO-36.txt:6 + WAGONS.md:103 | 13.11 | coordinateur | km-kopfzahl sort du 36, revient au 37 (v2, via s-wagons37b) | EN PROD | src/modules/dispoteam/komm/kommRahmen.css:209 (.km-kopfzahl, color:var(--akzent-tinte) = v2) ; src/modules/dispoteam/komm/KommTeam.jsx:359 |
| GO-36.txt:6 + WAGONS.md:25,65,80 | 13.11 | coordinateur | ba-01 t03 (418420) sort du 36, revient au 37 en t03 v2 | PAS EN PROD | t03 v2 monté au 37 puis revert 7d49d3b0ba (« part au 38 ») ; 432200/432590 absentes des migrations de la prod ; branche origin/m1/ba-18-t03-v2-1113 @f70bdbf473 |
| GO-36.txt:6 + WAGONS.md:27,56 | 13.11 | coordinateur | arbeitsunfall (418460, 418640) sort du 36, revient au 37 avec numéros neufs | EN PROD | supabase/migrations/20261113432240_t01_arbeitsunfall_verbandbuch.sql, 20261113432250_fix_arbeitsunfall_01_foto_nur_verbandbuch.sql ; e843f51ae0 ancêtre |
| GO-36.txt:6 + WAGONS.md:101,151 | 13.11 | coordinateur | SICHT-02 (418650) et lohn-05 (431400) sortent du 36, reviennent au 37 (s-droits37) | EN PROD | supabase/migrations/20261112418650_m2_verlauf_antraege_wie_bildschirm.sql, 20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql ; 6a9f4dd36f ancêtre |
| GO-36.txt:6 + WAGONS.md:11,117 + PLAN-39.md:67,75,131 | 13.11 | coordinateur | smart-ki ×3 (420600, 420800) sort du 36, au 37 par s-ki37, puis au 39 (a2-durch-ki) | PAS EN PROD | 420600 absente des migrations ; « ja-ki-schalter » / « kiSchalter » absents de src ; s-ki37 @3af1091e43 non ancêtre ; monté seulement au 39 (dbdebc79b4, non ancêtre) ; branche origin/m2/a2-durch-ki-1113 |
| GO-36.txt:6 + WAGONS.md:62 | 13.11 | coordinateur | MaPlan sort du 36, revient au 37 | EN PROD | ce1f161557 (revert du revert) ancêtre ; src/modules/ma/MaPlan.jsx présent |
| GO-36.txt:6 + WAGONS.md:26,28,108 + PLAN-39.md:116 | 13.11 | coordinateur | T48 (418470) sort du 36, revient au 37 en T48 v2, puis au 39 (432760) | PAS EN PROD | 418470 et 432760 absentes ; 4231a7dce1 et 417d1ba4af non ancêtres ; branches origin/m1/ba-20-t48-v2-1113, origin/m3/t48-38-1113 |
| GO-36.txt:7-8 + balayage-62.txt:1-62 + c15-13.txt:1-13 | 13.11 avant 03:58Z | coordinateur | Rejeu complet sur la tête 36 avec les listes balayage-62 et c15-13 (75 bancs) | EN PROD | les 75 fichiers des deux listes existent dans l'arbre de la prod (contrôle ligne à ligne, 0 absent) ; tête ee18deeb2c ancêtre |
| GO-36.txt:9-16 + GO-EXPRESS-LN.txt:10 | 13.11 | audit | Rouges déclarés préexistants (audit-knopf-ohne-grund, audit-gesten-und-gardes ③, sceaux-morts ②, banc-vergleich ②, n486 ④, oeil-sol-propre, wortlaut-532 ⑪) à corriger | PAS EN PROD | encore rouges sur 5899d6dff3 (GO-EXPRESS-LN.txt:10) ; aucune branche de correction nommée dans les sources : jamais écrit |
| WAGONS.md:9,55 | 13.11 03:58Z | coordinateur | s-methode (outil) ACCEPTÉ et monté au 37 | EN PROD | 1f154915b2 et e62d14ff0b ancêtres |
| WAGONS.md:15,76,116,164 | 13.11 | coordinateur | s-wagons37a (Plansperre, abschluss-ln-box, 429860/429900/429950, 3 gardes AUS) monté au 37 | EN PROD | 588f00b69f ancêtre ; supabase/migrations/20261111429860_m2_n473_funktions_code_alte_schreibweisen.sql, 20261111429900_m2_plansperre_serveur.sql, 20261111429950_m2_plansperre_reste.sql |
| WAGONS.md:15,164 | 13.11 | coordinateur | permis TL/EL 431500 (v4 hors tête du 37, revert déclaré 7083743689) | EN PROD | arrivé par le 38 : supabase/migrations/20261113432600_m2_fuhrpark_fuehrerschein_tl_el_v4.sql ; 09a60ecfa3 ANC38 |
| WAGONS.md:21-23,59-61 | 13.11 | coordinateur | M3 W1 vitesse, W9 + ① contraste, W11 chat-cls montés au 37 | EN PROD | 0cf27a05be, b25cca7dfd, 67a8f1ccff, af5d7aff74 ancêtres |
| WAGONS.md:27,56 | 13.11 | coordinateur | ba-19 arbeitsunfall v2 (OUI M1) monté au 37 | EN PROD | e843f51ae0 ancêtre ; migrations 432240, 432250 présentes |
| WAGONS.md:29,66,73,107,151 | 13.11 | coordinateur | G20 refusé (432270 sans REVOKE) puis corrigé en FILE v5 et monté | EN PROD | 9e1c2b5e86 ancêtre ; supabase/migrations/20261113432270_g20_nk_zweite_meldung_ergaenzt.sql |
| WAGONS.md:30,98,151 | 13.11 04:31Z | propriétaire | T04 v2 (ba-12) au 37 ; chef-37 SEUL régénère drehbuch/BEWEIS/gate-sweep par l'outil officiel | EN PROD | d1b9158369 ancêtre ; supabase/migrations/20261113432230_t04_ma_nachtraeglich.sql ; régénération 41d45bb310 (Gate Sweep ERZEUGEN=1) ancêtre |
| WAGONS.md:31,114,167 | 13.11 | coordinateur | t06 (ba-13) revient dans la file, puis → 38 | EN PROD | 7f38fdf8fc ANC38 ; 7b6b62097c (train38 t06) ANC38 ; supabase/migrations/20261113432320_t06_urlaub_aenderung_garde.sql |
| WAGONS.md:32,114,167 | 13.11 | coordinateur | T02 (ba-13) revient dans la file, puis → 38 | EN PROD | 03f8b15442 ANC38 ; 77d1b1649e ANC38 ; supabase/migrations/20261113432330_fuhrpark_schaden_jedes_fahrzeug.sql |
| WAGONS.md:33-34,99,151,157 | 13.11 | coordinateur | ba-21 juge de la pièce (T05/T09) et T09 montés au 37 | EN PROD | 1d9eacaad1, 7b5ec4de38, 30ffa7dd36 ancêtres |
| WAGONS.md:33 + PLAN-39.md:35,63,124 | 13.11 | coordinateur | T05 (ba-21, part App.jsx) au 37 puis au 39 (D22) | PAS EN PROD | bed76aabdd et 2fc7d0d5d7 non ancêtres ; branche origin/m1/ba-21-T05-37-1113 |
| WAGONS.md:35,134 | 13.11 | coordinateur | T07 Bußgeld (432370) | EN PROD | 9e3b839ff1 ANC38 ; supabase/migrations/20261113432370_t07_lohnabzug_fuhrpark_schreibmatrix.sql |
| WAGONS.md:36,134 + PLAN-39.md:35,97,114 | 13.11 | coordinateur | T10 Kaution (37, puis V1 du 39) | PAS EN PROD | 9f2c7fae89 et 6d79a7e2e7 non ancêtres ; branche origin/m1/ba-22-T10-37-1113 |
| WAGONS.md:37,70,80 | 13.11 | coordinateur | T42 Anreise monté au 37 | EN PROD | edc16dc1b3 et 89a299742a ancêtres |
| WAGONS.md:38,100,151 | 13.11 | coordinateur | T51 Nachtrag-Tracker (oublié 35/36) monté au 37 | EN PROD | b65b8cf3cb et 263f5914c0 ancêtres |
| WAGONS.md:39,80 | 13.11 | coordinateur | T24 (oublié depuis le 35, 402170 → numéro neuf) monté au 37 | EN PROD | 28120c988c ancêtre ; supabase/migrations/20261113432310_t24_notification_upsert_gruppe.sql |
| WAGONS.md:40,70,80 | 13.11 | coordinateur | a2-modules (+ mineures) monté au 37 | EN PROD | 7a34054e35 et a84ff0137c ancêtres |
| WAGONS.md:169 | 13.11 08:15Z | coordinateur | mineures a2-modules @ebd47be25b → 38 | EN PROD | ebd47be25b ANC38 |
| WAGONS.md:41,70,80 | 13.11 | coordinateur | A2-sql 03-05 monté au 37 (+ a2-sql-fix) | EN PROD | 0bba6453ff et c8fb207d7a ancêtres ; migrations 432280, 432290 présentes |
| WAGONS.md:42,121,157 | 13.11 | coordinateur | A2-partiels (01 02 03 04 07 09) au 37, FAUTE-06 sort | EN PROD | 983d589c16 et 0aba61dbcb ancêtres |
| WAGONS.md:121,143,167 | 13.11 | coordinateur | A2-partiels FAUTE-06 (432300) → 38 | PAS EN PROD | 432300 absente ; contenu retiré par 983d589c16 ; aucune branche « 06 » au 38 : jamais remonté |
| WAGONS.md:43,122 | 13.11 | coordinateur | a2-durch au 37 ; a2-durch-fix reverté (9e0a040645) → 38 | EN PROD | f33b4ab399 ancêtre ; remis au 38 par 427a1caba3 (ANC38) ; 8c3519df77 ANC38 |
| WAGONS.md:44,70,80,90 | 13.11 | coordinateur | FAUTE-A2-droits-01 monté au 37 | EN PROD | 9995e282a6 ancêtre |
| WAGONS.md:167 | 13.11 07:48Z | coordinateur | A2-droits-03 → 38 | EN PROD | 6de0d330e1 ANC38 ; supabase/migrations/20261113432540_m2_verdienst_eigen_ohne_wirkung.sql |
| WAGONS.md:167 | 13.11 07:48Z | coordinateur | a2-droits mineures 02/04/05/06 → 38 | PAS EN PROD | branche origin/m2/a2-droits-min37-1113 @7b1149a1ea non ancêtre de la prod ni de 945914d17c |
| WAGONS.md:45,120,164 | 13.11 | coordinateur | A2-plan monté au 37 (432220), FAUTE-08 si à temps | EN PROD | 9fe82863a5 et f9e7818484 (FAUTE-08) ancêtres ; supabase/migrations/20261113432220_a2_arbzg_tag_befund_pause_teildienst.sql |
| WAGONS.md:120,141-142,167 | 13.11 | coordinateur / propriétaire | a2-plan FAUTE 14 → 38 ; FAUTE 09 attend le propriétaire | PAS EN PROD | branches origin/m2/a2-plan-14-1113 @117606bb42 et origin/m2/a2-plan-09-nacht-1113 @a51c55cd1f non ancêtres |
| WAGONS.md:47 | 13.11 03:55Z | audit | 73 sondes Chromium vers Google face au « 0 obligatoire » (règle headless-shell) | PAS EN PROD | aucune correction nommée dans les sources : jamais écrit |
| WAGONS.md:49-51,79 + GO-EXPRESS-LN.txt:1-6 | 13.11 04:10Z–07:22Z | coordinateur | Express LN papier prioritaire : poser a/express-ln-papier-1113 @5899d6dff3 (LN papier retiré du wagon 37a) | EN PROD | 5899d6dff3, 034a97c6f2 (m2/ln-papier-37-1113) ancêtres |
| GO-EXPRESS-LN.txt:2 | 13.11 07:22Z | coordinateur | NE PAS poser c97ac90542 ni 6f5be38c3b seuls | EN PROD | conforme : ils ne sont en prod que comme ancêtres de 5899d6dff3 (posée) |
| GO-EXPRESS-LN.txt:13 | 13.11 07:22Z | coordinateur | Après la pose : allumer ln:vorbereitet_nur_auf_wunsch (staging → sonde → prod) | PAS EN PROD | état d'interrupteur non lisible dans le dépôt ; clé absente de docs/schalter/ETAT-CIBLE.json ; aucune preuve |
| GO-EXPRESS-LN.txt:13 + WAGONS.md:160 | 13.11 07:45Z | coordinateur | Merger la prod express dans a/train37-1113 | EN PROD | 849bd1de1e ancêtre |
| RESULTATS-chef37.txt:16-17,20 + GO-EXPRESS-LN.txt:11 | 13.11 05:35Z | audit | Rouges neufs de l'express (leser-anker-poser ⑬, v10.loi ③c, w2-datenschicht P04) à corriger | EN PROD | corrigés par 6f5be38c3b et 5899d6dff3, ancêtres |
| RESULTATS-chef37.txt:7,10,12-13,15 | 13.11 04:55Z–05:12Z | coordinateur | À rejouer : m03, m04, moitie-0-fin (lots 2 à 5) | EN PROD | rejeux faits (RESULTATS:14,16) puis remplacés par la suite entière sur 5899d6dff3 (RESULTATS:21-28), tête posée, ancêtre |
| WAGONS.md:57,69 | 13.11 | coordinateur | T15 ba-24 monté au 37 | EN PROD | 089c43b328 ancêtre |
| WAGONS.md:58,69 | 13.11 | coordinateur | T19 M3 (document) monté au 37 | EN PROD | fc5181f2ba ancêtre |
| WAGONS.md:12,62 | 13.11 | coordinateur | s-maplan37 monté au 37 | EN PROD | d7075a634c ancêtre |
| WAGONS.md:19,63 | 13.11 | coordinateur | s-secu37 (+ banc ⑤) monté au 37 | EN PROD | b391b37838 ancêtre |
| WAGONS.md:71 | 13.11 06:28Z | coordinateur | T38/R16 (a) monté au 37 | EN PROD | 11e63b0cb1 ancêtre ; supabase/migrations/20261113432340_t38r16_klassen_system_und_reprise.sql |
| WAGONS.md:74,80 | 13.11 | propriétaire | 030100 passe en « jamais » (règle du propriétaire) | EN PROD | commit 7d71e22b10 « 030100 passe en jamais » ancêtre |
| WAGONS.md:70,80 | 13.11 | coordinateur | T22 ba-24 monté au 37 | EN PROD | d733536472 ancêtre |
| WAGONS.md:70,80 + journal prod | 13.11 | coordinateur | T33 M3.tuto37 monté au 37 (reverté f76f1b17ca, part au 38) | EN PROD | remis au 38 par 0eada152e2 (ANC38) ; e8248a5b8e ancêtre |
| WAGONS.md:70,80 | 13.11 | coordinateur | T34 M3.metier37 monté au 37 | EN PROD | 3ea5badb9f ancêtre |
| WAGONS.md:70,80 | 13.11 | coordinateur | T45 M3.metier37 @c87c1ca2e8 monté au 37 | EN PROD | c87c1ca2e8 ancêtre |
| WAGONS.md:169 | 13.11 08:13Z | coordinateur | T45 e7ad8b75dc : NE PAS LIVRER | PAS EN PROD | conforme : e7ad8b75dc non ancêtre de la prod |
| WAGONS.md:80 | 13.11 | coordinateur | T46 (tutoriel 21/21) monté au 37 | EN PROD | c936d7721f ancêtre |
| WAGONS.md:80 | 13.11 | coordinateur | M3-L08 ma-l-03 monté au 37 | EN PROD | 459b486029 ancêtre |
| WAGONS.md:70,90,164 | 13.11 | coordinateur | M3-L06 Josan G1–G8 + 431320 (OUI A.mig) monté au 37 | EN PROD | 794f8a36e6 et d7e6df3295 ancêtres ; supabase/migrations/20261112431320_josan_gedaechtnis.sql |
| WAGONS.md:70,90 | 13.11 | coordinateur | a2-gestes (banc 04 rouge sous AUS, accord M1) monté au 37 | EN PROD | 9300887d15 ancêtre |
| journal prod (WAGONS.md:90) | 13.11 15:43Z | coordinateur | A2-gestes-03 sort du 37 (effd087590), part au 38 | EN PROD | revenu au 38 par 0dc5ae586f (ANC38) |
| journal prod (WAGONS.md:80) | 13.11 09:36Z | coordinateur | A2-ma-07 sort du 37 (4915668ef9), part au 38 | EN PROD | revenu par 701114bed2 / c17e36b6f5 ; branche origin/m1/a2-ma-07-38-1113 ANC38 |
| WAGONS.md:81,164 | 13.11 07:30Z–08:15Z | coordinateur | Migrations neuves du 37 conformes à FILE-37 v5/v7 (432240, 432250, 431100, 431110, 431120, 432340, 432310, 431320, 432280, 432290, 432200…) | EN PROD | toutes présentes sauf 432200 (t03 v2, voir ligne t03) : 20261112431100_m2_t38_r9_re_nur_mit_ln.sql, 20261112431110_m2_t38_r10_audit_kette.sql, 20261112431120_m2_t38_r16_pruefer_zugang.sql … |
| WAGONS.md:95,151 | 13.11 | coordinateur | T35 (bouton PDF) monté au 37 | EN PROD | 3767d5a0e4 ancêtre |
| WAGONS.md:96,151 | 13.11 | coordinateur | T39 monté au 37 | EN PROD | 58f7132906 ancêtre |
| WAGONS.md:97,151 | 13.11 | coordinateur | M3-L09 aup-uk-03 monté au 37 | EN PROD | f263457763 ancêtre |
| WAGONS.md:102,151 | 13.11 | coordinateur | s-chat37 « Quelle fehlt » monté au 37 | EN PROD | 2b4ef7e3d4 ancêtre |
| WAGONS.md:14,104,151 | 13.11 | coordinateur | s-lib37 (01c) monté au 37 | EN PROD | 30551c3e8f ancêtre |
| WAGONS.md:104,166 | 13.11 | coordinateur | s-lib37 A2' @a83815d7d6 attendu avant le gel | EN PROD | a83815d7d6 ANC38 |
| WAGONS.md:105,151 | 13.11 | coordinateur | s-rouges37 monté au 37 | EN PROD | 9c6995d749 ancêtre |
| WAGONS.md:106,153,167 | 13.11 | coordinateur | s-noms37 BLOQUÉ (réécrit 6 ORAKEL-*.json, interdit) → 38 | EN PROD | aaba581c00 et 1f6aa2c056 ancêtres de la prod |
| WAGONS.md:103,153,166 | 13.11 | coordinateur | s-wagons37b (T40, décor) revient SANS T18 | PAS EN PROD | c73b739f6a et ca94bc5303 non ancêtres ; décor 8c4f105351 et T40 584d72310f non ancêtres ; branche origin/m2/s-wagons37b-1113 |
| WAGONS.md:153,155,167 | 13.11 07:33Z | coordinateur | T18 sauvegardes (401800/401810/401820) → 38 | EN PROD | a6b26dd29c ANC38 ; supabase/migrations/20261113432690_t18_sicherung_taeglich_und_aussen.sql, 20261113432700_t18_sicherung_robot.sql, 20261113432710_t18_sicherung_export_scheiben.sql |
| WAGONS.md:144,167 + PLAN-39.md:102,161 | 13.11 | coordinateur | verw-c sorti du 37, au 38 avec une date, puis au 39 | PAS EN PROD | 5963b21cbd non ancêtre ; branches origin/m2/verw-c-38-1113, origin/m2/verw-c-konflikt-1112 |
| WAGONS.md:151 | 13.11 07:58Z | coordinateur | s-droits37 (418650 v3, 431400) et rechte-rt monté au 37 | EN PROD | 6a9f4dd36f et ef3eca30b4 ancêtres |
| WAGONS.md:101 | 13.11 | coordinateur | 431410 attend OUI M1 | EN PROD | supabase/migrations/20261112431410_verlauf_lohn_maske_anwenden_crlf.sql |
| WAGONS.md:154 | 13.11 07:58Z | coordinateur | Registre au gel : c-eventlog ⑤ 94 → 97, gardes neuves en AUS dans ETAT-CIBLE | EN PROD | 656f5a40ce (tête 37) ancêtre ; registre à 97 au 37 (commit e41b712a2a « c-eventlog-stand ⑤ 97 → 99 » sur a/train37-1113 @656f5a40ce) ; gardes AUS de 588f00b69f dans docs/schalter/ETAT-CIBLE.json |
| WAGONS.md:157 | 13.11 07:40Z | coordinateur | M3-L10 W10-glocke monté au 37 | EN PROD | 7f9a9c3ca1 ancêtre |
| WAGONS.md:158 | 13.11 07:36Z | coordinateur | Fiche lohn:bestaetigt_ein_richter : s-lohn04 écrit LA fiche, wagon fiche à part avec preuve C6 | EN PROD | 1a0ad48e04 (wagon C6) ANC38 ; src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js:7 |
| WAGONS.md:13,118,166-167 + PLAN-39.md:33 | 13.11 | coordinateur | s-lohn04 (lohn-04, fzteam2, Q6, ba-03/03b, É1, lot 1 420700/431250/431260) → 38 puis D15 au 39 | PAS EN PROD | 420700, 431250, 431260 absentes ; 63369b1187 et f9d96557a6 non ancêtres ; branches origin/m2/s-lohn04-1113, origin/m2/s-lohn04-paie-1113 |
| WAGONS.md:161,169 | 13.11 07:45Z | propriétaire / coordinateur | T50 regex gate-sweep → 38, mesurer les portes reclassées avant de fondre | EN PROD | m3/t50-38-1113 @24e8426128 ANC38 (merge f21cd3a5e1) ; scripts/v10/gardes/gate-sweep.mjs:247 |
| WAGONS.md:164 | 13.11 08:15Z | coordinateur | W2-VITESSE ba-17, W3 Team, koepfe-p1 (432390, 432400) montés | EN PROD | 5c62902551, 70f74bacff, fd013a7799 ancêtres ; supabase/migrations/20261113432390_m2_dokumente_kopf_beteiligt_spalte.sql, 20261113432400_m3_koepfe_p1_schluessel_lesen_v2.sql |
| WAGONS.md:165,168 | 13.11 08:13Z | coordinateur | Build > 140 assets : monter m2/t34-a-assets-37-1113 @469779fc57 ; T45 et T51 restent | EN PROD | 469779fc57 ancêtre |
| WAGONS.md:24,113,166 | 13.11 | coordinateur | uk-06/07 option (b) | EN PROD | b7925f6002 ANC38 |
| WAGONS.md:115 | 13.11 | coordinateur | T47 / W2 FZ férié | EN PROD | 5c62902551 ancêtre |
| WAGONS.md:123,169 | 13.11 | coordinateur | a2-ma : au 37 ; ajout @11ea25aa2a → 38 | PAS EN PROD | 51a14a08dc ancêtre (part du 37) ; l'ajout 11ea25aa2a non ancêtre, porté seulement par origin/a/train39-1113 et origin/m1/a2-ma-fix-1113 |
| WAGONS.md:124 | 13.11 | audit | a2-outils : 3 MAJEUR, 4 rouges à rendre vert | EN PROD | 7f9ff66278 ancêtre |
| WAGONS.md:125,167 | 13.11 | audit | a3-sql (432410) ; A3-lib-07/09 → 38 | PAS EN PROD | 432410 absente ; a3-lib monté seulement au 39 (d09782d982 non ancêtre) ; branche origin/m1/a3-lib-38-1113 |
| WAGONS.md:126,166 | 13.11 | coordinateur | T28 (2 rouges neufs, épingles) | PAS EN PROD | branches origin/m3/t28-37-1113 @c8d52e866e, origin/m3/t28-38-1113, origin/m3/t28-39-1114 non ancêtres |
| WAGONS.md:127 + PLAN-39.md:151,180,183 | 13.11 | coordinateur | T31 / T32 (jeton App.jsx, a11y) | PAS EN PROD | 6853ede4cd et 1a31f73280 non ancêtres ; branches origin/m3/t31-39-1113, origin/m3/t31-t32-reste-38-1113 |
| WAGONS.md:128,170 | 13.11 08:22Z | coordinateur | T36 W1 + T6-03 → 38 (6 rouges neufs) | PAS EN PROD | 9229fcb370 et 0f3af77350 non ancêtres ; branche origin/m3/t36-w1-37-1113 |
| WAGONS.md:145,169 | 13.11 | coordinateur | T36 W2 MonatView → 38 | PAS EN PROD | branches origin/m3/t36-w2-37-1113-wip, origin/m3/t36-w2-38-1113-wip non ancêtres |
| WAGONS.md:129,167 + PLAN-39.md:126,178 | 13.11 | coordinateur | M3-L07 Josan G3 → 38, puis au 39 (josan.antrag_arten) | PAS EN PROD | b64c525deb et df757e4e47 non ancêtres ; « josan.antrag_arten » absent de src ; branche origin/m3/josan-g3-38-1113 |
| WAGONS.md:131 | 13.11 | coordinateur | M3-L11 W3 Team | EN PROD | 70f74bacff ancêtre |
| WAGONS.md:135 | 13.11 | coordinateur | file:* et state:fileindex des 15 Dispo (après 431440) | EN PROD | supabase/migrations/20261113432770_app_state_fileindex_dispo_eng.sql ; 6458671bc8 ANC38 |
| WAGONS.md:136,167 | 13.11 | coordinateur | perf b1 ⑥ (431160) → 38 | EN PROD | 52baf46a16 ANC38 ; supabase/migrations/20261113432580_m2_ma_zellen_index.sql |
| WAGONS.md:146 | 13.11 | coordinateur | M3-L13 LN papier phase 3 (lnp3), express n° 2 après le gel | EN PROD | pose n°9 6cbe40f20c (lnp3) ancêtre ; src/__tests__/hotfix-ln-papier-3-1113/ln-papier-box-default.test.js présent |
| WAGONS.md:147,167 + PLAN-39.md:72 | 13.11 | coordinateur | koepfe P2 jamais accepté, puis PRIS au 39 (réécrit sur 432400, numéro neuf) | PAS EN PROD | aucune migration neuve koepfe P2 ; branche origin/m2/koepfe-direkt-1112 @01aaed3445 non ancêtre |
| WAGONS.md:120,167 | 13.11 | coordinateur | a2-plan 08 (tête f9e7818484) → 38 si non fini | EN PROD | origin/m2/a2-plan-08-1113 @f9e7818484 ancêtre |
| LISEZ-MOI.md:1-33 | 13.11 ~08:45Z–09:05Z | coordinateur | Suite 37 sur tête gelée 5d19e0c919 puis b003a4f881 (fusion hotfix da87c48200), parts réparties (M3 prend 2 parts, ordre M1) | EN PROD | 5d19e0c919, b003a4f881, da87c48200, 89ccf69722 ancêtres |
| PLAN-39.md:1-14 | 13.11 19:30Z–19:36Z | coordinateur (ordre M4) | Train 39 (audit trains 1–37) : vagues V1–V5, gel, pose | PAS EN PROD | a/train39-1113 et a/train39b-1113 @536a7f2678 non ancêtres ; HALTE propriétaire (PLAN-39.md:186) |
| PLAN-39.md:5 | 13.11 19:36Z | coordinateur | Règle du 39 : 030100 reste hors prod | EN PROD | conforme : 030100 en « jamais » (7d71e22b10 ancêtre) ; aucune migration 2026111x030100 |
| PLAN-39.md:5,67,75 | 13.11 19:36Z | coordinateur | smart.kein_modell et smart.auftragsbuch_server restent éteints / interdits | EN PROD | conforme : smart-ki-36 non posé ; seuls des bancs citent ces clés (src/__tests__/smart-mass/_messen.js:45) |
| PLAN-39.md:19,94,99,120,143,159,182-183 | 13.11–14.11 | coordinateur | D1 lohn-mineurs (7 clés lohn:* AUS, L-D7) en V2, montage D1 → D13 → D14 | PAS EN PROD | « lohn:mineurs_0711 » absent de src ; 734d02c181 non ancêtre ; branches origin/coord/lohn-mineurs, origin/m3/d1-lohn-mineurs-39-1113 |
| PLAN-39.md:94,98 | 13.11 20:30Z | coordinateur / M4 | lohn:urlaub_anteilig LAISSÉ (contredit le refus du propriétaire du 11.11) | PAS EN PROD | conforme : « lohn:urlaub_anteilig » absent de src |
| PLAN-39.md:20,64 | 13.11 | coordinateur | D2 restes paie : monter le banc témoin seul (E6 d'abord) | PAS EN PROD | f9f40c20b9 non ancêtre ; branche origin/m3/d2-temoin-39-1113 |
| PLAN-39.md:46,64 | 13.11 19:47Z | propriétaire (via M4) | E6 Wortlaut L-M5 à acter avant D2 | PAS EN PROD | « L-M5 » absent de src et supabase ; acte non trouvé dans la prod : jamais écrit |
| PLAN-39.md:21,103,105,111-112,115,122,142,181 | 13.11–14.11 | coordinateur / M4 | D3 R3 koord / T1 (432920, porte e18_01, option A) | PAS EN PROD | 432920 absente ; « koordination:aufgaben_garde » et « e18_01 » absents ; d1daac97e4 non ancêtre ; branche origin/m2/s-koord-d3-39-1113 |
| PLAN-39.md:22,101,134 | 13.11 22:47Z | coordinateur | D4 rueckzahlung-garde (432930) monté au 39 ; acte c-eventlog au gel | PAS EN PROD | 432930 absente ; « rueckzahlung_genehmigt » absent ; 029217a44e non ancêtre ; branches origin/coord/rueckzahlung-garde, origin/m2/a2-droits-d4-39-1113 |
| PLAN-39.md:23,87,92,137,147,153,175 | 13.11–14.11 | coordinateur | D5 ma-erreichbarkeit client (clé mae:client, 432940/432950) | PAS EN PROD | 432940, 432950 absentes ; « mae:client » absent ; ae60ad8765 et 609e693108 non ancêtres ; branche origin/m1/ba-22-d5-39-1113 |
| PLAN-39.md:24,184 | 13.11–14.11 04:17Z | M4 | D6 R7 ist-maid : outil de données, staging puis prod (D6 OUI au 39) | PAS EN PROD | action de données hors train : aucune preuve dans le dépôt ; branches origin/m2/a2-droits-d6-1113, origin/m2/a2-droits-d6app-1114 non ancêtres (outil coord/ist-maid-r7 ancêtre, mais l'action n'est pas prouvable) |
| PLAN-39.md:25,64 | 13.11 19:47Z | coordinateur | D7 aktueller_mitarbeiter_id : rien à coder (migration posée) | EN PROD | supabase/migrations/20261105010100_audit_e3_fahrzeuge_aktueller_ma.sql |
| PLAN-39.md:26,64 | 13.11 19:47Z | M4 | D8 bascule zuweisungen → schicht_zeilen : hors train, plan écrit d'abord | PAS EN PROD | jamais écrit |
| PLAN-39.md:27,96,114 | 13.11 21:40Z | coordinateur | D9 Kosten/Erlös je MA-Stunde monté en V1 | PAS EN PROD | fce614a889 non ancêtre ; branche origin/m1/ba-18-d7-d9-1113 |
| PLAN-39.md:28,88,114 | 13.11 21:40Z | coordinateur | D10 MaStundenV5 : monter le banc de couverture seul | PAS EN PROD | 0a613eb054 non ancêtre ; branche origin/m1/d10-stunden-v5-1113 |
| PLAN-39.md:29,95,114 + D11-TRI.md:3-20 | 13.11 20:05Z–21:40Z | coordinateur | D11 mineurs acceptés : 7 reprises (m-l, faul n-2, K2 ⑥, ANC1 m-4, m-k, ln-ml1 anonymisé, ANC1 delta 3) + css m2, montés en V1 | PAS EN PROD | « kennungsId » et « schale-abmelden » absents de src ; 95dd62a6b1 non ancêtre ; branche origin/m2/d11-39-1113 |
| D11-TRI.md:13,21 + PLAN-39.md:29,64,80 | 13.11 | coordinateur / M4 | ZF-m1/m2/m3/m5 : reprise à la main en V2 ; ZF-m4 LAISSÉ si couvert | PAS EN PROD | 0c36c52dd et e1666797f non ancêtres ; branche origin/coord/zf-mineurs ; 20261107157500 absente (ZF-m4 laissé, conforme) |
| D11-TRI.md:14 | 13.11 | audit | ln-ml1 : commentaire de logic.js nomme une personne réelle, à anonymiser à la reprise | PAS EN PROD | e01336bfb non ancêtre ; reprise anonymisée seulement sur origin/m2/d11-39-1113 |
| D11-TRI.md:14-15 | 13.11 | coordinateur | Ne PAS prendre ae0b02b8f (régénère JOUBAR + drehbuch) ni 8697fab75 (fait reculer sw.js) | PAS EN PROD | conforme : ae0b02b8f et 8697fab75 non ancêtres |
| PLAN-39.md:30 | 13.11 | coordinateur | D12 rouges-charge : vérification seulement | EN PROD | origin/m2/charge-rouges-1112 @ec373afffa ancêtre (fusion 19041a205e) |
| PLAN-39.md:31,117,143,162-164 | 13.11–14.11 | M4 | D13 décisions Lohn A–G (7 clés lohn:entscheide_1111_* éteintes) | PAS EN PROD | « lohn:entscheide_1111 » absent ; 0ba8eece21 non ancêtre ; branche origin/m2/lohn-entscheide-1111 |
| PLAN-39.md:32,159-160,170,183-185 | 13.11–14.11 | M4 | D14 l-audit-lohn 1/2/3 (3 clés AUS) + L-D7 v2 (433000) | PAS EN PROD | 433000 absente ; « lohn:lnw_zuschlaege_wie_paie » absent ; 649e5ef7a2 et 11e86fb780 non ancêtres ; branche origin/m4/r-paie-d14-39-1113 |
| PLAN-39.md:32 | 13.11 | audit | dates.js : 2 clés pour la même idée (lohn:minuten_seit_basis_berlin et VITE_DATUM_STRENG) à unifier | PAS EN PROD | src/lib/dates.js:719 ne lit que VITE_DATUM_STRENG ; unification jamais écrite |
| PLAN-39.md:33,107,110,113,176,181 | 13.11–14.11 | coordinateur / M4 | D15 reste s-lohn04 / ba-03 / paie 3 (borne 140 tenue, squash) | PAS EN PROD | f9d96557a6 et 5617f5c754 non ancêtres ; branches origin/m2/s-lohn04-1113, origin/m2/s-lohn04-paie-1113 |
| PLAN-39.md:34 | 13.11 | coordinateur | D21 a2-partiels-mineures = DOUBLON (fautes 12–36 déjà au 38 par a2-durch) | EN PROD | e62d3e954e (FAUTE-A2-partiels-12) et 8c3519df77 ANC38 ; src/__tests__/m2-a2-durch-1113/ présent |
| PLAN-39.md:34,64,85,100,132 | 13.11 | M4 | A2-ma-19 sous AUS zeiten:ist_offen_bis_antwort + 2 épingles, au 39 | PAS EN PROD | « zeiten:ist_offen_bis_antwort » absent ; 83b62c0d26 non ancêtre ; branche origin/m1/a2-ma-fix-1113 |
| PLAN-39.md:36,89,114 | 13.11 21:40Z | coordinateur | D23 ba-05 w2 (K-01, R-02) monté en V1 | PAS EN PROD | 691d7122d9 non ancêtre ; branche origin/m3/ba05-w2-38-1113 |
| PLAN-39.md:36,89 | 13.11 | coordinateur | ba-05-material : déjà remplacé, reste l'ALLUMAGE de 3 clés (M4) | PAS EN PROD | migrations 429310/429410/429420 présentes, mais l'allumage n'est pas prouvable dans le dépôt |
| PLAN-39.md:37,93 | 13.11 20:21Z | coordinateur | D24 lot j (jeton App.jsx) rendu | PAS EN PROD | cbc4410971 non ancêtre ; branche origin/m2/lot-j-39-1113 |
| PLAN-39.md:37,64,114 | 13.11 19:47Z | M4 | T01 hors ligne PRIS sans la photo (FAUTE-ARBEITSUNFALL-01 gagne) | PAS EN PROD | « josan:arbeitsunfall:warten » absent ; 3023b2b2ae non ancêtre ; branche origin/m3/t01-warteschlange-38-1113 |
| PLAN-39.md:38,114 | 13.11 21:40Z | coordinateur | D25 ba-06 aup-uk/dt-01 + B3 monté en V1 | PAS EN PROD | 59dc6c7b3d non ancêtre ; branche origin/m3/ba06-b3-38-1113 |
| PLAN-39.md:39 | 13.11 | coordinateur | D26 s-flotte 422000/422200 DÉJÀ REMPLACÉ (lot J 109000/109100 + 422400) | EN PROD | supabase/migrations/20261111109000_geld_sicht_rechte.sql, 20261111109100_geld_sicht_schalter.sql, 20261111422400_s_flotte_miete_kaution_stand_geld_sicht_greffe.sql |
| PLAN-39.md:39 | 13.11 | coordinateur | D26 : reste l'ALLUMAGE geld_sicht.material (M4) | PAS EN PROD | allumage non prouvable dans le dépôt (clé citée seulement par src/__tests__/lot-j-geld-sicht/geld-sicht-client.test.js:35) |
| PLAN-39.md:39,56,66 | 13.11 | coordinateur | D26 SQL anciens : 429920, 429943, 428600, 404700, 421910–421960, 303000, 426100, 431200 W1 avec numéros neufs > 432910 | PAS EN PROD | aucune de ces migrations ni de numéro neuf correspondant dans supabase/migrations : jamais écrit |
| PLAN-39.md:39,80 | 13.11 | coordinateur | Retrait déclaré : 429910, 429880, 431370 | PAS EN PROD | conforme : absentes de supabase/migrations |
| PLAN-39.md:40 + D26-TRI.md:11 + PLAN-39.md:64,98,181 | 13.11 | coordinateur / M4 | fix-verw-2 PRENDRE sans AV-02 ni AV-21 ; reste AV-08/16/19/20/22/23 + banc AD-4 | PAS EN PROD | bfbfabd15b et f2213a7a23 non ancêtres ; branches origin/m2/fix-verw-2-1111, origin/m3/fix-verw-2-reste-39-1113 |
| PLAN-39.md:182 | 14.11 03:58Z | coordinateur | wagon 16 (lnp3 AV-12) monté en squash au 39 | PAS EN PROD | 3238ef5132 non ancêtre ; « av12 » absent comme clé (seule occurrence dans src/lib/logo.js, image) |
| D26-TRI.md:9 + PLAN-39.md:40,115,118,127,139-140,181 | 13.11 | coordinateur / M4 | l-audit-mix PRENDRE (V4) : 14 fautes de lib, F-01/F-02 sous flotte:fuelwk_treffpunkt | PAS EN PROD | « flotte:fuelwk_treffpunkt » absent ; d2c7aba6e7 et 5a4ef097dc non ancêtres ; branches origin/a/l-audit-mix-1111, origin/m2/l-audit-mix-39-1113 |
| D26-TRI.md:10 + PLAN-39.md:40,145,152,179 | 13.11 | coordinateur / M4 | l-revue-b PRENDRE (V4) après relecture src/lib, clé dokumente:schon_unterwegs_streng | PAS EN PROD | « schon_unterwegs_streng » / « schonUnterwegsStreng » absents ; 4751b27e6e et 9a17bb3528 non ancêtres ; branches origin/a/l-revue-b-1111, origin/m2/l-revue-b-39-1113 |
| D26-TRI.md:12 + PLAN-39.md:40,98,138,174,184 | 13.11–14.11 | coordinateur / M4 | ba-01-ma-propre PRENDRE (V4) depuis « propre » ; patch App.jsx V-18/19 à part | PAS EN PROD | d6037fbe43, c59c229e75, 99e7663909 non ancêtres ; branche origin/m1/ba-01-ma-propre-1112 |
| D26-TRI.md:8 + PLAN-39.md:64,77,129 | 13.11 | M4 | mod-tutorial : base du tutoriel 13 chapitres, monté en squash au 39 | PAS EN PROD | aa7ba1d191 et 9e0d3a17ff non ancêtres ; branches origin/a/mod-tutorial-1111, origin/m3/tutorial-13-39-1113 |
| PLAN-39.md:129 | 13.11 22:30Z | audit | Restes tutoriel : seiten.js non revu, scripts/tutorial/texte.mjs cassé | PAS EN PROD | jamais écrit |
| PLAN-39.md:41 | 13.11 | M4 | E1 idle_in_transaction_session_timeout 60 s (20261103180395) | PAS EN PROD | 20261103180395 absente : jamais écrit en prod |
| PLAN-39.md:42 | 13.11 | M4 | E2 admin-accounts avec vérification du jeton : redéploiement staging puis prod | PAS EN PROD | redéploiement non prouvable dans le dépôt : aucune preuve |
| PLAN-39.md:43 | 13.11 | M4 | E3 staging : août 2026 geschlossen hors KV, miroir Stammdaten | PAS EN PROD | staging seulement par définition |
| PLAN-39.md:44 | 13.11 | M4 | E4 paie : réalignement des paramètres par l'app, jamais SQL | PAS EN PROD | jamais écrit |
| PLAN-39.md:45 | 13.11 | coordinateur | E5 patchs ag-E3, 98 ancres anc64-train21, h2-ca85 : à classer | PAS EN PROD | jamais écrit |
| PLAN-39.md:47,145,149,171,177,181 | 13.11–14.11 | M4 | E7 migrations pré-train 1 (14 à reprendre, 432980, c15-e21 voie a) | PAS EN PROD | 432980 absente ; e23f67e465 et b6f33ab042 non ancêtres ; branche origin/m1/e7-qcm-1113 |
| PLAN-39.md:48 | 13.11 | coordinateur | a2m 439901–439904 = DOUBLON, renumérotées 432800–432830 au 38 | EN PROD | supabase/migrations/20261113432800_a2m_buero_tag_storniert.sql … 20261113432830_a2m_notification_upsert.sql |
| PLAN-39.md:50,144 | 13.11 23:28Z | M4 | 432670 hotfix Tank Anfrage | EN PROD | supabase/migrations/20261113432670_hotfix_tank_anfrage_korrektur.sql ; pose n°3 dcbc08928a ancêtre |
| PLAN-39.md:51 | 13.11 | coordinateur | 432620 / gf38 L5–L6 écran ArbZG-Regelung seulement si pas au 38 | EN PROD | interrupteur posé en prod n°9 : supabase/migrations/20261113432680_hotfix_arbzg_regelung_schalter.sql ; 86cba9abef |
| PLAN-39.md:184 | 14.11 04:30Z | M4 | gf38 L1–L5 + W3 (oubli du 38) montés au 39 ; L6 roles.js | PAS EN PROD | 5839139f7c et 495ece9540 non ancêtres ; branche origin/m3/t36-w3-38-1113 |
| PLAN-39.md:60 | 13.11 | audit | Porte c15 e42_40 AUS : session de compte désactivé lit encore 39 clés et 29 RPC — décision M4 | PAS EN PROD | aucune correction nommée : jamais écrit |
| PLAN-39.md:63,82,91,98 | 13.11 19:47Z | M4 | File du jeton App.jsx du 39 (lot j → A2-ma-19 → css m2 → T05 → D5 → design-stamm5-refus → T36 W3 → a3-lib → ba-01-ma V-18/19) | PAS EN PROD | aucun de ces wagons n'est ancêtre de la prod (voir lignes) |
| PLAN-39.md:72 | 13.11 19:51Z | M4 | koepfe P2 + koepfe-direkt (431370) PRIS, réécrits sur 432400 | PAS EN PROD | voir ligne koepfe P2 ; origin/m2/koepfe-direkt-1112 non ancêtre |
| PLAN-39.md:73 | 13.11 19:51Z | propriétaire | AD-4 prorata LAISSÉ (refus écrit du propriétaire 11.11) ; contrôle « rien en prod ne proratise » | PAS EN PROD | conforme : origin/m2/verwaltung-ad4-prorata-1111 @825dde3edb non ancêtre |
| PLAN-39.md:74 | 13.11 19:51Z | M4 | l-perf PRIS après le hotfix perf index, mesuré | PAS EN PROD | origin/a/l-perf-1111 @3fadf21efd non ancêtre |
| PLAN-39.md:76,156,162,178 | 13.11–14.11 | M4 | design-stamm5-refus PRIS (jeton App.jsx + contrôle visuel) | PAS EN PROD | 568eb9e620 et e516739152 non ancêtres ; branches origin/m2/design-stamm5-refus-1112, origin/m3/design-stamm5-39-1113 |
| PLAN-39.md:78 | 13.11 19:51Z | M4 | zero-g38 PDF (429880), 431360, 20261108990000 : PRIS seulement si apport absent | PAS EN PROD | absentes de supabase/migrations ; branche origin/m2/zero-g38-pdf-1111 |
| PLAN-39.md:79 | 13.11 19:58Z | propriétaire | La vidéo : arrêtée, définitif | PAS EN PROD | conforme : décision définitive du propriétaire, rien à poser |
| PLAN-39.md:80 | 13.11 19:51Z | M4 | LAISSÉS définitifs : 030100, ketten-einmal, T45 (suite), k3/deploy-t27, R1 unterkunft, kvs:lohnsaetze, Q1/Q4, s-lib37-waise-brouillon, ZF-m4 | PAS EN PROD | conforme : décision de ne pas poser |
| PLAN-39.md:81,119,121,185 | 13.11–14.11 | M3 / coordinateur | T40 étape 5 (edge ks-schaetz-waechter jamais déployée, AUS) | PAS EN PROD | 8ec68e07c9, b7b9c5ef02, 7600c78db4 non ancêtres ; branche origin/m3/t40-e5-39-1113 |
| PLAN-39.md:81,108,172 | 13.11–14.11 01:25Z | coordinateur | T36 W3 (komm:nur_eigene_nachrichten AUS) monté au 39 | PAS EN PROD | « komm:nur_eigene_nachrichten » absent ; 92e169d8d7 non ancêtre ; branche origin/m3/t36-w3-38-1113 |
| PLAN-39.md:81,150,155 | 13.11 23:58Z | coordinateur | lot H reste F-S5 monté au 39 | PAS EN PROD | 05f0bcf73b non ancêtre ; branche origin/m3/lot-h-reste-39-1113 |
| PLAN-39.md:103 | 13.11 20:45Z | M4 | sans-npx @cbbd44f3b8 → 39 V1 | PAS EN PROD | cbbd44f3b8 non ancêtre ; branche origin/m1/sans-npx-1113 |
| PLAN-39.md:103,106 | 13.11 20:45Z | M4 | smart.auftragsbuch_server reste INTERDIT ; ses 3 gestes de levée au 39 | PAS EN PROD | levée jamais faite (39 non posé) ; interdiction conforme |
| PLAN-39.md:103,145-146 | 13.11 20:45Z–23:45Z | M4 | lohn-pause (b) : correction d'écran + 4 épingles | EN PROD | posé en hotfix : origin/m4/hotfix-lohn-pause-1113 @62ecc34f0e ancêtre ; poses n°4 fd321c9ad9 et n°6 9af8019d5b |
| PLAN-39.md:103 | 13.11 20:45Z | M4 | gel du 38 avec sceaux-morts ② déclaré (10 → 12) ; rejeu des 2 cellules du 04.12 au 39 | PAS EN PROD | gel du 38 en prod (d1566eb86a) mais le rejeu au 39 jamais fait (39 non posé) |
| PLAN-39.md:109 | 13.11 | M4 | express rech n°3 Rechnungsausgang v5 : BON @0963a84c22, hors train | EN PROD | 0963a84c22 ancêtre ; poses n°5 4f94e9ce81 et n°8 41551759f5 (origin/m3/rechnung-register-v5-1113, origin/m3/rech-v5-storno-39-1113 ancêtres) |
| PLAN-39.md:123 | 13.11 22:20Z | M4 | décision n°34 : train 39 = a/train39b-1113 (auteurs neutres, squash) | PAS EN PROD | c7399935ec non ancêtre |
| PLAN-39.md:125,167,171 | 13.11 22:01Z | M4 | B5 lot neuf (écran de décision du Lohnmanager, 433060) | PAS EN PROD | 433060 absente ; efb4cd207c et b5c8ad03a7 non ancêtres ; branche origin/m3/b5-entscheidung-39-1113 |
| PLAN-39.md:125 | 13.11 22:01Z | M4 | meine_dokumente 433050 sous AUS au 39 | PAS EN PROD | 433050 absente ; « meine_dokumente » absent : jamais posé |
| PLAN-39.md:125 | 13.11 22:01Z | M4 | A5/g24 : ne pas poser | PAS EN PROD | conforme : décision de ne pas poser |
| PLAN-39.md:131 | 13.11 22:36Z | coordinateur | SMART-KI monté au 39 (432960, clés éteintes) | PAS EN PROD | 432960 absente ; dbdebc79b4 non ancêtre ; branche origin/m2/a2-durch-ki-1113 |
| PLAN-39.md:138 | 13.11 23:01Z | coordinateur | ba-01-ma monté au 39 | PAS EN PROD | 184122e42e non ancêtre ; branche origin/m1/ba-01-ma-propre-1112 |
| PLAN-39.md:141,145 | 13.11 23:16Z | coordinateur / M4 | a3-lib × D11 : ml1-zwei-listen ⑤ réécrite déclarée ; a3-lib monté au 39 | PAS EN PROD | d09782d982 non ancêtre ; branche origin/m1/a3-lib-38-1113 |
| PLAN-39.md:154,158,165 | 13.11–14.11 | coordinateur | Re-merger chaque prod (n°4, n°5, 38 regelé) dans le 39 | PAS EN PROD | 6e8c3d108e, 9e4c86bdbd, 51b40de7b9 sont des têtes du 39, non posées |
| PLAN-39.md:166,169 | 14.11 00:47Z | coordinateur | T31 : correctif MaPlan + épingle maplan-e1 réécrite déclarée | PAS EN PROD | 1a31f73280 non ancêtre ; branche origin/m3/t31-39-1113 |
| PLAN-39.md:168,176 | 14.11 | coordinateur | Acte c-eventlog ⑤ au gel du 39 (trg_12_fuelreq_rueckzahlung_genehmigt, trg_17_urlaubkuerzung_garde, trg_15u) | PAS EN PROD | « trg_12_fuelreq » et « trg_17_urlaubkuerzung » absents ; gel du 39 annulé |
| PLAN-39.md:172-173,179,183-185 | 14.11 01:25Z–04:46Z | M4 | ANCIENS-39 : A1, A2, A3, A4, A6, A7, A8 | PAS EN PROD | a485d738d5 (A2), e7a7347fe5 (A3), b85fc189a5 (A6), ae9ae0e96b (A7), 332ede1036 (A8) non ancêtres (A3 monté au 39 seulement) |
| PLAN-39.md:174 | 14.11 01:54Z | audit | Vrais rouges : praefixliste (T01) et n297 ⑫ (D11 schale-abmelden) | PAS EN PROD | e0a792aa57 / 06885447c9 non ancêtres ; branche origin/m2/rouges-p4-39-1114 |
| PLAN-39.md:178 | 14.11 02:42Z | M4 | rech onglet 2025 (App.jsx l.17228) monté au 39 | PAS EN PROD | e8902c0214 non ancêtre ; branche origin/m3/rech-2025-39-1114 |
| PLAN-39.md:183 | 14.11 04:10Z | propriétaire | Factures 2025 laissées : lot rech « onglet 2025 » RETIRÉ du 39 | PAS EN PROD | conforme : e8902c0214 non ancêtre de la prod |
| PLAN-39.md:183 | 14.11 04:10Z | coordinateur | Lot LOHN-EINSTELLUNGEN (M3) : tranche 1 au 39 si prête | PAS EN PROD | aucune branche nommée dans les sources ; 39 non posé |
| PLAN-39.md:184 | 14.11 04:17Z | M4 | inventaire Lohn (r-paie-39), concept (app37), Zentrale n°10 seulement avec défauts 0 | PAS EN PROD | jamais écrit dans les sources lues ; 39 non posé |
| PLAN-39.md:185 | 14.11 04:39Z | propriétaire | Tout allumer, seule condition le visuel CSS ; 11 absents du 38 → 39 avant 08:00Z | PAS EN PROD | allumage non prouvable dans le dépôt ; 39 arrêté @536a7f2678 non ancêtre |
| PLAN-39.md:186 | 14.11 05:05Z | propriétaire | HALTE : 39 arrêté, gel et pose annulés ; chef-37 à l'audit AX1-m2-1 | PAS EN PROD | conforme : 536a7f2678 non ancêtre de la prod |
| D26-TRI.md:11 + PLAN-39.md:98 | 13.11 20:30Z | M4 | AV-02 : la prod (p046) gagne ; AV-21 : garder la prod (ba-08) | EN PROD | p046 92a6877430 et ba-08 3705fab678 ancêtres de la prod |

## Paquet C — chef-38 + passations M2-chef-37, M3, M4-M5, M1-M3 (139 lignes : 64 EN PROD, 75 PAS EN PROD)
PROD = origin/coord/train-ecrans-5 @86cba9abef. Le train 38 est entré en prod par un SQUASH : d1566eb86a « pose groupée (squash de a/train38-1113 @945914d17c) ». Un wagon monté dans a/train38-1113 (ancêtre de 945914d17c) a donc son contenu dans la prod ; la preuve donnée est un fichier:ligne ou une migration de la prod. Le train 39 (a/train39-1113) N'EST PAS en prod (aucune migration ≥ 432920 dans la prod).

Fichiers lus en entier :
- /root/bus/travail/chef-38/ : ORDRE-38.md (402 l.), REPARTITION-AUDIT-38-39.md (100 l.), ENTREE-38.md (76 l.), OUBLIES-REPARTITION.md (43 l.), VISUEL-38.md (34 l.)
- /root/bus/passation/M2-chef-37/ : ETAT-1455Z.md, PASSE-PROFOND.md
- /root/bus/passation/M3/ : css37-FICHE.md
- /root/bus/passation/M4-M5/ : TRANSFERT.md
- /root/bus/passation/M1-M3/ : M1-VERS-M3.md, M3-VERS-M1.md, PROTOCOLE.md (règles seules, aucun lot), SUIVI-LIAISON.md, SUIVI-PROD-M3.md

COMPTES : 139 lignes · EN PROD : 64 · PAS EN PROD : 75

Abréviations des sources : ORDRE = ORDRE-38.md · REPART = REPARTITION-AUDIT-38-39.md · ENTREE = ENTREE-38.md · OUBLIES = OUBLIES-REPARTITION.md · VISUEL = VISUEL-38.md · ETAT37 = ETAT-1455Z.md · PASSE37 = PASSE-PROFOND.md · FICHE-CSS = css37-FICHE.md · TRANSFERT = TRANSFERT.md · M1→M3 = M1-VERS-M3.md · M3→M1 = M3-VERS-M1.md · LIAISON = SUIVI-LIAISON.md · SUIVI-M3 = SUIVI-PROD-M3.md. Les adresses de fenêtres (M1.ba-24…) sont des rôles, pas des personnes.

## A. Wagons du train 38 montés et EN PROD

| source (fichier:ligne) | date | qui | ce qui était demandé | état | preuve |
|---|---|---|---|---|---|
| ENTREE:7 ; ORDRE:23,36,180,358,375,378 ; VISUEL:128 | 13.11 | coordinateur | Monter t06 (changer un congé déjà accordé), migration 418450 renommée 432320 | EN PROD | supabase/migrations/20261113432320_t06_urlaub_aenderung_garde.sql ; src/modules/abwesenheit/components/MaUrlaubAenderung.jsx:16 (DatumFeld, correctif du 17:11Z) |
| ENTREE:8 ; ORDRE:19,98,157,170,181,359 ; VISUEL:130 ; SUIVI-M3:16 | 13.11 | coordinateur | Monter T02 (dégât sur chaque véhicule), migration 418480 renommée 432330 | EN PROD | supabase/migrations/20261113432330_fuhrpark_schaden_jedes_fahrzeug.sql |
| ORDRE:373 | 13.11 16:55Z | propriétaire (règle) | Retirer le nom réel d'une personne d'un banc de T02 | EN PROD | src/modules/fuhrpark/__tests__/ba05-terrain-fotos.test.js:26 (pseudonyme) |
| LIAISON:17 ; SUIVI-M3:7 | 13.11 08:41Z | coordinateur | Épingle audit-ba01 ④ : porteur au 38 (code T02 corrigé) | EN PROD | src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx:106 (commit b5925c96b2, monté au 38) |
| ENTREE:10 ; ORDRE:45,387,397,398 ; REPART:29 ; M1→M3:34 ; SUIVI-M3:23 | 13.11 | coordinateur | Monter C6 + preuve paie | EN PROD | src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js:1 (monté ac3fb7a389) |
| ENTREE:12,70 ; ORDRE:46,108,120,125,131,136,354,384,387 ; REPART:45 ; VISUEL:132 | 13.11 | coordinateur | Monter A2-droits-03 (parties 1 et 2, migration 432540) | EN PROD | supabase/migrations/20261113432540_m2_verdienst_eigen_ohne_wirkung.sql |
| ENTREE:16 ; ORDRE:11,27,356,380,382,384,385,390,393 ; OUBLIES:115 ; REPART:34 ; VISUEL:139 | 13.11 | coordinateur | Monter A3-01 + notiz, migration 432410 renommée 432910 | EN PROD | supabase/migrations/20261113432910_a3_fahrzeug_notiz_eng.sql |
| ENTREE:17 ; ORDRE:22,35,99 ; OUBLIES:86 ; REPART:63 | 13.11 | coordinateur | Monter A2' (s-lib37), 431440 renommée 432750 (le brouillon 439990 est le même lot) | EN PROD | supabase/migrations/20261113432750_app_state_datei_waise_marke.sql |
| ORDRE:381,384 | 13.11 18:22Z | coordinateur | Correctif du chef : banc datei-waise, vraie table arbeitsunfaelle | EN PROD | src/__tests__/s-lib37-waise/datei-waise-marke-pglite.test.js:11 |
| ENTREE:45 ; ORDRE:24,74 ; OUBLIES:86 | 13.11 | coordinateur | Monter fileindex Dispo, 432350 renommée 432770 | EN PROD | supabase/migrations/20261113432770_app_state_fileindex_dispo_eng.sql |
| ENTREE:18 ; ORDRE:271,275,345 | 13.11 12:40Z | coordinateur | Monter perf b1 ⑥, 431160 refusée puis 432580 avec classes | EN PROD | supabase/migrations/20261113432580_m2_ma_zellen_index.sql |
| ENTREE:19 ; ORDRE:26,258,352,375,377 ; VISUEL:129 | 13.11 | coordinateur | Monter T07 Bußgeld (432370) avec title sur les 2 boutons | EN PROD | supabase/migrations/20261113432370_t07_lohnabzug_fuhrpark_schreibmatrix.sql ; src/modules/lohn/components/FuhrparkAbzuegeTeil.jsx:78 |
| ORDRE:372 | 13.11 16:41Z | propriétaire (règle) | Retirer un nom de personne d'un commentaire de T07 | EN PROD | src/modules/lohn/fuhrparkAbzug.js:47 (plus de nom) |
| ENTREE:25,26 ; ORDRE:48,141,164,166,265-268,282,283,296,300,351 | 13.11 | coordinateur + audit | Monter a2-durch (min3 + min4 + a2-durch-fix remis), sans ligne insérée en src/lib, cloche appelée AVANT le commentaire | EN PROD | src/lib/ketten/repository.js:728 (appel glockeFuerFehlendeFreigabe avant « // ») ; src/__tests__/audit-a2-partiels-1113/durchfuehrung-cadenas.rouge.test.js:1 |
| ENTREE:27 ; ORDRE:47,183 ; OUBLIES:91 | 13.11 | coordinateur | Monter a2-modules mineures | EN PROD | src/modules/rueckgaengig/__tests__/faute-a2-modules-02.rouge.test.js:1 |
| ENTREE:30,69 ; ORDRE:18,110,119,185,198-200 ; OUBLIES:85 ; REPART:31 | 13.11 | coordinateur | Monter T18 sauvegardes, 401800/810/820 renommées 432690/700/710 | EN PROD | supabase/migrations/20261113432690_t18_sicherung_taeglich_und_aussen.sql, …432700_t18_sicherung_robot.sql, …432710_t18_sicherung_export_scheiben.sql |
| ORDRE:194,199 | 13.11 10:45Z | propriétaire | Fiche FR simple d'installation du Worker T18 | EN PROD | docs/sicherung/INSTALLATION-SIMPLE.md (fichier de la prod) |
| ENTREE:32,71 ; ORDRE:121,124,288 ; OUBLIES:93 ; LIAISON:20 | 13.11 | coordinateur | T33 : branche neuve (revert du revert, chapitres sans barrel) | EN PROD | src/modules/tutorial-integriert/TutorialAnstoss.jsx:44 (kapitel/register.js) |
| ENTREE:33,72 ; ORDRE:121,124,149,154,159,171,322,325,340 ; VISUEL:133 | 13.11 | coordinateur | A2-ma-07 (mtFoto) : branche neuve, it A2-ma-07 remis | EN PROD | src/__tests__/audit2-1113/a2-ma/a2-ma-06-07-material-browser.test.js:46 |
| ENTREE:38 ; ORDRE:52,150,383,397 ; FICHE-CSS:32 ; SUIVI-M3:9 ; VISUEL:131 ; M1→M3:19 | 13.11 | coordinateur | Monter T32 (ui:zentrale_kopf) | EN PROD | src/modules/gemeinsam/ZentraleKopf.jsx:1 ; src/modules/dokumentation/components/DokumentationBereich.jsx:31 |
| ENTREE:40,61 ; ORDRE:58,377 ; LIAISON:14 ; SUIVI-M3:19 | 13.11 | coordinateur | Monter T50 (voie principale, mesure) | EN PROD | src/modules/dispoteam/nachrichtenRepository.js:208 |
| ENTREE:58 ; ORDRE:28,132,263,396 ; OUBLIES:89 ; REPART:35,49 ; VISUEL:140 | 13.11 | coordinateur | Monter A2-sql mineures 06-29 (432420…520 et provisoires 439901-904) renommées 432800…432890 | EN PROD | supabase/migrations/20261113432800_a2m_buero_tag_storniert.sql … 20261113432890_a2m_plan_woche_archiv_garde.sql (439901 = 432800, même md5 4ffab3ec) |
| OUBLIES:96 ; ORDRE:381 ; VISUEL:137 | 13.11 | coordinateur | Monter uk-06/07 | EN PROD | src/__tests__/m2-s-chantier/uk-n1-lectures-ecritures.test.js:42 |
| OUBLIES:98 ; ORDRE:381 ; VISUEL:138 | 13.11 | coordinateur | Monter la cloche client (hotfix-team-glocke) | EN PROD | src/__tests__/hotfix-team-glocke-1111/team-glocke-client.test.js:1 |
| OUBLIES:98 ; ORDRE:381 | 13.11 | coordinateur | Monter ba07-07 | EN PROD | src/modules/assistent/__tests__/kein-modell-netz-16.test.js:15 |
| OUBLIES:98 ; ORDRE:381 ; PASSE37:22 | 13.11 | coordinateur | Monter wocheArchivieren idem (FAKTEN idempotence) | EN PROD | docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-30.kontrolle.json:5517 |
| OUBLIES:114 ; ORDRE:382 ; VISUEL:141 | 13.11 18:29Z | coordinateur | Embarquer le hotfix ArbZG GF 432650 | EN PROD | supabase/migrations/20261113432650_hotfix_arbzg_ausnahme_4_tage_je_baustelle.sql |
| ORDRE:367,377 | 13.11 17:24Z | coordinateur | Hotfix ArbZG GF 432610 | EN PROD | supabase/migrations/20261113432610_hotfix_arbzg_ausnahme_gf_ref_und_tage.sql |
| ORDRE:396 ; TRANSFERT:36 | 13.11 | coordinateur | Hotfix GF + pause (432660) | EN PROD | supabase/migrations/20261113432660_hotfix_arbzg_pause_der_paie.sql |
| OUBLIES:115 ; ORDRE:140,147,254,353,373 ; REPART:34,48 ; TRANSFERT:34 | 13.11 | coordinateur | Monter torWache / maregel 432530 (provisoire 439999) | EN PROD | supabase/migrations/20261113432530_m2_app_state_ma_schreiben_nur_regel.sql |
| ORDRE:158,222,347,377 ; VISUEL:134 | 13.11 | coordinateur | Monter permis TL/EL v4, 432210 renommée 432600 | EN PROD | supabase/migrations/20261113432600_m2_fuhrpark_fuehrerschein_tl_el_v4.sql |
| ORDRE:240-243,349,382,386 ; PASSE37:57 ; VISUEL:127 | 13.11 | coordinateur | Monter .jv-namen puis jv-v10 (carte « Josan warnt vor ») | EN PROD | src/styles/refonte/assistenz.js:218 |
| ORDRE:280,357 ; LIAISON:32 | 13.11 12:39Z | coordinateur | Fiche docs/schalter de postfach:domaenen (334) | EN PROD | docs/schalter/postfach-domaenen.md (fichier de la prod, monté a10598415e) |
| ORDRE:341,373 ; VISUEL:136 | 13.11 16:05Z | coordinateur | Monter a2-gestes A2-gestes-03, décision (b) (pas de gestes monat-zu) | EN PROD | src/__tests__/audit2-1113/a2-gestes/a2-gestes-03-board-monat-abgeschlossen.test.js:1 |
| ORDRE:373-376,386,387 | 13.11 | coordinateur + audit | 432630 classe audit_g6 (v3 après le rouge wache1) | EN PROD | supabase/migrations/20261113432630_a_mig_klasse_audit_g6_nz_sicherung.sql:2 (v3) |
| ORDRE:386 | 13.11 18:50Z | coordinateur | Monter t37-welt | EN PROD | src/lib/__tests__/t37-arbzg-streng-server-pglite.test.js:20 |
| ORDRE:204,205,346 ; REPART:60 ; PASSE37:8,15 | 13.11 10:55Z | coordinateur | 420800 de smart-ki sort, remplacée par 432560 (PT409) | EN PROD | supabase/migrations/20261113432560_pt409_konto_gedaechtnis.sql |
| REPART:47,96 ; ORDRE:389 | 13.11 19:31Z | coordinateur | 432670 hotfix Tank Anfrage, en hotfix si nav verte | EN PROD | supabase/migrations/20261113432670_hotfix_tank_anfrage_korrektur.sql |
| REPART:46 | 13.11 | propriétaire (hotfix) | Écran Arbeitszeitregelung an/aus (432620 renommée 432680) | EN PROD | supabase/migrations/20261113432680_hotfix_arbzg_regelung_schalter.sql (même md5 daa37edd que le 432620 de 92813ccd6d) |
| REPART:72-74,89 ; ORDRE:89,96,157,259,260,395-401 ; PASSE37:67 | 13.11 21:13Z | coordinateur | Gel du 38 : FAKTEN t06/T07/rueck, gate-sweep, kette, registre c-eventlog, sceaux-morts déclaré 12 | EN PROD | src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js:12 (102 déclencheurs) ; commit du gel 4d2b6100ca dans a/train38 @945914d17c (squash d1566eb86a) |
| ORDRE:172 ; LIAISON:24 | 13.11 10:27Z | propriétaire / coordinateur | Hotfix 1f28c6c796 (Josan warnt vor regroupé), base du 38 doit le contenir | EN PROD | commit 1f28c6c796 ancêtre de la prod ; src/legacy/App.jsx:115 (vorwarnZeilen) |
| M3→M1:26 | 14.11 03:05Z | coordinateur | Train 38 en prod | EN PROD | d1566eb86a « train 38 : pose groupée » ancêtre de 86cba9abef |
| ENTREE:24 | 13.11 | coordinateur | G20 correctif t12 : déjà corrigé dans le 37 par 5d19e0c919 | EN PROD | commit 5d19e0c919 ancêtre de la prod (docs/schalter/ETAT-CIBLE.json) |
| OUBLIES:119 ; REPART:61,62 | 13.11 | coordinateur | 431340 et 270900 : fichiers déjà en prod | EN PROD | supabase/migrations/20261112431340_m2_dokumente_ketten_filter_vorher.sql ; 20261108270900_w532_uk_berlin_tag_ohne_timestamp_date.sql |
| REPART:57 | 13.11 | coordinateur | dispoteam_praesenz : doublon, en prod sous 140000/140100 | EN PROD | supabase/migrations/20261103140000_dispo_praesenz_kanal.sql |
| REPART:58 | 13.11 | coordinateur | glocke_droits…_liste remplacée par …_sachverhalt (posée) | EN PROD | supabase/migrations/20261107170000_glocke_droits_ma_an_kollegen_sachverhalt.sql |
| REPART:22 | 13.11 | coordinateur | D12 rouges-charge 3/4 : vérifier m2/charge-rouges-1112 | EN PROD | commit ec373afffa (tête de origin/m2/charge-rouges-1112) ancêtre de la prod |

## B. Train 37 et lots antérieurs (passations)

| source (fichier:ligne) | date | qui | ce qui était demandé | état | preuve |
|---|---|---|---|---|---|
| ETAT37:22-29 ; PASSE37:5,58,67-75 ; ORDRE:331,371,372 | 13.11 15:01Z | coordinateur | Sceaux-morts du 37 : choix (B), revert partiel d'a2-gestes-fix, puis GO et prod du 37 | EN PROD | caf06077b1 et 43b68e8528 ancêtres de la prod ; 37 en prod @3bba51ba4b (ancêtre) |
| PASSE37:8-26 | 13.11 | coordinateur | Commits du 37 : PT409, T04 + t04-fix, 431120 alias, registre problemMelden, Gate Sweep, FAKTEN wocheArchivieren, it A2-ma-07 retirés, abri.mjs | EN PROD | supabase/migrations/20261112431120_m2_t38_r16_pruefer_zugang.sql:65 (« as uid ») ; 0924781959, 94c7e4dbbc, 2f2c7e4de0, a90ab751e0, ad717e56e2, 0de814f4ba, 206423872a, a0b819812a ancêtres de la prod |
| PASSE37:57 ; ETAT37:7 | 13.11 | audit | Rouge design.klassen .jv-namen accepté, corrigé au 38 | EN PROD | src/styles/refonte/assistenz.js:218 |
| ENTREE:60 ; ORDRE:61 | 13.11 | coordinateur | a2-outils fix + premier-tour-b : déjà au 37 | EN PROD | 4a5d554c54 et 9e10e2f557 ancêtres de la prod |
| ENTREE:62 ; ORDRE:59,163 ; M1→M3:4,28 ; SUIVI-M3:21 | 13.11 | coordinateur | W10-glocke / L10 (M3-L10) à mettre en prod | EN PROD | 355cf9e1ba ancêtre de la prod |
| FICHE-CSS:11 ; M1→M3:21 | 13.11 | coordinateur | H-CSS-POSTFACH : fermé, déjà en prod | EN PROD | bb1434959b ancêtre de la prod |
| M1→M3:19 ; SUIVI-M3:21 ; LIAISON:6 | 13.11 | coordinateur | Lot 1 M3 : T34, T35, T39, T46 en prod (T45 : wagon c87c1ca2e8) | EN PROD | têtes origin/m3/t34-37-1113 @3ea5badb9f, t35-37 @3767d5a0e4, t39-37 @58f7132906, t46-37 @c936d7721f et c87c1ca2e8 ancêtres de la prod |
| M1→M3:20 ; SUIVI-M3:21 | 13.11 | coordinateur | M3-L02 : T19 jusqu'en prod | EN PROD | origin/m3/t19-37-1113 @fc5181f2ba ancêtre de la prod |
| M1→M3:23 ; SUIVI-M3:21 ; LIAISON:5 | 13.11 | coordinateur | M3-L05 : W1-37, W9, W11 (431200 non posée) | EN PROD | b25cca7dfd, 67a8f1ccff, af5d7aff74 ancêtres de la prod |
| M1→M3:24 ; SUIVI-M3:13,21 | 13.11 | coordinateur | M3-L06 : Josan G1–G8 avec la migration 431320 | EN PROD | supabase/migrations/20261112431320_josan_gedaechtnis.sql ; d7e6df3295 ancêtre |
| M1→M3:26,27 ; SUIVI-M3:21 | 13.11 | coordinateur | M3-L08 ma-l-03 et M3-L09 aup-uk-03 | EN PROD | origin/m3/ma-l-03-37-1113 @459b486029 et origin/m3/aup-uk-03-37-1113 @f263457763 ancêtres de la prod |
| M1→M3:29,30 ; SUIVI-M3:15 ; LIAISON:10 | 13.11 | coordinateur | M3-L11 W3 Team, M3-L12 koepfe-p1 (432390/432400) | EN PROD | supabase/migrations/20261113432390_m2_dokumente_kopf_beteiligt_spalte.sql ; 20261113432400_m3_koepfe_p1_schluessel_lesen_v2.sql ; 70f74bacff ancêtre |
| SUIVI-M3:4 ; LIAISON:13 | 13.11 07:40Z | coordinateur | Express n°1 LN papier (M3-L04) | EN PROD | 5899d6dff3 ancêtre de la prod ; src/lib/dokument/planFolger.js:149 |
| ENTREE:49 ; SUIVI-M3:5 ; LIAISON:19 ; M3→M1:8,26 | 13.11–14.11 | coordinateur | Express lnp3 (LN papier phase 3, plusieurs dépôts) | EN PROD | src/__tests__/hotfix-ln-papier-3-1113/ln-papier-mehrfach.test.js (pose n°9 6cbe40f20c) ; 5cc7c12202 et 51675a6977 ancêtres |
| ENTREE:49 ; SUIVI-M3:6 ; LIAISON:15,16 ; M3→M1:7 | 13.11 08:18Z | propriétaire | Hotfix Rechnungsausgang Excel v5 (M3-L16) | EN PROD | docs/schalter/rechnung-register-v5.md (pose n°5 4f94e9ce81) ; 715a9ad661 ancêtre |
| ENTREE:75 ; ORDRE:196 | 13.11 10:45Z | propriétaire | Nouveau logo de l'app sur le web | EN PROD | 5c0d490e0d ancêtre ; desktop/LOGO-1112-AUF-DEM-PC.md:1 |
| REPART:90 ; TRANSFERT:33 | 13.11 19:31Z | coordinateur | Hotfix perf d'abord (chef-serveur-2) | EN PROD | af47370afa (pose groupée n°2 b52d2a13f0) ancêtre de la prod |

## C. PAS EN PROD

| source (fichier:ligne) | date | qui | ce qui était demandé | état | preuve |
|---|---|---|---|---|---|
| ENTREE:9 ; ORDRE:21,37,184,217 ; OUBLIES:102 ; REPART:29 ; M1→M3:34 | 13.11 | coordinateur | ba-03 lot 1 (420700/431250/431260) + É1 + paie + fzteam2 + lohn-04 + Q6 + ba-03/03b | PAS EN PROD | origin/m2/s-lohn04-1113 @73b8e70f30 ; origin/m2/s-lohn04-paie-1113 @60fd119355 ; 420700 (a/chef-uniques-q6-app-1112) et 431250 (a/u-app3-fzteam2-1112) absentes |
| ENTREE:37 ; ORDRE:214-219,297,388,390,392 ; REPART:29,86,94-95 ; LIAISON:22 ; SUIVI-M3:12,18 ; M3→M1:3,10 | 13.11 | coordinateur | Paie 3 (5 rouges paie, jetons echtzeitKarte/woche) | PAS EN PROD | origin/m3/paie-rouges-38-1113 @9a72ad28b3 |
| ENTREE:11 ; ORDRE:355,385 ; REPART:76 | 13.11 | coordinateur | a2-droits mineures 02/04/05/06 (accepté 18:41Z) | PAS EN PROD | origin/m2/a2-droits-1113 @fca815c8fa ; origin/m2/a2-droits-min37-1113 @7b1149a1ea |
| ENTREE:13 ; ORDRE:25,237 ; OUBLIES:87,115 ; REPART:34 | 13.11 | coordinateur | Masque Verlauf des sortis (432360) / austritt renommée 432780 | PAS EN PROD | origin/m2/a2-droits-verlauf-1113 @7c8cb15515 ; aucun fichier 432780 |
| ENTREE:14,15 ; ORDRE:360,395 ; TRANSFERT:28 | 13.11 | coordinateur | A3-lib-07/09 et A3-lib-13 machbarkeit | PAS EN PROD | origin/m1/a3-lib-fix-1113 (contient d20c94e593, 3165a92432) |
| ENTREE:20,21,74 ; ORDRE:148,193,227-236,246-250,276-277,281,289,350 ; OUBLIES:115 ; REPART:36 | 13.11 10:45Z | propriétaire | Règle de nuit ArbZG option A sous AUS planung:arbzg_nacht, avec FAUTE-14 (a2-plan 09+14) | PAS EN PROD | origin/m2/a2-plan-09-nacht-1113 @a51c55cd1f ; origin/m2/a2-plan-14-1113 ; clé planung:arbzg_nacht absente de src et supabase |
| ENTREE:22 ; ORDRE:182 ; OUBLIES:90 | 13.11 | coordinateur | a2-partiels 06 (432300 renommée, revert du revert) | PAS EN PROD | 20261113432300 sur origin/m2/a2-partiels-fix-1113, absente de la prod (c447b3e261 reverté par 983d589c16, les deux en prod) |
| ENTREE:23 ; ORDRE:105,109,114,142 ; OUBLIES:90 ; REPART:35 | 13.11 | coordinateur | A2-partiels mineures | PAS EN PROD | origin/m2/a2-partiels-mineures-1113 @12a982274a |
| ENTREE:28,29 ; ORDRE:49,50 ; OUBLIES:101 ; REPART:35 ; ORDRE:391,392,394 ; TRANSFERT:35 | 13.11 | coordinateur | a2-ma ajout + A2-ma-19 + 3 fautes / a2-ma-fix | PAS EN PROD | origin/m1/a2-ma-fix-1113 ; clé zeiten:ist_offen_bis_antwort absente de la prod |
| ENTREE:31,36,63 ; ORDRE:51,292,306-308,314,321,344,377 ; SUIVI-M3:11 ; M3→M1:3 ; M1→M3:20 | 13.11 | coordinateur | T36 W1 + T6-03 / W1-38 | PAS EN PROD | origin/m3/t36-w1-37-1113 @709dfbf88f |
| ENTREE:34 ; ORDRE:367 ; SUIVI-M3:23 | 13.11 | coordinateur | T36 W2 MonatView, refait sur la prod du 37 | PAS EN PROD | origin/m3/t36-w2-37-1113-wip @26cc4ec7c2 ; origin/m3/t36-w2-38-1113-wip |
| ENTREE:35 ; M3→M1:14 | 13.11 | coordinateur | T36 W3 MsgsView + T5-03 | PAS EN PROD | origin/m3/t36-w3-38-1113 @495ece9540 |
| ENTREE:38 ; ORDRE:54,94,388 ; FICHE-CSS:14-22 ; SUIVI-M3:10 ; REPART:36 ; M3→M1:3 ; M1→M3:19 | 13.11 | coordinateur | T28 (états d'erreur, App.jsx) | PAS EN PROD | origin/m3/t28-38-1113 @13bacaf384 ; origin/m3/t28-39-1114 @96ccacf84f |
| ENTREE:38 ; ORDRE:53,383 ; FICHE-CSS:24-30 ; SUIVI-M3:8 ; M3→M1:9 ; M1→M3:19 | 13.11 | coordinateur | T31 (focus des fenêtres, src/lib/dialogFokus.js) | PAS EN PROD | origin/m3/t31-39-1113 @37debf804a ; dialogFokus.js absent de la prod |
| ORDRE:383,397 ; REPART:76 | 13.11 18:30Z | coordinateur | Reste css37b (T31/T32 reste, MaPlan) | PAS EN PROD | origin/m3/t31-t32-reste-38-1113 @133a11abf9 |
| ENTREE:39 ; ORDRE:62 ; OUBLIES:115 ; REPART:36 | 13.11 | coordinateur | T45 e7ad8b75dc : NE PAS LIVRER (le wagon c87c1ca2e8 est déjà en prod) | PAS EN PROD | origin/m3/t45-37-1113 @e7ad8b75dc (conforme à l'ordre) |
| ENTREE:40 ; ORDRE:58,377 ; OUBLIES:115 | 13.11 | coordinateur | T50 voie (i) + regex IDIOM.anhaengen + 2 questions → 39 | PAS EN PROD | origin/m3/t50-mesure-37-1113 @ff5ea54c81 |
| ENTREE:41 ; ORDRE:55,57,385 ; OUBLIES:92 ; REPART:38 ; SUIVI-M3:14 ; M1→M3:25 ; M3→M1:16 | 13.11 | coordinateur | L07 Josan G3 | PAS EN PROD | origin/m3/josan-g3-38-1113 @df757e4e47 ; origin/m3/josan-g3-37-1113 |
| ENTREE:42 ; ORDRE:107,257,298,301,342,399 | 13.11 | coordinateur | verw-c | PAS EN PROD | origin/m2/verw-c-38-1113 @95fff9325c |
| ENTREE:43 ; ORDRE:20,203-209,361 ; REPART:60 ; TRANSFERT:29 ; SUIVI-M3:23 | 13.11 | coordinateur | smart-ki (420600) | PAS EN PROD | origin/m2/s-ki37-1113 @3af1091e43 ; origin/m1/a3-lib-ki-1113 @e7a04744df ; 420600 absente |
| ENTREE:44 ; ORDRE:56,106,137,284,287,343 ; REPART:76 | 13.11 | coordinateur | s-wagons37b : decor-colonnes, T40 ét.1-2, km-kopfzahl v2 (rendu complet 13:00Z) | PAS EN PROD | origin/m2/s-wagons37b-1113 @ca94bc5303 (présent dans a/train39 seulement) |
| ENTREE:46 | 13.11 10:38Z | coordinateur | Piste ma-l-04 −2 retirée | PAS EN PROD | jamais écrit |
| ENTREE:59 ; ORDRE:60,91 | 13.11 09:41Z | coordinateur | T51 assets : doublon, non monté (t34-a 469779fc57 au 37) | PAS EN PROD | origin/m1/ba-23-T51-37-1113 @1b1f2a83c7 (469779fc57 est ancêtre de la prod) |
| OUBLIES:79 | 13.11 17:58Z | propriétaire | TOUT va au 38 (les retardataires au 39 avec motif) | PAS EN PROD | voir les lignes de cette section C (wagons non montés) |
| OUBLIES:84 ; REPART:18 ; ORDRE:394 | 13.11 | coordinateur | T48 Bautagebuch v2 (432260 → 432760) | PAS EN PROD | origin/m1/ba-20-t48-v2-1113 @5eb5aae7b2 ; 432760 sur origin/m2/l-audit-mix-39-1113 |
| OUBLIES:88 ; REPART:34 ; M3→M1:3,7 | 13.11 | coordinateur | R2 purge (432380 → 432790) | PAS EN PROD | origin/m1/ba-19-t38r16-1113 @b909d071fb |
| OUBLIES:95 ; REPART:36,83 ; ORDRE:391,394,396 ; TRANSFERT:24 | 13.11 | coordinateur | T10 Kaution (OUI au 38) | PAS EN PROD | origin/m1/ba-22-T10-37-1113 @6d79a7e2e7 |
| OUBLIES:97 ; REPART:37 | 13.11 | coordinateur | ba-05 wagon 2 (K-01, R-02) + ba-05-material 418400/410/420 | PAS EN PROD | origin/m1/ba-05-material-1111 (contient c33b1dec9b) |
| OUBLIES:98 ; ORDRE:381 ; REPART:38 ; TRANSFERT:27 | 13.11 | coordinateur | lot j nurLesen (file du jeton App.jsx) | PAS EN PROD | origin/a/u-app1-j-1111 @a00889dcc4 |
| OUBLIES:98 ; ORDRE:381 ; REPART:38 | 13.11 | coordinateur | T01 warteschlange | PAS EN PROD | origin/m1/ba-04-t01-ohne-netz-1112 @db2c8225ea |
| OUBLIES:99 ; REPART:40 | 13.11 | coordinateur | l-audit-mix (src/lib, jetons) | PAS EN PROD | origin/a/l-audit-mix-1111 |
| OUBLIES:100 ; REPART:39 | 13.11 | coordinateur | ba-06 (aup-uk-01/02, dt-01) + B3 | PAS EN PROD | origin/m1/ba-06-verwaltung-1111 @5ca5f3908c ; origin/m3/ba06-b3-38-1113 |
| OUBLIES:102 ; REPART:27 ; M3→M1:10 | 11.11–13.11 | coordinateur | Lohn A–G (D13), éteint derrière ses clés | PAS EN PROD | origin/m2/lohn-entscheide-1111 @f430fb0cae ; origin/m3/paie-39-d13-1113 |
| OUBLIES:102 ; REPART:28 ; TRANSFERT:30 | 13.11 | coordinateur | l-audit-lohn 1/2/3 (D14) | PAS EN PROD | origin/a/l-audit-lohn-1111, -2-1111, -3-1111 ; origin/m4/r-paie-d14-39-1113 |
| OUBLIES:103 ; REPART:30 ; ORDRE:384 ; M3→M1:11,22 | 11.11 21:47 | propriétaire | AV-02 / AD-2 / AD-3 (wagon 16 ; AV-12 sorti, doublon A2-gestes-03) | PAS EN PROD | origin/m3/av02-38-1113 @3238ef5132 ; origin/m2/zero-verwaltung-av-1111 |
| OUBLIES:115 ; REPART:36 | 13.11 | coordinateur | T05 → 39 (App.jsx) | PAS EN PROD | origin/m1/ba-21-T05-37-1113 |
| OUBLIES:116 ; REPART:40 | 13.11 | coordinateur (avis A.mig) | Migrations retirées : 429910, 429880, 431500 v3, 431370 | PAS EN PROD | absentes de la prod ; fichiers sur origin/m2/zero-g10-verlauf-maske-1111, m2/zero-g38-pdf-1111, m2/fuehrerschein-tl-el-1112, m2/koepfe-direkt-1112 |
| OUBLIES:117 ; REPART:40 | 13.11 | coordinateur | Au 39 avec numéro neuf : 431200 W1, 422000/422200, 429920, 429943, 428600, 404700, 421910–421960, 303000, 426100 | PAS EN PROD | origin/m3/perf-w1-verlauf-1112 (431200), m2/s-flotte-1111 (422000/422200), m2/zero-g42-spiegel-alarm-1111, m2/zero-abschluss-journal-1111, m2/zero-ein-fix-stunden-1111, a/l-f47-f94-1111, m2/s-chantier-1111, m2/s-chantier-2-1111, a/fix32a-1111, m2/s-realtime-1111 |
| OUBLIES:118 ; REPART:40 | 13.11 | coordinateur | Branches de code en tri : mod-tutorial, l-revue-b, fix-verw-2, ba-01-ma | PAS EN PROD | origin/a/mod-tutorial-1111 ; origin/a/l-revue-b-1111 ; origin/m3/fix-verw-2-reste-39-1113 ; origin/m1/ba-01-ma-39-1113 |
| REPART:61,62,99 | 13.11 19:31Z | coordinateur | 431360 et 20261108990000 au 39 s'ils apportent plus que la prod | PAS EN PROD | origin/a/chef-uniques-t38-klassen36-1112 (431360) ; origin/coord/b-rouges-sondes (990000) |
| REPART:11 ; M3→M1:11 | 13.11 | audit | D1 lohn-mineurs (155100, 190100) | PAS EN PROD | origin/coord/lohn-mineurs @14af4c53ce ; origin/m3/d1-lohn-mineurs-39-1113 |
| REPART:12 | 13.11 | audit | D2 restes audit paie (L-M17, L-M7/L-M12, L-B2) | PAS EN PROD | jamais écrit |
| REPART:13 ; TRANSFERT:22 | 13.11 | audit | D3 R3 koord / T1 (135300/135400 → 432920) | PAS EN PROD | origin/m2/s-koord-d3-39-1113 ; origin/coord/koord-garde-t1b |
| REPART:14 ; TRANSFERT:23 | 13.11 | audit | D4 rueckzahlung-garde (201000) | PAS EN PROD | origin/coord/rueckzahlung-garde |
| REPART:15 ; TRANSFERT:24,25 | 13.11 | audit | D5 ma-erreichbarkeit client | PAS EN PROD | origin/coord/ma-erreichbarkeit ; origin/m1/ba-18-d5-mig-39-1113 |
| REPART:16 | 13.11 | audit | D6 R7 ist-maid (outil de données) | PAS EN PROD | origin/coord/ist-maid-r7 |
| REPART:17,19 ; TRANSFERT:25 | 13.11 | audit | D7 aktueller_mitarbeiter_id et D9 stat-mineurs | PAS EN PROD | origin/m1/ba-18-d7-d9-1113 ; origin/coord/stat-mineurs |
| REPART:18 ; M3→M1:26 | 13.11–14.11 | audit / coordinateur | D8 bascule zuweisungen → schicht_zeilen (433070) | PAS EN PROD | origin/a/d8-1114 ; 433070 absente de supabase/migrations de la prod |
| REPART:20,21 | 13.11 | audit | D10 MaStundenV5 + MJ-D1/D3 ; D11 mineurs acceptés | PAS EN PROD | jamais écrit (aucune branche de reprise) |
| ORDRE:190,331,339,376 ; REPART:19 ; TRANSFERT:25 ; PASSE37:14 | 13.11 | coordinateur | T03 v2 (432200 → 432590) au 38 | PAS EN PROD | origin/m1/ba-18-t03-v2-1113 ; 432590 absente |
| ORDRE:208,223,224,370,373,379 ; REPART:46 ; LIAISON:23,25-28 ; M3→M1:14 | 13.11 | coordinateur | gf38 L1–L4, L5 Leitlinien (432570, AUS-06 432620), L6 | PAS EN PROD | origin/m3/gf-profil-38-1113 @dd8a57159c ; origin/m3/gf-profil-38-l5-1113 ; origin/m3/gf-profil-38-l6-1113-wip ; gf:profil_v2 absent |
| REPART:55,56,66,98 | 13.11 19:31Z | coordinateur | Classe G laissée : Q1/Q4, R1 unterkunft, kvs:lohnsaetze | PAS EN PROD | origin/audit/vorschlag-g4a-leerstand ; origin/audit/vorschlag-d16-zuschlag-basis |
| REPART:59 | 13.11 | coordinateur | 44 + 13 migrations renumérotées : preuve « déjà en prod sous X » par A.mig | PAS EN PROD | jamais écrit |
| REPART:64 ; M3→M1:9 | 13.11 | coordinateur | design-stamm5-refus → 39 | PAS EN PROD | origin/m2/design-stamm5-refus-1112 ; origin/m3/design-stamm5-39-1113 |
| REPART:68 ; ORDRE:195,363,394 ; M1→M3:30 ; TRANSFERT:27 | 13.11 | propriétaire / coordinateur | koepfe P2 retiré par le propriétaire ; AD-4, l-perf, vidéo et autres → 39 en tri | PAS EN PROD | koepfe P2 jamais écrit ; origin/a/l-perf-1111 |
| REPART:69 ; ORDRE:362 | 13.11 | coordinateur | 030100 et smart.kein_modell : ne pas monter sans OUI écrit | PAS EN PROD | jamais écrit (conforme) |
| ORDRE:293,299,302,305,307,315,326,348 | 13.11 13:16Z | propriétaire (URGENT) | « Gemeldet als » déborde à 390 px : wagon 36 (refonte + .nwahl-refus), puis rallumer josan.arbzg_tor | PAS EN PROD | origin/m2/s-wagons37b-gemeldet390-38-1113 @faf9dfb1ab ; src/styles.js:14305 a encore l'ancienne ligne max-width:min(22rem,80vw) |
| ORDRE:143,144,186,235,250,367 | 13.11 09:57Z | coordinateur | T4-02 : dernier wagon du 38 (App.jsx l.9144, 9151, 10240, 10718) | PAS EN PROD | origin/m1/a3-app-1113 (banc rouge seul, correctif jamais commité) |
| ORDRE:341 ; PASSE37:67 ; ORDRE:331 | 13.11 | coordinateur | Drehbuch a2-gestes : 2 gestes 12-03 à id réels ; instrument (a) au 39 | PAS EN PROD | jamais écrit (décision (b) au 38) |
| ORDRE:399 | 13.11 20:47Z | coordinateur | Rejeu des sceaux du 04.12 au 39 | PAS EN PROD | jamais écrit dans la prod (train 39 non posé) |
| ORDRE:374 ; VISUEL:120-151 | 13.11 16:54Z | propriétaire (règle) | Contrôle visuel du gel : chaque écran du 38 en 390/1440, clair/sombre, AUS/EIN, captures | PAS EN PROD | contrôle sans code ; bancs origin/m3/sicht-38-gel-1113, origin/m3/sicht-38-ui-1113 (à ne pas monter) |
| VISUEL:153 | 13.11 21:2xZ | coordinateur | Visuel avant allumage : t06, T07, T02, permis v4 (clés AUS en prod) | PAS EN PROD | jamais écrit (aucune trace dans le dépôt) |
| ENTREE:30,76 ; ORDRE:194,364 | 13.11 10:45Z | propriétaire | Worker T18 installé au bureau après le 38 | PAS EN PROD | geste hors dépôt, aucune preuve lisible sans lecture de la prod (interdite) ; fiche présente (section A) |
| ENTREE:75 ; ORDRE:196 | 13.11 10:59Z | propriétaire | Recompiler exe 1.0.1 / APK versionCode 3 au bureau | PAS EN PROD | geste hors dépôt, aucune preuve dans le dépôt |
| SUIVI-M3:9 | 13.11 09:07Z | coordinateur | T32 : chiffres « X von Y » et titres en capitales à faire valider par le propriétaire | PAS EN PROD | jamais écrit |
| M1→M3:7-14,22 ; M3→M1:3 ; TRANSFERT:31 ; LIAISON:24 ; ORDRE:326 | 13.11–14.11 | propriétaire / coordinateur | Allumages (LN, SMART L01/L02, Josan L03, L04–L11, marge, classe C ; « TOUT ALLUMER » ; josan.vorwarnen et josan.arbzg_tor éteints) | PAS EN PROD | valeurs en base, non lisibles sans lecture de la prod (interdite) ; les clés existent dans le code (ex. src/lib/echtzeitKarte.js:193 ln:ordre_reiter) |
| M3→M1:7 | 14.11 | coordinateur | rech : lot 39 « onglet 2025 » | PAS EN PROD | origin/m3/rech-2025-39-1114 @e8902c0214 |
| M3→M1:8 | 14.11 | coordinateur | lnp3 : branche 39 @7fc9c626d5 et 433050 | PAS EN PROD | origin/m3/fix-verw-2-reste-39-1113 ; 433050 sur origin/m1/e7-qcm-1113 |
| M3→M1:10 ; REPART:29 | 14.11 | coordinateur | D15 banc de rendu (app37) | PAS EN PROD | origin/m3/paie-39-d15-1113 @b89c3f5bcf |
| M3→M1:11 | 14.11 | coordinateur | paiea39 : D1 correction src/lib, B5 étapes 1-2 | PAS EN PROD | origin/m3/d1-lohn-mineurs-39-1113 ; origin/m3/b5-entscheidung-39-1113 @b5c8ad03a7 |
| M3→M1:12 | 14.11 | coordinateur | T40 étape 5 | PAS EN PROD | origin/m3/t40-e5-39-1113 @b7b9c5ef02 |
| M3→M1:13 | 14.11 | coordinateur | Tutoriel 13 chapitres (39) | PAS EN PROD | origin/m3/tutorial-13-39-1113 @58fdd91534 |
| M3→M1:15 | 14.11 04:43Z | propriétaire (TOUT ALLUMER) | Lohn-Einstellungen tranche 1 → 40 | PAS EN PROD | origin/m3/lohnein-t1-40-1114 @6295d9404d |
| TRANSFERT:26 | 13.11 | coordinateur | E1 / E7 (432970–432990) | PAS EN PROD | origin/m1/e7-qcm-1113 |
| TRANSFERT:1-11 | 13.11 20:13Z / 20:17Z | propriétaire | Transfert des 3/4 des fenêtres vers M5 ; jamais d'archive sans PASSÉ | PAS EN PROD | organisation des fenêtres, rien à poser dans le code |
