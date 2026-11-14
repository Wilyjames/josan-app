# AUDIT AX2-M1-2 — ordres de la tranche 2 de inbox M1 (709 messages), par M1.a3-sql (clone M5)
Mis à jour : 14.11 05:27Z. LECTURE SEULE. Référence : prod = origin/coord/train-ecrans-5 @86cba9abef ; 39 = a/train39b-1113 @536a7f2678 (seulement pour dire où est ce qui n'est pas en prod).
Sources lues : 58 (prio 0–1 sur 7 paquets) / 709 (ordre : DEMANDE, VERDICT, URGENT, JETON, BLOQUE d'abord ; puis INFO/RENDU/ACK par le sujet).
Lignes : 40. EN PROD : 25. PAS EN PROD : 12. Ordres de conduite (relance, passation, jeton seul, épingle de banc), sans objet en prod : 2. REFUSÉ PROPRIÉTAIRE : 1.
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
| …d5tu | 13.11 | propriétaire (via M3) | LN papier (3) : plusieurs dépôts sur la même Baustelle, chacun avec son Leistungszeitraum | PAS EN PROD : « LN-PAPIER-3|ln-papier-3|lnPapier3 » absent de la prod et du 39 |
| …cni0 | 13.11 | fenêtre (demande d'OUI) | A2' 431440 (fichiers orphelins) : manifeste ausstehend + NACH_32 | EN PROD : supabase/migrations/20261113432750_app_state_datei_waise_marke.sql:1 (même migration, renumérotée) |
| …3hst | 13.11 | coordinateur (jeton) | a3-app : gardes de mois clos T3-01/T3-02 sous planung:edit_monat_zu AUS | EN PROD : src/legacy/App.jsx:7917 |
| …3hst | 13.11 | coordinateur (jeton) | a3-app T6-01 : printLohnabrechnung (bulletin) sous AUS si les lignes changent | EN PROD : src/legacy/App.jsx:16138 |
| …gefk, …jsif | 13.11 | coordinateur (jeton) | A3-lib-07 : pastille Kunden du menu par kundeEntscheidung (App.jsx 362 et 4392) | PAS EN PROD : « kundeEntscheidung\(sd,n\) » : a/train39b-1113 src/legacy/App.jsx:4392 |
| …gefk, …xdde, …rk5w | 13.11 | coordinateur + audit | A3-lib-01/11 : dispoImport fusion jour par jour (jeton src/lib n°1) | EN PROD : src/lib/dispoImport.js:1786 ; src/lib/dispoImport.js:1228 |
| …r90f, …74hb | 13.11 | audit (chef-serveur-2) | lectures prod de 431220 (archivage sans attente, AN) et 431420 : conformité | EN PROD : supabase/migrations/20261112431220_m2_dokument_version_archivieren_ohne_warten.sql:1 ; supabase/migrations/20261112431420_m2_dokumente_ketten_einmal_vorher.sql:1 |
| …c7jr, …e6jf | 13.11 | fenêtre (tri des mineures 12-36) | mineures A2-partiels classes A et B : corrections sur m2/a2-partiels-mineures-1113 | PAS EN PROD : branche m2/a2-partiels-mineures-1113 @12a982274a |
| …dgqg, …ykwm | 13.11 | fenêtre (demande d'OUI) | épingles de banc (g2-arbzg l.241, p086 F1 l.111) : changement d'assertion de témoin | SANS OBJET EN PROD : ordre de conduite (pas de code) |
| …7oxs, …y4ie | 13.11 | audit (A2-droits) + fenêtre | A2-droits-03 : sonder.verdienst_eigen standard [] sous rechte:verdienst_eigen_leer AUS | EN PROD : src/lib/rechteKatalog.js:93 |
| …thom | 13.11 | coordinateur (OUI) | T18 : deux crons de sauvegarde (00:17/01:17 UTC) + garde heure de Berlin = 02 | PAS EN PROD : branche m1/t18-sicherung-1113 @cb8000f4a5 (dans le 39) |
| …xuyn, …aamx | 13.11 | fenêtre (jeton) | T4-03 : garde de simulation dans delP (× d'une case) | EN PROD : src/legacy/App.jsx:9448 |
| …lko6, …aamx | 13.11 | fenêtre (jeton) | T4-02 : zeitSitzt lit la valeur du champ au blur (wert) | PAS EN PROD : « clean\(wert!==undefined » absent de la prod et du 39 |
| …58i8 | 13.11 | audit (A2-sql) | A2-sql-24 F2 : retraits > 20 lignes de kvs_lohnsaetze jamais repris par le miroir | REFUSÉ PROPRIÉTAIRE (kvs:lohnsaetze) |
| …dkox | 13.11 | fenêtre (jeton) | A3-lib-12 : sakra-mappe lit k.tel puis k.telefon | PAS EN PROD : « k\.tel \|\| k\.telefon » : a/train39b-1113 src/lib/sakra-mappe.js:190 |
| …99lf | 13.11 | fenêtre (à trancher) | A2-partiels-09 : « Gelesen & verstanden » répond sur place à l'Aushang (Für dich, carte du chat), sous AUS | EN PROD : src/modules/anforderungen/fuerDichAnsicht.js:43 |
| …r0up, …0gd7 | 13.11 | audit (A.mig) | 432410 a3-sql : retour AN→AUS rend aussi attacl de fahrzeuge (revoke avant grant) | EN PROD : supabase/migrations/20261113432910_a3_fahrzeug_notiz_eng.sql:1 (même migration, renumérotée) |
