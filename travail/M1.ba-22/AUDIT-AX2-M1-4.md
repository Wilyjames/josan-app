# AUDIT-AX2-M1-4 — axe 2 (par les ordres), paquet AX2-M1-4

Fenêtre : M1.ba-22. LECTURE SEULE. Liste : travail/M5/ax2/AX2-M1-4.txt (709 messages).
Prod de référence : origin/coord/train-ecrans-5 @86cba9abef (appelée « prod » ci-dessous).
Méthode : grep / ls-tree / merge-base sur @86cba9abef ; aucune lecture de staging ni de prod.
« Ancêtre » = la tête du wagon est ancêtre de @86cba9abef.

## En tête
- Mis à jour : 14.11 05:30Z (version 1).
- Sources lues : 77 / 709 (tous les DEMANDE, VERDICT, URGENT, BLOQUE ; aucun JETON dans la liste). INFO / RENDU / ACK : à suivre par sujet.
- Lignes : 40. EN PROD : 29. PAS EN PROD : 11.

## Lignes
| source | date | qui | ce qui était demandé | EN PROD / PAS EN PROD |
|---|---|---|---|---|
| …zk6f, …r19g | 11.11 | coordinateur (A) | rev-rechte sort du 31, remonte au 32 sans rôles nommés en dur dans 303000 | PAS EN PROD : sorti au 32 (revert 662479e7c7 dans la prod) ; migration 303000 rechte_setzen absente de supabase/migrations ; branche a/rev-rechte-1111 |
| …0sfl, …e2qi, …k1z4, …xj06 | 11.11 | coordinateur (A, A.file) | rev-verlauf sort du 31, remonte au 32 avec le lot L | EN PROD : supabase/migrations/20261111304200_rev_verlauf_h5_direkt_lesen.sql:30 ; tête 2af3435417 ancêtre |
| …nkqo, …f840, …y7ej, …xj06 | 11.11 | coordinateur (A) | rev-statistik : ne pas fondre sur la vieille base, refusionner d39850566f puis fondre | EN PROD : squash eb2b317348 (train 33) ; src/modules/statistik/wirtschaft.js:162 |
| …dfho | 11.11 | coordinateur (A.file) | lot-g sort du 31 (conflit klaerung.js), fond plus tard | EN PROD : supabase/migrations/20261111107000_lot_g_nummer_ziehen.sql ; fusion 942304db91 (train 33) |
| …bde5, …47bf, …uove | 11.11 | coordinateur (A) | lot-d sort du 31 (tabellen_klassen) ; mesurer les bancs lecteurs de storage.js | EN PROD : supabase/migrations/20261111104000_lot_d_feld_merge_kern.sql ; pose ca76053d3b (train 34) |
| …lzex | 11.11 | coordinateur (A) | rev-anforderungen : résoudre le bloc MaFuerDich.jsx puis fondre | EN PROD : fonte 6b77a78aa5 (train 31) ; tête 41b1ab62ce ancêtre |
| …4rsf | 11.11 | coordinateur (A) | c-antraege wagon 2 sort du 31, remonte au 32 | EN PROD : fonte 68a9193116 (train 32b) ; tête c2f5b6f124 ancêtre |
| …jsxy, …1u92, …hn9d, …fvb1, …p879, …4r23 | 11.11 | coordinateur (A) | rev-chat : union AlleMitarbeiterKanal.jsx, rebaser sur d39850566f, puis fondre | EN PROD : supabase/migrations/20261111208000_chat_faeden_nebendaten_verschieben.sql ; src/components/AlleMitarbeiterKanal.jsx présent |
| …6ohw, …s9kd | 11.11 | coordinateur (A) | r28 sort du 31 (stornieren sans verrou de mois), remonte au 32 | EN PROD : supabase/migrations/20261111305000_uk_bedarf_soll_ohne_doppel.sql ; tête 37d6294bc6 ancêtre |
| …vrcy | 11.11 | coordinateur (A) | r29 : rendre les codes des bancs voisins sur l'arbre fusionné | EN PROD : fonte 22b60d4b01 (train 32) ; tête 0444ff6f9f ancêtre |
| …s9dk | 11.11 | coordinateur (A) | rev-notifications sort du 31 (banc wortlaut-477), remonte au 32 | EN PROD : 3e77ab7be1 « défait le retrait » ; tête 81237a0a5d ancêtre |
| …rj88 | 11.11 | coordinateur (A) | rev-todo sort du 31 (banc apporté non rejoué), remonte au 32 | EN PROD : src/modules/todo/__tests__/mod-todo-1111.test.jsx ; 5a3e3dd09f ; tête 25e755ef63 ancêtre |
| …j2be, …v8v0 | 11.11 | coordinateur (A) | rev-ln sort du 31 (héritage, sceaux morts), remonte au 32 | EN PROD : supabase/migrations/20261111306000_ln_ma_digital_schalter.sql ; tête 57a0da56da ancêtre |
| …9yfx | 11.11 | coordinateur (A) | rev-ma-design sort par cascade (maDigital.js absent), remonte avec rev-ln | EN PROD : src/modules/maDesign2/plan/lnDigitalAn.js ; f9a8dc1979 ; tête 7a09d56683 ancêtre |
| …k7d5, …dm4q, …7vfs, …z9hu, …kutg, …acyz | 11.11–12.11 | coordinateur (A, A.file, A.u-app1, A.chef-uniques) | lot-c fond en dernier, rebasé sur d39850566f, conflits backendFlag.js / files.js tranchés, 4 rouges corrigés | EN PROD : squash 70bdcc54d4 (train 33, résolution a/u-app1-lotc-fusion-1111) |
| …ly3f, …acyz | 11.11 | coordinateur (A.file) | lot-h fondu, banc hotfix-0611-rpc-woche à rejouer | EN PROD : refonte 9e1c0e67ff (train 32) ; tête e6b35ddcbc ancêtre |
| …7s5l, …lkiq, …ag9x, …stmw, …c1zl, …0m2h, …v2kq | 11.11 | coordinateur (A.file, A.chef-train) | lot L : jamais en fusion directe ; rebâtir, banc c-eventlog au compte relatif | EN PROD : supabase/migrations/20261111111960_lot_l_stunden_wa_bleibt_dem_ln_manager.sql ; tête 70fcdfe599 ancêtre |
| …eih8 | 11.11 | coordinateur (A.chef-train) | lot L ne doit pas écraser s-edge (fuite geheim_detail dans notify) | EN PROD : « geheim_detail » absent de supabase/functions (grep vide sur la prod) |
| …3r0q, …jfgh | 11.11 | coordinateur (A, A.file) | rev-dispoteam sort au 33, rebasé sur d39850566f | EN PROD : squash 32c5eeecb4 (train 33) |
| …5iak | 11.11 | coordinateur (A.file) | rev-mateam sort au 33 (conflit TeamMaB1.jsx avec lot-m) | EN PROD : fonte t-mateam b63bd9cf34 ; tête fb1ba0aaf5 ancêtre |
| …ikeh | 11.11 | coordinateur (A.chef-train) | StabilesFeld : fontSize 12 hors échelle, passer à l'échelle | EN PROD : src/components/StabilesFeld.jsx:109 (fontSize "var(--fs-xs)") ; f7f530bd17 |
| …xcur | 11.11 | coordinateur (A.chef-train) | uhrzeit-schreibweise : trancher 7:00 contre 07:00 | EN PROD : src/modules/durchfuehrung/__tests__/mod-durchfuehrung-1111-uhrzeit-schreibweise.test.js:30 (07:00) ; 0d85c1db62 |
| …ii1c | 11.11 | coordinateur (A.chef-train) | pd-doku-wochen-n1 : le correctif N+1 marche, retourner le banc (it.fails) | EN PROD : src/__tests__/m2-s-chantier/pd-doku-wochen-n1.test.js:53 (ex-it.fails, rendu en constat déclaré) |
| …0l41 | 11.11 | coordinateur (A) | c-lohn1 : écrire le runbook des clés lohn:buero_freigabe_tueren et lohn:buero_korrektur_uhr | EN PROD : docs/schalter/lohn-c-lohn1-1111.md:19 et :23 |
| …l699, …yjil, …8gie | 11.11 | propriétaire (par M2) | HOTFIX-FLOTTE F-BEDARF : avis de Bedarf Fuhrpark, adresse = Treffpunkt résolu, récapitulatif de la semaine | EN PROD : express 31g d9e9e62d4a (m2/express-flotte-1111) |
| …g5zy, …cvd2, …6xnb | 11.11 | propriétaire (par M2) | HOTFIX-FLOTTE K-PROGNOSE : prévision Kraftstoff sur le plan seul, ponctuel à part, Buchhaltung Kraftstoff | EN PROD : ef6029d99e (K-PROGNOSE 1) et d9e9e62d4a ; src/modules/kraftstoff/components/LeitstandAnfragen.jsx:26 (kraftstoffPrognose) |
| …1vny | 11.11 | propriétaire (par A) | Leitstand Kraftstoff : Freigabe, Neu von Mitarbeitern, Ausgabe/Rückgabe classés par Tag / KW / Monat | EN PROD : src/modules/kraftstoff/components/LeitstandAnfragen.jsx:655 (useZeitOrdnung("anfragen","tag")) |
| …9yra | 11.11 | audit (M1.ba-07) | Rentabilität : jamais « Grün 100 % » sur un Lohn provisoire | EN PROD : src/modules/statistik/wirtschaft.js:162 et components/WirtschaftCockpit.jsx:173 (lohnVorlaeufig, ba-07 F7) |
| …rxuc | 12.11 | audit (M1.ba-01) | sceau mort kanalRepository.senden ohne-r2 à corriger | EN PROD : 589fba3dab « kanalRepository.senden prend son rueckweg » ; src/modules/ln/kanalRepository.js |
| …2a0p | 13.11 | coordinateur (M1) | josan.vorwarnen reste AUS ; seul M1 la rallume | EN PROD (code) : src/modules/assistent/josanSchalter.js:20 ; JosanVorwarnung.jsx:8 (AUS = rien calculé). État de la clé en prod : non lu (règle) |
| …9w47 | 13.11 | propriétaire (par M3) | lnp3 (plusieurs dépôts papier par Baustelle) en express n° 2, sous la clé ln:vorbereitet_nur_auf_wunsch | EN PROD : pose n° 9 6cbe40f20c ; src/lib/dokument/planFolger.js:527. Clé allumée ou non : non lu (règle) |
| …bcm7 | 13.11 | propriétaire (par M3) | Rechnung : Zuordnung depuis le tableau Excel Rechnungsausgang, recharge sans perte, plusieurs factures par Baustelle | EN PROD : pose n° 5 4f94e9ce81 (clé AUS) ; docs/schalter/rechnung-register-v5.md ; src/modules/lohn/rechnungsausgangImport.js |
| …w51c | 13.11 | propriétaire (par M4) | Urlaub au prorata : à enlever, rien ne réduit les jours saisis | EN PROD : clé lohn:urlaub_anteilig absente de src et supabase (grep vide) |
| …jk4s (2), …w128 | 13.11 | propriétaire (par M4) | oubliés n° 2 : T18 sauvegardes, wagon, au 38 | EN PROD : supabase/migrations/20261113432700_t18_sicherung_robot.sql (renuméroté) |
| …jk4s (3), …w128 | 13.11 | propriétaire (par M4) | oubliés n° 3 : A2' 431440, fileindex Dispo 432350, masque Verlauf des sortis 432360 | EN PROD pour A2' et fileindex : 20261113432750_app_state_datei_waise_marke.sql, 20261113432770_app_state_fileindex_dispo_eng.sql. PAS EN PROD pour le masque Verlauf (a2_verlauf_austritt_stundenlohn absente ; tête 7c8cb15515) |
| …jk4s (5), …w128 | 13.11 | propriétaire (par M4) | oubliés n° 5 : A2-sql mineures, a2-partiels 06, a2-modules mineures | EN PROD pour A2-sql : 20261113432800_a2m_buero_tag_storniert.sql (et 9 sœurs a2m_*). Partiels 06 @12a982274a et modules @ebd47be25b : non ancêtres, aucune trace — PAS EN PROD |
| …jk4s (1), …w128 | 13.11 | propriétaire (par M4) | oubliés n° 1 : T48 Bautagebuch v2 au 38 | PAS EN PROD : t48_bautagebuch_eintrag absente ; tête 5eb5aae7b2 non ancêtre |
| …jk4s (4), …w128 | 13.11 | propriétaire (par M4) | oubliés n° 4 : R2 purge 432380 | PAS EN PROD : t38r16_s2_purge_siegel absente ; tête b909d071fb |
| …jk4s (6–12), …w128 | 13.11 | propriétaire (par M4) | oubliés n° 6 à 12 : L07 Josan G3, T33-38, T28, T10 Kaution, uk-06/07 planSammel, ba-05 wagon 2, cloche Team client, nurLesen TeamChat, T01 warteschlange, ba07-07, l-audit-mix, ba-06, a2-ma-19 | PAS EN PROD : têtes d631e38201, 3b47743b84, c8d52e866e, 15b3c7ea53, b7925f6002, c33b1dec9b, c5090fbb01, a00889dcc4, db2c8225ea, 9c03195c94, 2c0d64cc2, 5ca5f3908c, 30acf0350d, c246ac39fc non ancêtres ; aucune trace dans le journal. Exception : idempotence wocheArchivieren EN PROD (0de814f4ba, train 37) |
| …jk4s (13–16), …w128 | 13.11 | propriétaire (par M4) | oubliés paie n° 13 à 16 : décisions Lohn A–G, l-audit-lohn 1/2/3, paquet s-lohn04, Verwaltung AV-02/AD-2/AD-3, chaque clé AUS | PAS EN PROD : têtes f430fb0cae, bdba06a317, 22c04da55e, 1128782475, 73b8e70f30 … 85772f5042 non ancêtres ; m2_rechte_je_konto / m2_fzteam_* absentes ; aucune trace « entscheide_1111 » |
| …c7a2 | 13.11 | propriétaire (par M4) | contrôle visuel CSS avant toute clé allumée en prod | PAS EN PROD : règle de travail, jamais écrite dans l'arbre de la prod (grep « contrôle visuel » vide) |
| …kd5r, …zi8j | 13.11 | propriétaire (par M4) | arrêt immédiat de toute lecture répétée de la prod | PAS EN PROD : règle de travail (outils), rien à poser dans l'app |

## Reste à lire
- 632 INFO / RENDU / ACK : par sujet, corps si ordre ou défaut.
- …3a4l (jetons gf38) : à prouver.
- Messages d'organisation des fenêtres (…nkh5, …pejt, …a6bh, …15yw, …plyh, …dqto, …lzxu) : consignes de fenêtres, pas d'ordre produit.
