# AUDIT AX2-M1-2 — ordres de la tranche 2 de inbox M1 (709 messages), par M1.a3-sql (clone M5)
Mis à jour : 14.11 05:31Z. LECTURE SEULE. Référence : prod = origin/coord/train-ecrans-5 @86cba9abef ; 39 = a/train39b-1113 @536a7f2678 (seulement pour dire où est ce qui n'est pas en prod).
Sources lues : 180 (DEMANDE/VERDICT/URGENT/JETON/BLOQUE, 5 paquets sur 7) / 709 (ordre : DEMANDE, VERDICT, URGENT, JETON, BLOQUE d'abord ; puis INFO/RENDU/ACK par le sujet).
Lignes : 91. EN PROD : 46. PAS EN PROD : 35. Ordres de conduite (relance, passation, jeton seul, épingle de banc), sans objet en prod : 9. REFUSÉ PROPRIÉTAIRE : 1.
Preuve EN PROD :
- c'est le fichier:ligne du code d'app dans la prod (tests et .md exclus de la recherche), ou la migration du même nom dans l'arbre de la prod ;
- « renumérotée » = même fichier de migration sous un autre numéro.
PAS EN PROD : on nomme la branche ou le 39 qui porte le travail, sinon « absent de la prod et du 39 ».

| source (id du message) | date | qui l'a donné | ce qui était demandé | EN PROD (preuve) ou PAS EN PROD |
|---|---|---|---|---|
| …35t1 | 12.11 | coordinateur (bloquant terrain, propriétaire) | Stunden MA : ne pas compter la Schicht qui attend son Konstat (D2), comme le Lohn | EN PROD : src/modules/maDesign2/stunden/Stunden.jsx:24 |
| …35t1 | 12.11 | coordinateur (bloquant terrain, propriétaire) | MaSonstigeAntraege : le Vorschuss montre la coupe du Lohn | EN PROD : src/modules/antraege/components/MaSonstigeAntraege.jsx:26 |
| …0yqs | 12.11 | audit (A.mig) | T06 : migration 418450 (redéfinition, OUI) | EN PROD : supabase/migrations/20261113432320_t06_urlaub_aenderung_garde.sql:1 (même migration, renumérotée) |
| …55c5, …xlit, …02z9 | 12.11 | coordinateur + audit | conf2 418430 : une procuration ne doit pas être COPIÉE sur une autre Schicht (R2 bloquant, v2 OUI) | EN PROD : supabase/migrations/20261112418430_conf2_stellvertretend_ad5_garde.sql:1 |
| …cvvo, …p6tk, …rji3, …1ib8, …18v4, …w2k6 | 12.11 | coordinateur (ordre du propriétaire) | relance « reprends où tu t'es arrêté », puis passation M1 donnée et annulée | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …usoe, …ukfv | 12.11 | audit (A.chef-lib) | fiches docs/schalter des 8 interrupteurs ba-01 (t21, ba11, t24, t26…) | EN PROD : docs/schalter/notify-id-stabil.md:1 |
| …xwlf, …p8ha, …t873, …reic | 12.11 | coordinateur + audit | r7xm : state:unterkunft_probleme vidé par le reset d'usine (global.js l.465) et sauvé (backup.js:279), carte echtzeit régénérée | PAS EN PROD : « state:unterkunft_probleme » absent de la prod et du 39 ; « state:unterkunft_probleme » absent de la prod et du 39 ; branche m1/ba-18-t03-v2-1113 @f70bdbf473 |
| …2n9c | 12.11 | audit (A.mig) | ln-04 : migration 418550 (idempotence de 6 RPC LN) | EN PROD : supabase/migrations/20261112418550_s_chantier_ln_idempotenz_je_ln.sql:1 |
| …2n9c | 12.11 | audit (A.mig) | 418540 : mitarbeiter.write | EN PROD : supabase/migrations/20261112418540_s_chantier_foto_eigen_schalter.sql:1 |
| …bh3g | 12.11 | audit (A.mig) | dat-05 : migration 418600 (segments de fichiers par diff) | EN PROD : supabase/migrations/20261112418600_s_chantier_datei_segment_zeilen.sql:1 |
| …k12p | 12.11 | coordinateur | FAUTE-KRAFTSTOFF-02 (@7880ff5030) à l'express santé, si aucun profil ne perd rien | EN PROD : commit 7880ff5030 ancêtre de la prod (src/modules/kraftstoff/repository.js) |
| …3wor, …k12p | 12.11 | coordinateur + audit | 418420 (t03) : bloc ausstehend au manifeste | PAS EN PROD : migration 20261112418420 (m1_unterkunft_probleme_fall.sql) : ni prod ni 39 |
| …af9m | 13.11 | coordinateur (M3) | T6-03 : « tout libérer » s'arrête au 1er échec et ne marque que ce qui est parti (speicherAlle.js) | PAS EN PROD : « alleUploadsFreigeben » absent de la prod et du 39 |
| …jpzq | 13.11 | audit (chef-serveur-2) | T38/R16 R2 : sceau de purge, migration 432380 | PAS EN PROD : migration 20261113432380 (t38r16_s2_purge_siegel.sql) : ni prod ni 39 |
| …2pfq | 13.11 | fenêtre → nav37 | W2-VITESSE : bancs navigateur de m1/ba-17-w2-37-1113 | EN PROD : branche m1/ba-17-w2-37-1113 @5c62902551 entièrement dans la prod |
| …d0p4 | 13.11 | fenêtre (demande d'OUI) | verw-c 01/02/08 : constats renommés hors collecte (.rouge.constat.js), interrupteurs AUS | PAS EN PROD : branche m2/verw-c-38-1113 @5963b21cbd |
| …93f4 | 13.11 | fenêtre (bloqué) | FAUTE-06 : porte nachfuehren, droit kontrolle_vorbereiten (5 rouges neufs, 06 sort ou régénération) | EN PROD : src/lib/rechteKatalog.js:158 |
| …ahii | 13.11 | fenêtre (reco) | 21 : clôture du mois refusée avec des Konstats ouverts, sous abschluss.durchfuehrung_pflicht AUS | EN PROD : src/modules/abschluss/logic.js:601 |
| …ahii | 13.11 | fenêtre (reco) | 22 : « Alle offenen bestätigen » n'écrase plus un « nicht durchgeführt » (gesehen) | EN PROD : src/modules/durchfuehrung/repository.js:243 |
| …rucs | 13.11 | coordinateur (priorité n°1 du propriétaire) | LN papier par défaut, « selbst hochladen » partout (express a/express-ln-papier-1113), clé ln:vorbereitet_nur_auf_wunsch | EN PROD : src/lib/dokument/planFolger.js:149 |
| …0i6d | 13.11 | coordinateur (M3, demande de jeton) | T36 W2 : MonatView sort d'App.jsx dans src/modules/statistik/MonatView.jsx (remplacement seul) | PAS EN PROD : « function MonatView » absent de la prod et du 39 ; branche m3/t36-w2-37-1113 introuvable |
| …ja76, …mjko, …gx7f | 13.11 | coordinateur (jeton) + audit | A2-ma-16 : lageMitarbeiter reçoit `zaehlt` (Deine Lage = Heute) | EN PROD : src/lib/smart/lageMitarbeiter.js:123 |
| …d5tu, …yjbz | 13.11 | propriétaire (via M3) + coordinateur (GO) | LN papier (1)(2) : aucun LN « vorbereitet » sauf commandé, « selbst hochladen » toujours (express @5899d6dff3) | EN PROD : commit 5899d6dff3 ancêtre de la prod (src/lib/echtzeitKarte.js) |
| …d5tu, …8veo | 13.11 | propriétaire (via M3) | LN papier (3) : plusieurs dépôts sur la même Baustelle, chacun avec son Leistungszeitraum | EN PROD : src/lib/lnPapierMehrfach.js:1 |
| …cni0 | 13.11 | fenêtre (demande d'OUI) | A2' 431440 (fichiers orphelins) : manifeste ausstehend + NACH_32 | EN PROD : supabase/migrations/20261113432750_app_state_datei_waise_marke.sql:1 (même migration, renumérotée) |
| …3hst | 13.11 | coordinateur (jeton) | a3-app : gardes de mois clos T3-01/T3-02 sous planung:edit_monat_zu AUS | EN PROD : src/legacy/App.jsx:7917 |
| …3hst | 13.11 | coordinateur (jeton) | a3-app T6-01 : printLohnabrechnung (bulletin) sous AUS si les lignes changent | EN PROD : src/legacy/App.jsx:16138 |
| …gefk, …jsif | 13.11 | coordinateur (jeton) | A3-lib-07 : pastille Kunden du menu par kundeEntscheidung (App.jsx 362 et 4392) | PAS EN PROD : « kundeEntscheidung\(sd,n\) » : a/train39b-1113 src/legacy/App.jsx:4392 |
| …gefk, …xdde, …rk5w | 13.11 | coordinateur + audit | A3-lib-01/11 : dispoImport fusion jour par jour (jeton src/lib n°1) | EN PROD : src/lib/dispoImport.js:1786 ; src/lib/dispoImport.js:1228 |
| …r90f, …74hb, …xyz4, …jnao | 13.11 | audit (chef-serveur-2) | lectures prod de 431220 (archivage sans attente, AN) et 431420 : conformité | EN PROD : supabase/migrations/20261112431220_m2_dokument_version_archivieren_ohne_warten.sql:1 ; supabase/migrations/20261112431420_m2_dokumente_ketten_einmal_vorher.sql:1 |
| …c7jr, …e6jf | 13.11 | fenêtre (tri des mineures 12-36) | mineures A2-partiels classes A et B : corrections sur m2/a2-partiels-mineures-1113 | PAS EN PROD : branche m2/a2-partiels-mineures-1113 @12a982274a |
| …dgqg, …ykwm | 13.11 | fenêtre (demande d'OUI) | épingles de banc (g2-arbzg l.241, p086 F1 l.111) : changement d'assertion de témoin | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …7oxs, …y4ie | 13.11 | audit (A2-droits) + fenêtre | A2-droits-03 : sonder.verdienst_eigen standard [] sous rechte:verdienst_eigen_leer AUS | EN PROD : src/lib/rechteKatalog.js:93 |
| …thom | 13.11 | coordinateur (OUI) | T18 : deux crons de sauvegarde (00:17/01:17 UTC) + garde heure de Berlin = 02 | PAS EN PROD : branche m1/t18-sicherung-1113 @cb8000f4a5 (dans le 39) |
| …xuyn, …aamx | 13.11 | fenêtre (jeton) | T4-03 : garde de simulation dans delP (× d'une case) | EN PROD : src/legacy/App.jsx:9448 |
| …lko6, …aamx | 13.11 | fenêtre (jeton) | T4-02 : zeitSitzt lit la valeur du champ au blur (wert) | PAS EN PROD : « clean\(wert!==undefined » absent de la prod et du 39 |
| …58i8 | 13.11 | audit (A2-sql) | A2-sql-24 F2 : retraits > 20 lignes de kvs_lohnsaetze jamais repris par le miroir | REFUSÉ PROPRIÉTAIRE (kvs:lohnsaetze) |
| …dkox, …5x04 | 13.11 | fenêtre (jeton) | A3-lib-12 : sakra-mappe lit k.tel puis k.telefon | PAS EN PROD : « k\.tel \|\| k\.telefon » : a/train39b-1113 src/lib/sakra-mappe.js:190 |
| …99lf | 13.11 | fenêtre (à trancher) | A2-partiels-09 : « Gelesen & verstanden » répond sur place à l'Aushang (Für dich, carte du chat), sous AUS | EN PROD : src/modules/anforderungen/fuerDichAnsicht.js:43 |
| …r0up, …0gd7 | 13.11 | audit (A.mig) | 432410 a3-sql : retour AN→AUS rend aussi attacl de fahrzeuge (revoke avant grant) | EN PROD : supabase/migrations/20261113432910_a3_fahrzeug_notiz_eng.sql:1 (même migration, renumérotée) |
| …svvp | 13.11 | fenêtre (à trancher) | A2-partiels-13 : un oui donné pour le remplaçant A retombe à « offen » si l'on choisit B (ketten.ja_an_ersatz AUS) | EN PROD : src/lib/ketten/repository.js:1248 |
| …6oh6 | 13.11 | coordinateur (M3, conflit de plage) | T36 W2 MonatView : au 38 ou après t28 / noms-c4 | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …w65b, …99lf | 13.11 | fenêtre (faute à part) | wochenplan_senden se ferme par « Gesehen » sur place (anforderungen.antwort_vor_ort AUS) | EN PROD : src/modules/anforderungen/fuerDichAnsicht.js:43 |
| …fwfr | 13.11 | fenêtre (à trancher) | A2-partiels-14 : un dossier de chaîne sans aucun oui ne compte plus dans « läuft » (ketten.vorbereitet_nicht_laeuft AUS) | EN PROD : src/lib/ketten/ketteKompass.js:166 |
| …t2w7 | 13.11 | fenêtre (à trancher) | A2-partiels-20 : la porte de clôture refuse aussi le mois en cours (abschluss.laufender_monat_zu AUS) | EN PROD : src/modules/abschluss/repository.js:461 |
| …6jwp | 13.11 | fenêtre (à trancher) | A2-partiels-35 : le texte de la bande « Dringend » dit tout ce qu'elle range | EN PROD : src/modules/mitteilungen/warteschlange.js:306 |
| …rh6k, …bbxb | 13.11 | propriétaire (hotfix, via M3) | Rechnungsausgang Excel v5 : import par numéro, rechargement en fusion sans perte, plusieurs factures par Baustelle (registerV5.js) | EN PROD : src/legacy/App.jsx:17227 |
| …uvel, …d6bn, …f9qv, …8vn7, …dl5h | 13.11 | coordinateur / fenêtres | gel du 37 non tenu, parts de la suite 37, banc vitest demandé pour la vérif ALLUMAGE-37 (pas d'écrans à la main) | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …i9b3 | 13.11 | fenêtre (demande d'OUI) | assets 142 → 140 : KraftstoffEinstieg rattaché à geteilt-ma (chunk-plan MA_EIGEN) | EN PROD : scripts/lib/chunk-plan.mjs:50 |
| …l39t | 13.11 | coordinateur (M3) | T02-t09 : photos véhicule (commit 26a205b1e9), rouge neuf audit-ba01-protokoll-geste ④ | PAS EN PROD : commit 26a205b1e9 dans a/train39b-1113, pas en prod |
| …khgo, …y5b9, …z9pl, …ttsr, …l5ed, …bsw2, …a7qd | 13.11 | fenêtre (C6) | C6 : SELECT agrégés et harnais local à jouer en prod par M1 (lecture seule, preuve « qui perd » des clés #209–#213) | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …dngr, …2j26 | 13.11 | coordinateur (chef-37) | T33 tutorial sort du 37 (barrel dans la coque d'App.jsx), part au 38 | EN PROD : branche m3/t33-37-1113 @e8248a5b8e entièrement dans la prod |
| …dngr, …2j26 | 13.11 | coordinateur (chef-37) | A2-ma-07 (MaterialBlattFoto) reverté du 37 | EN PROD : src/modules/maB3/MaterialBlattFoto.jsx:9 |
| …dngr | 13.11 | coordinateur (chef-37) | correctif T42 @0010155227 fusionné au 37 | EN PROD : commit 0010155227 ancêtre de la prod (src/modules/unterkunft/angebotZurUnterkunft.js) |
| …04bk, …j6r6, …2j26, …a2d3, …wz7f | 13.11 | coordinateur | blocs FAKTEN rueckRepository.validieren / zuruecknehmen #CLOSED MONTH (wagon a2-gestes-fix) | EN PROD : scripts/v10/lauf4/kontrollen.mjs:2399 |
| …01dk | 13.11 | audit (A.mig) | 432540 : sonder.verdienst_eigen « ohne Wirkung » (erklaerung), train 38 | EN PROD : supabase/migrations/20261113432540_m2_verdienst_eigen_ohne_wirkung.sql:1 |
| …qau6, …vopo | 13.11 | fenêtre (audit rein.rouge) | a2-durch 02 : le Tausch se lit à sa date (schichtRef.datum) | PAS EN PROD : « schichtRef\.datum » absent de la prod et du 39 ; branche m2/a2-durch-min4-1113 @4b95fd55cf (dans le 39) |
| …qau6, …vopo | 13.11 | fenêtre (audit rein.rouge) | a2-durch 04 : un Ausfall en attente reste la Schicht du MA, pas « storno » | PAS EN PROD : branche m2/a2-durch-min4-1113 @4b95fd55cf (dans le 39) |
| …qau6, …vopo | 13.11 | fenêtre (audit rein.rouge) | a2-durch 03 : « ln » et « stellungnahme » visibles seulement à qui décide, sous AUS (décision M1 demandée) | PAS EN PROD : branche m2/a2-durch-min4-1113 @4b95fd55cf (dans le 39) |
| …y0c7, …a2hc, …hdjy, …q6kl, …wuqi, …kphr | 13.11 | fenêtres / coordinateur | incident navigateur T07 (p033-f1, Chrome complet, 36 refusées), parts gp-01/gp-03, épingle n158, GO 37, ②bis latent, 2 bancs nav neufs | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …52jo | 13.11 | audit (A.mig) | 432530 torWache/MA : greffe de app_state_schreibbar (OUI sur 592c14a6) | EN PROD : supabase/migrations/20261113432530_m2_app_state_ma_schreiben_nur_regel.sql:1 |
| …kg4h, …gz3x, …pzse, …2e0h | 13.11 | coordinateur (chef-37) | T03 v2 : cas « Unterkunft-Problem » dans unterkunftProblemMelden (problemFall.js, UK_PROBLEM_SCHALTER), reverté du 37 | PAS EN PROD : « UK_PROBLEM_SCHALTER » absent de la prod et du 39 ; branche m1/ba-18-t03-v2-1113 @f70bdbf473 |
| …zqfu, …g8c2, …53t0 | 13.11 | propriétaire (via M3) | profil Geschäftsführung restructuré L1-L4 (Aufgabenblick, Kontrolle par Abteilung) sous gf:profil_v2 AUS | PAS EN PROD : « gf:profil_v2 » : a/train39b-1113 src/modules/koordination/components/GfAufgabenblick.jsx:6 |
| …knm7, …p5ij, …s3nh | 13.11 | propriétaire (via M3) | gf38 L5 : Leitlinien modifiables par le GF, migration 432570 (schreibmatrix) + roles.js l.1695 | PAS EN PROD : migration 20261113432570 dans a/train39b-1113 seulement |
| …1sep | 13.11 | propriétaire (accord explicite) | remettre sur « aus » EN PROD l'interrupteur d'une carte de la Lage (clé à identifier par M1) | PAS EN PROD dans le code : valeur de app_config en prod (mise sur AUS), invisible dans l arbre, la clé n est pas nommée dans le message, preuve à lire dans la réponse de M1 sur le bus |
| …i6tc | 13.11 | coordinateur (chef-37) | PT409 a3-sql (OUI A.mig 432560) : 2 épingles 40001 → PT409 | EN PROD : supabase/migrations/20261113432560_pt409_konto_gedaechtnis.sql:1 |
| …nr1r | 13.11 | coordinateur (chef-37) | T38/R16 (a) 431120 : policy pruefer_zugang_lesen dans la forme d'avant (parité S-INDEX-03) | EN PROD : supabase/migrations/20261112431120_m2_t38_r16_pruefer_zugang.sql:1 |
| …9fjs | 13.11 | fenêtre | a2-plan-09-nacht : OUI src/lib (jeton n°9) | PAS EN PROD : branche m2/a2-plan-09-nacht-1113 @a51c55cd1f |
| …n4uy, …zhu1 | 13.11 | audit (A.mig) | b1 ⑥ : 431160 → 432580, app_state_ma_zellen + _stand avec leur classe (tabellen_klassen) | EN PROD : supabase/migrations/20261113432580_m2_ma_zellen_index.sql:1 |
| …vtd3 | 13.11 | coordinateur (M4) | a2-ma-07 : merge de la prod 37 + revert de 206423872a sur m1/a2-ma-07-38-1113 | PAS EN PROD : branche m1/a2-ma-07-38-1113 @9c292fe6ca (dans le 39) |
| …2s13, …u5rv, …5m3b, …lxvn, …225t, …1qa8, …qud1, …0w2r, …rryc, …34xs, …2vlq | 13.11 | coordinateur (M4, ordre du propriétaire) | jumelles sur le compte M4 (fiche, PASSÉ, arrêt) ; renfort de lots de suites (37, t03 v2), passes nav | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …lt3v, …ctvm, …0avx, …9ow4 | 13.11 | coordinateur (M4, propriétaire : app lente) | arrêt immédiat de toute lecture répétée de la prod (70 % du temps de base = nos outils) | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …yf6d, …rgv8 | 13.11 | coordinateur (chef-38) | A2-gestes-03 : garde « mois clos » de rueck (43c5034d72) gardée au 38, avec ses FAKTEN | EN PROD : commit 43c5034d72 ancêtre de la prod (src/modules/bestaetigung/befehle.js) |
| …yf6d, …rgv8 | 13.11 | coordinateur (chef-38) | 2 gestes du 03.12 « monat-zu » avec des id RÉELS du monde de banc (proposition, posée au gel) | PAS EN PROD : branche m1/a2-gestes-drehbuch-38-1113 introuvable |
| …f81d | 13.11 | coordinateur (M4, ordre du propriétaire « tout maintenant ») | A3-lib-02 bedarfsprognose | PAS EN PROD : « A3-lib-02 » : a/train39b-1113 src/lib/bedarfsprognose.js:213 |
| …f81d | 13.11 | coordinateur (M4, ordre du propriétaire) | A3-lib-04 befaehigungen | PAS EN PROD : « A3-lib-04 » : a/train39b-1113 src/lib/befaehigungen.js:179 |
| …f81d, …pnqg | 13.11 | coordinateur (M4, ordre du propriétaire) | A3-lib-03 eigene-unterweisungen sous interrupteur AUS neuf (unterweisungSchalter.js) | PAS EN PROD : « A3-lib-03 » : a/train39b-1113 src/lib/eigene-unterweisungen.js:56 |
| …f81d | 13.11 | coordinateur (M4, ordre du propriétaire) | A3-lib-06 entscheidungen | PAS EN PROD : « A3-lib-06 » : a/train39b-1113 src/lib/entscheidungen.js:1331 |
| …f81d | 13.11 | coordinateur (M4, ordre du propriétaire) | A3-lib-14/15 treffpunkt | PAS EN PROD : « A3-lib-1[45] » : a/train39b-1113 src/lib/treffpunkt.js:39 |
| …f81d | 13.11 | coordinateur (M4, ordre du propriétaire) | A3-lib-08 akteZuordnen (akte.js) | PAS EN PROD : « A3-lib-08 » : a/train39b-1113 src/lib/akte.js:236 |
| …f81d | 13.11 | coordinateur (M4, ordre du propriétaire) | A3-lib-10 ohneArchivierte(namen, sd, weeks) | PAS EN PROD : « A3-lib-10 » : a/train39b-1113 src/lib/baustellenArchiv.js:22 |
| …pnqg | 13.11 | coordinateur (M4) | App.jsx 4392-4394 (pastille Kunden) en file après les 2 hotfix | PAS EN PROD : « kundeEntscheidung\(sd,n\) » : a/train39b-1113 src/legacy/App.jsx:4392 |
| …qnjw | 13.11 | coordinateur (M4, ordre du propriétaire) | PROGRAMME-ALLUMAGE : ordre, date et SQL de chaque clé (après 37, après 38, clés livrées AUS), C6 dehors | PAS EN PROD dans le code : valeurs app_config en prod (allumages), invisibles dans l arbre |
| …q6m8 | 13.11 | coordinateur (chef-38) | A3-01 : merge du 37 @3bba dans la branche, manifeste en UNION | PAS EN PROD : commit ce4a8bd17b dans a/train39b-1113, pas en prod |
| …l9ib | 13.11 | coordinateur (chef-38) | smart-ki : merge du 37 @3bba, 5 conflits en UNION (dont rechteKatalog.js sous jeton) | PAS EN PROD : branche m2/s-ki37-1113 @3af1091e43 (dans le 39) |
| …vfqc, …rpmb, …s7ip, …gi2p | 13.11 | coordinateur (M4, ordre du propriétaire) | allumage 37 : vorwarnen / morgen_abend / 312 suspendus ; A, C, D2, D3, D5 après contrôle CSS ; auftragsbuch_server interdit ; kein_modell attend le propriétaire | PAS EN PROD dans le code : valeurs app_config en prod, invisibles dans l arbre |
| …kacj, …apy1 | 13.11 | propriétaire (règle, via M4) | contrôle visuel CSS (390 et 1440, clair et sombre, chaque rôle) avant toute clé allumée et tout hotfix d'écran | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …gj9m | 13.11 | propriétaire (via M4) | ArbZG désactivé aujourd'hui (planung:arbzg_streng = aus staging puis prod) | PAS EN PROD dans le code : valeur app_config en prod (aus), invisible dans l arbre |
| …gj9m | 13.11 | propriétaire (via M4) | hotfix GF client de l'ArbZG posé en prod @1e9ec7af02 | EN PROD : commit 1e9ec7af02 ancêtre de la prod |
| …gj9m | 13.11 | propriétaire (via M4) | ArbZG : compter la PAUSE réelle du plan, pas seulement la pause légale minimale (arbzgArbeitsMinuten) | EN PROD : src/lib/arbzg.js:102 |
| …2ehj | 13.11 | coordinateur (M4) | a2-ma : ligne mtFoto de la prod remise sur la branche fix, fixture maplan-e1 | EN PROD : src/modules/maB3/MaterialMa.jsx:4 |
