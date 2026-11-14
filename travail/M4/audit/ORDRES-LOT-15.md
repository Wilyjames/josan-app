# ORDRES — LOT 15 (branches orphelines : preuves)

branches lues 14 / 14 ; lignes 234 ; EN PROD 157 ; PAS EN PROD 77

PROD = origin/coord/train-ecrans-5 (@86cba9abef). Préfixe des preuves EN PROD : `prod:` = ce commit. `M/` = `supabase/migrations/`. `T/` = `src/__tests__/`.

| source (branche:fichier:ligne) | date | qui | ce qui était demandé | statut | preuve |
|---|---|---|---|---|---|
| preuves-df-t2:PREUVE-T2.md:33 | 2026-11-06 | audit | B-1 : cacher au TL et au QM les lignes d'audit des pièces médicales (type, échéance) lues dans le journal | EN PROD | prod:M/20261106120500_droits_fuites_b2_verwaltung_medizin.sql:780 (audit_med_verdeckt) et :816 ; policy prod:M/20261111304200_rev_verlauf_h5_direkt_lesen.sql:40 |
| preuves-df-t2:PREUVE-T2.md:41 | 2026-11-06 | audit | B-2 : masquer les lignes de contrôle d'une pièce (geprüft, unklar, ungültig) dont la référence est un objet | EN PROD | prod:M/20261106120500…:769 ; banc prod:T/droits-fuites/b3-tour3-pglite.test.js:118 |
| preuves-df-t2:PREUVE-T2.md:47 | 2026-11-06 | audit | B-2 : masquer aussi la pièce purgée marquée « catégorie médicale » | EN PROD | prod:M/20261106120500…:769 (details.kategorie) |
| preuves-df-t2:PREUVE-T2.md:48 | 2026-11-06 | audit | MU12 survivant : ajouter un banc qui tue « masque du journal sans typId » | EN PROD | prod:T/droits-fuites/b3-tour3-pglite.test.js:118 |
| preuves-df-t2:PREUVE-T2.md:50 | 2026-11-06 | audit | B-3 : cacher aux autres les cloches médicales « gelöscht / unklar / ungültig » | EN PROD | prod:M/20261106120500…:853 (glocke_ist_stueck) ; prod:M/20261110110700_serveur_rapide_glocke_meldungen.sql (masque gardé) |
| preuves-df-t2:PREUVE-T2.md:59 | 2026-11-06 | audit | M-1 : cloche d'une pièce inconnue ou purgée = cachée (fail-closed) | EN PROD | prod:M/20261106120500…:824 |
| preuves-df-t2:PREUVE-T2.md:65 | 2026-11-06 | audit | M-2 : la copie des cloches (state:notifv2) ne doit plus porter les cloches de pièces | EN PROD | prod:M/20261106120500…:1036 (trg_13_notifv2_ohne_stueck) |
| preuves-df-t2:PREUVE-T2.md:70 | 2026-11-06 | audit | M-3 : greffe introuvable = erreur, pas simple avis | EN PROD | prod:M/20261106120500…:169 et :285 (raise exception P0001) |
| preuves-df-t2:PREUVE-T2.md:77 | 2026-11-06 | audit | m-1 : fonctions à droits élevés avec search_path fixé (constat conforme) | EN PROD | prod:supabase/baseline/manifest-produktion.json:2643 |
| preuves-df-t2:PREUVE-T2.md:81 | 2026-11-06 | audit | m-2 : bancs à horloge fixée pour J−45 / J−46 et le 1er du mois précédent | EN PROD | prod:T/droits-fuites/b3-tour3-pglite.test.js:271 et :274 |
| preuves-df-t2:PREUVE-T2.md:86 | 2026-11-06 | audit | m-3 : le régime (auch_fehlend / nur_abgelaufen) fixé par la maison, pas par le client | EN PROD | prod:M/20261106120500…:589 |
| preuves-df-t2:PREUVE-T2.md:87 | 2026-11-06 | audit | m-3 : acter que les 7 rôles déduisent la date exacte d'échéance jour par jour | PAS EN PROD | jamais écrit (aucun acte trouvé) |
| preuves-df-t2:PREUVE-T2.md:88 | 2026-11-06 | audit | m-4 : une MA sans maId ne doit pas hériter d'une fiche par son nom | EN PROD | prod:M/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql:156 ; banc prod:T/droits-fuites/b3-tour3-pglite.test.js:15 |
| preuves-df-t2:PREUVE-T2.md:92 | 2026-11-06 | audit | m-5 : le MA garde ses heures confirmées saisies sans maId dans SA cellule, toute semaine | EN PROD | prod:T/droits-fuites/b3-tour3-pglite.test.js:261 |
| preuves-df-t2:PREUVE-T2.md:96 | 2026-11-06 | audit | m-6 : db-test applique les filtres storniert / abgelehnt | EN PROD | prod:scripts/db-test.mjs:713 |
| preuves-df-t2:PREUVE-T2.md:97 | 2026-11-06 | audit | m-7 : homonymes qui partagent conf, conf2, wa, durchführung (limite déclarée) | PAS EN PROD | jamais écrit (limite gardée) |
| preuves-df-t3:PREUVE-T3.md:17 | 2026-11-06 | audit | Ma-3 : adapter la fixture du banc k4 (cloche « bleibt » non-pièce) | EN PROD | prod:T/k4/fit-bereinigen-glocke-pglite.test.js:44 |
| preuves-df-t3:PREUVE-T3.md:18 | 2026-11-06 | audit | K-1 : les bancs « sans le lot » sautent aussi 140300 | EN PROD | prod:T/droits-fuites/_basis.js:32 (DF_OHNE) |
| preuves-df-t3:PREUVE-T3.md:18 | 2026-11-06 | audit | K-1 / kit : le banc et le script du kit de pose gèrent 140300 | PAS EN PROD | origin/coord/droits-fuites-pose (scripts/pose/droits-fuites-kit.mjs absent de la prod) |
| preuves-df-t3:PREUVE-T3.md:19 | 2026-11-06 | audit | 140300 ACCEPTÉ : composer les deux masques de la cloche | EN PROD | prod:M/20261106140300_glocke_meldungen_zwei_masken.sql |
| preuves-df-t3:PREUVE-T3.md:92 | 2026-11-06 | audit | Ma-1 : 120500 et 140200 s'effacent l'un l'autre ; il faut 140300 dans tout arbre | EN PROD | prod:M/20261106140300_glocke_meldungen_zwei_masken.sql ; dernière forme prod:M/20261110110700_serveur_rapide_glocke_meldungen.sql (les deux masques) |
| preuves-df-t3:PREUVE-T3.md:109 | 2026-11-06 | audit / coordinateur | Ma-2 : la cloche J−30 ne donne plus le type médical à l'Einsatzleiter | EN PROD | prod:M/20261106120510_droits_fuites_ma2_ablauf_einsatzleiter.sql:78 ; prod:M/20261111301000_sante_prod_ablauf_berliner_tag.sql |
| preuves-df-t3:PREUVE-T3.md:124 | 2026-11-06 | audit | mi-1 : masquer aussi la cloche « dokument_wiederhergestellt » | EN PROD | prod:M/20261106120500…:853 et :839 (dokument-zurueck-) |
| preuves-df-t3:PREUVE-T3.md:129 | 2026-11-06 | audit | mi-2 : les relances (erinnerungen) d'une pièce cachées à TL, EL, QM | EN PROD | prod:M/20261106120510…:98 et :119 |
| preuves-df-t3:PREUVE-T3.md:135 | 2026-11-06 | audit | mi-3 MV16 : banc pour la clause « porteuse » | EN PROD | prod:T/droits-fuites/b4-nach-t3-pglite.test.js:11 |
| preuves-df-t3:PREUVE-T3.md:136 | 2026-11-06 | audit | mi-3 MV14 : banc pour le repli par le nom au niveau du bloc | PAS EN PROD | jamais écrit (aucun banc MV14 trouvé) |
| preuves-df-t3:PREUVE-T3.md:137 | 2026-11-06 | audit | mi-4 : régénérer gate-sweep avant kontrollen (lignes de sammelfreigabe) | EN PROD | prod:src/diagnose/gate-sweep.json:504 (régénéré) |
| preuves-df-t3:PREUVE-T3.md:143 | 2026-11-06 | audit | mi-5 : banc eigen-lesen-schnell rouge sous charge (0,3 % au-dessus du seuil) | PAS EN PROD | jamais écrit |
| preuves-df-t3:PREUVE-T3.md:254 | 2026-11-06 | audit | mi-K1 : contrôles du kit en transaction lecture seule | PAS EN PROD | origin/coord/droits-fuites-pose |
| preuves-df-t3:PREUVE-T3.md:255 | 2026-11-06 | audit | mi-K2 : contrôle « la greffe est présente » dans le kit | PAS EN PROD | origin/coord/droits-fuites-pose |
| preuves-df-t3:PREUVE-T3.md:275 | 2026-11-06 | audit | Z-1 : fusionner 140300 avec droits-fuites, jamais seule | EN PROD | prod:M/20261106120500… et prod:M/20261106140300… tous deux présents |
| preuves-df-t3:PREUVE-T3.md:312 | 2026-11-06 | audit | mi-K1 : le coordinateur fait une fois l'essai lecture seule en staging | PAS EN PROD | jamais écrit |
| preuves-df-t3:PREUVE-T3.md:324 | 2026-11-06 | audit | Ma-4 : type sans catégorie = médical côté SQL (lire la catégorie du KV) | EN PROD | prod:M/20261106120500…:804 |
| preuves-df-t3:PREUVE-T3.md:336 | 2026-11-06 | audit | Ma-5 : séparer DF_ALLE et DF_OHNE pour ne pas casser le banc anrufen | EN PROD | prod:T/droits-fuites/_basis.js:32 |
| preuves-df-t3:PREUVE-T3.md:342 | 2026-11-06 | audit | Ma-6 : texte unique « Ein Nachweis… » pour l'Einsatzleiter | EN PROD | prod:M/20261106120510…:78 |
| preuves-df-t3:PREUVE-T3.md:347 | 2026-11-06 | audit | mi-T4 : durcir la garde (elle se contente d'un repère en commentaire) | PAS EN PROD | jamais écrit (prod:M/20261106120510…:19 garde toujours le repère) |
| preuves-df-t3:PREUVE-T3.md:401 | 2026-11-06 | audit | mi-T5 : verser dans b5-t4 les 2 cas « sans source_key » et « KV prime » | PAS EN PROD | jamais écrit (absent de prod et de origin/coord/droits-fuites) |
| preuves-df-t3:sondes/t5-glocke/DEMANDE-B.md:18 | 2026-11-06 | coordinateur | copier les sondes zz-rv-t5 et zz-rv-t5-r24 dans les bancs droits-fuites | PAS EN PROD | jamais écrit |
| preuves-df-t3:PREUVE-T3.md:426 | 2026-11-06 | audit | 170100 doit partir de 120500 et garder la clause médicale | EN PROD | prod:M/20261107170100_glocke_droits_zurueckziehen_lesers_kopie.sql:82 |
| preuves-df-t3:PREUVE-T3.md:432 | 2026-11-06 | audit | 135000 (admin-a5) garde la protection « session MA » des ids | EN PROD | prod:M/20261107135000_a5_eigene_ids_belegte_akte.sql:56 |
| preuves-df-t3:PREUVE-T3.md:438 | 2026-11-06 | audit | mi-G1 : le banc a6 juge les deux branches (avec et sans masque médical) | EN PROD | prod:T/glocke-droits/a6-glocke-zurueckziehen-fuer-alle-pglite.test.js:30 |
| preuves-df-t3:PREUVE-T3.md:444 | 2026-11-06 | audit | condition de train : droits-fuites seulement avec 140300 dans la même fusion | EN PROD | prod:M/20261106140300_glocke_meldungen_zwei_masken.sql |
| preuves-df-t3:PREUVE-T3.md:450 | 2026-11-06 | coordinateur | PS-01 : retouche de données de la fixture b1 (semaine à venir, « bestaetigt ») | EN PROD | prod:T/droits-fuites/b1-ma-eigene-zeilen-pglite.test.js:155 |
| preuves-didem:PREUVE-didem-T1.md:5 | 2026-11-07 | audit | lot didem ACCEPTÉ : une réponse retirée peut se redire | EN PROD | prod:src/modules/einsatzsteuerung/repository.js:189 |
| preuves-didem:PREUVE-didem-T1.md:27 | 2026-11-07 | audit | S1 : clientRequestId émis pour « antworten » (rejeu après retrait) | PAS EN PROD | jamais écrit (prod:src/modules/einsatzsteuerung/repository.js:165 sans clé) |
| preuves-didem:PREUVE-didem-T1.md:28 | 2026-11-07 | audit | bewegungBuchen (« Doppelter Scan ») signalé, non jugé | PAS EN PROD | jamais écrit |
| preuves-didem:PREUVE-didem-T2.md:5 | 2026-11-07 | audit | écrans émetteurs ACCEPTÉ (banc didem-28) | EN PROD | prod:T/lauf4/didem-28-emetteurs-une-seule-clef.test.js |
| preuves-didem:PREUVE-didem-T2.md:19 | 2026-11-07 | audit | N3 survivant : le banc ne voit pas une clé neuve à chaque appel | PAS EN PROD | jamais écrit |
| preuves-didem:PREUVE-didem-T2.md:20 | 2026-11-07 | audit | N4 survivant : le banc ne vérifie pas que l'envoi kfz est attendu | PAS EN PROD | jamais écrit |
| preuves-didem:PREUVE-didem-T2.md:23 | 2026-11-07 | audit | tuevNeu appelle ereignisSpeichern sans clientRequestId | PAS EN PROD | jamais écrit (prod:src/modules/fuhrpark/tuevNeu.js:28) |
| preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T1.md:5 | 2026-11-07 | audit | Majeur argent : pas deux Rückforderungs vivantes pour la même demande (client + serveur) | PAS EN PROD | origin/coord/rueckzahlung-garde (prod:src/modules/kraftstoff/repository.js:2770 ne bloque que « offen ») |
| preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T1.md:5 | 2026-11-07 | propriétaire (décision e4rr) | Rückforderung seulement pour une demande genehmigt (client + trg_12, migration 20261108201000) | PAS EN PROD | origin/coord/rueckzahlung-garde (migration absente de la prod) |
| preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T1.md:18 | 2026-11-07 | audit | R5 : banc « upsert + Rückforderung d'avant » | PAS EN PROD | origin/coord/rueckzahlung-garde |
| preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T1.md:25 | 2026-11-07 | audit | S3 : refuser un id réemployé vers une autre demande | PAS EN PROD | origin/coord/rueckzahlung-garde |
| preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T2.md:23 | 2026-11-07 | audit | S6 : traiter « storniert → non storniert » comme un ajout ; S1 / Q3 laissés à la matrice Kraftstoff | PAS EN PROD | jamais écrit |
| preuves-dispo-saldo-wochenplan:PREUVE-dispo-saldo-wochenplan-T1.md:6 | 2026-11-08 | audit | Wochenplan : retirer la poignée et la hauteur fixe du plan (.wm-scroll sans max-height) | PAS EN PROD | origin/coord/dispo-saldo-wochenplan (prod:src/legacy/App.jsx:6778 garde maxHeight) |
| preuves-dispo-saldo-wochenplan:PREUVE-dispo-saldo-wochenplan-T1.md:8 | 2026-11-08 | audit | E1 : le Kasten s'ouvre ≈ 4300 px sous la ligne tapée ; le garder près de la ligne | PAS EN PROD | origin/coord/dispo-saldo-wochenplan (8f9092633f) |
| preuves-dispo-saldo-wochenplan:PREUVE-dispo-saldo-wochenplan-T1.md:9 | 2026-11-08 | audit | m1 : « HEUTE » déborde de son jour de 7 à 21 px | PAS EN PROD | origin/coord/dispo-saldo-wochenplan (8f9092633f) |
| preuves-dispo-saldo-wochenplan:PREUVE-dispo-saldo-wochenplan-T1.md:13 | 2026-11-08 | audit | Saldo du bandeau Kosten lisible (couleurs st-ok / st-gefahr) | EN PROD | prod:src/legacy/App.jsx:11209 |
| preuves-dispo-saldo-wochenplan:PREUVE-dispo-saldo-wochenplan-T2.md:6 | 2026-11-08 | audit | E2 bloquant : en paysage bas, le Kasten collé cache le plan (26 px libres à 667×375) | PAS EN PROD | origin/coord/dispo-saldo-wochenplan (b6410db075) |
| preuves-dispo-saldo-wochenplan:PREUVE-dispo-saldo-wochenplan-T2.md:7 | 2026-11-08 | audit | E3 : le bouton J recouvre les boutons du bas du Kasten | PAS EN PROD | origin/coord/dispo-saldo-wochenplan (b6410db075, 561e628e7f) |
| preuves-dispo-saldo-wochenplan:dispo-2c6e-relcss/LISEZMOI.txt:1 | 2026-11-08 | audit | contrôle 2c6e : 173 boutons du Kasten, aucun couvert (lot à livrer) | PAS EN PROD | origin/coord/dispo-saldo-wochenplan (2c6e70127c) |
| preuves-dispoteam-modern-a:PREUVE-A12-GESTE-A.md:3 | 2026-11-07 | audit | A12 : un avis de cloche décide toutes ses Schichten, pas la 1re seule | EN PROD | prod:src/modules/notifications/components/NotificationBell.jsx:192 |
| preuves-dispoteam-modern-a:PREUVE-A12-GESTE-A.md:6 | 2026-11-07 | audit | m1 : en « ablehnen », un refus de l'hôte ne doit pas arrêter les Schichten suivantes | PAS EN PROD | origin/coord/notif-a12-mineurs (prod:src/modules/notifications/schichtGruppe.js:46 attend protokoll 2, aucun hôte ne le pose) |
| preuves-dispoteam-modern-a:PREUVE-A12-GESTE-A.md:6 | 2026-11-07 | audit | m2 : un seul motif pour tout l'avis, pas une boîte par Schicht | PAS EN PROD | origin/coord/notif-a12-mineurs (part App.jsx bloquée sans jeton) |
| preuves-dispoteam-modern-a:PREUVE-DISPOTEAM-MJF-A.md:3 | 2026-11-07 | audit | dispoteam : plus aucun e-mail affiché comme nom (dispoName par personName) | EN PROD | prod:src/lib/roles.js:105 |
| preuves-dispoteam-modern-a:PREUVE-DISPOTEAM-MJF-A.md:4 | 2026-11-07 | audit | BLOQUANT : banc waechter-bank rouge ; poser les paramètres de gelesen / uebernehmen | EN PROD | prod:scripts/v10/lauf4/banc/aufrufer.mjs:1627 |
| preuves-dispoteam-modern-a:PREUVE-DISPOTEAM-MJF-A.md:6 | 2026-11-07 | audit | autres rouges lauf4 (ecran-leseplan, joubar, profil-tage, gs0-d2, m4-rejeu) à contrôler par B | PAS EN PROD | jamais écrit (aucun contrôle trouvé) |
| preuves-dokumente-tetes:PREUVE-DOKTET-T1.md:8 | 2026-11-06 | audit | Majeur : ne pas lire la fiche du serveur quand une saisie locale est encore en file | EN PROD | prod:src/lib/dokument/einDokument.js:95 |
| preuves-dokumente-tetes:PREUVE-DOKTET-T1.md:20 | 2026-11-06 | audit | mineur : un import par ligne dans PhaseCSchirme | EN PROD | prod:src/modules/phasec/PhaseCSchirme.jsx:40-41 |
| preuves-dokumente-tetes:PREUVE-DOKTET-T1.md:21 | 2026-11-06 | audit / coordinateur | têtes de documents allumées par défaut ; secours read_from["dokumente:koepfe"]="aus" | EN PROD | prod:src/lib/dokument/listenLeser.js:37 |
| preuves-dokumente-tetes:PREUVE-DOKTET-T1.md:31 | 2026-11-06 | audit | ajouter le banc d2-kopf-wache aux voisins du lot | EN PROD | prod:docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/DOKUMENTE-TETES.md:76 ; prod:src/__tests__/schalter/d2-kopf-wache.test.js |
| preuves-dokumente-tetes:PREUVE-DOKTET-T2.md:14 | 2026-11-06 | audit | Y3 survivant : banc pour une exception de ausstehendeSchreibungen() | PAS EN PROD | jamais écrit |
| preuves-dokumente-tetes:PREUVE-DOKTET-T2.md:16 | 2026-11-06 | audit | hors lot : sous « tables », la fiche en file est lue du serveur | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-FINAL.md:115 | 2026-11-06 | audit | MJ-A : jamais d'e-mail dans le titre du push du groupe Dispo (règle des noms côté SQL) | EN PROD | prod:M/20261106150100_dispoteam_gruppe.sql:110 (dispo_anzeige_vorname) |
| preuves-dt-final:PREUVE-FINAL.md:124 | 2026-11-06 | audit | MJ-B : ouvrir le canal dispo-praesenz au Broadcast (« schreibt… », signal groupe) | EN PROD | prod:M/20261106150100_dispoteam_gruppe.sql:326 et :330 |
| preuves-dt-final:PREUVE-FINAL.md:139 | 2026-11-06 | audit | m1 : la lecture complète de la cloche demande aussi sichtbar_ab | EN PROD | prod:src/modules/notifications/repository.js:1175 et :1230 |
| preuves-dt-final:PREUVE-FINAL.md:144 | 2026-11-06 | audit | m2 : bancs pour C5 (groupe lu onglet caché), S3 (zugestellt après gelesen), S8 (non-membre réagit) | EN PROD | prod:src/modules/dispoteam/__tests__/browser/bank.jsx:124 ; prod:T/dispoteam-gruppe-pglite.test.js:181 et :189 |
| preuves-dt-final:PREUVE-FINAL.md:148 | 2026-11-06 | audit | m3 : comptes test exclus de la présence (dispo_praesenz_kanal_darf) | EN PROD | prod:M/20261106150100_dispoteam_gruppe.sql:316 |
| preuves-dt-final:PREUVE-FINAL.md:154 | 2026-11-06 | audit | m4 : même id au nouvel essai d'envoi dans le groupe (pas de doublon) | EN PROD | prod:src/modules/dispoteam/components/DispoGruppe.jsx:43 |
| preuves-dt-final:PREUVE-FINAL.md:155 | 2026-11-06 | audit | m5 : liste blanche du contenu du groupe (pas de réactions factices) | EN PROD | prod:src/modules/dispoteam/gruppe.js:44 |
| preuves-dt-final:PREUVE-FINAL.md:156 | 2026-11-06 | audit | m6 : corriger la passation (repli 42703, pas une panne) | EN PROD | prod:docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/DISPOTEAM-MODERN-POSE.md:3 (passation refaite) |
| preuves-dt-final:PREUVE-FINAL.md:161 | 2026-11-06 | audit | m7 : afficher mon statut dès la réponse du serveur | EN PROD | prod:src/modules/dispoteam/components/DispoTeamPanel.jsx:612 |
| preuves-dt-final:PREUVE-REPRISE2.md:81 | 2026-11-06 | audit | MJ-C : voie bornée du master (restauration, reset, cascade, D9) pour écrire state:dispomsgs | EN PROD | prod:M/20261106150400_dispoteam_dispomsgs_garde.sql:68 |
| preuves-dt-final:PREUVE-REPRISE2.md:96 | 2026-11-06 | audit | MJ-D : semer la paire state:dispomsgs / nachrichten dans la matrice | EN PROD | prod:M/20261106150400_dispoteam_dispomsgs_garde.sql:461 ; prod:M/20261107100100_srv_schreibmatrix_dispomsgs_nachrichten.sql:33 |
| preuves-dt-final:PREUVE-REPRISE2.md:103 | 2026-11-06 | audit | MJ-E : fiches doppel / idempotenz pour aufgabeVermerken, RÜCKWEG de senden | EN PROD | prod:scripts/v10/lauf4/kontrollen.mjs:2559 et :2561 |
| preuves-dt-final:PREUVE-REPRISE2.md:112 | 2026-11-06 | audit | MJ-F : ordre écrit h2-bis / dispoteam-modern ; jamais « --ours » sur kontrollen.mjs | EN PROD | prod:scripts/v10/lauf4/kontrollen.mjs:2559 (fiches gardées) ; h2-bis et dispoteam-modern tous deux dans la prod |
| preuves-dt-final:PREUVE-REPRISE2.md:122 | 2026-11-06 | audit | m-a (Q14) : banc « l'envoi 1:1 écarte réactions, readBy, antwort du client » | EN PROD | prod:T/dispoteam-dispomsgs-garde-pglite.test.js:124 |
| preuves-dt-final:PREUVE-REPRISE2.md:123 | 2026-11-06 | audit | m-b (C6) : banc du branchement « lokal » du panneau | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-REPRISE2.md:124 | 2026-11-06 | audit | m-c : un message retiré ne garde ni audio, ni citation, ni réactions | EN PROD | prod:M/20261106150400_dispoteam_dispomsgs_garde.sql:419 |
| preuves-dt-final:PREUVE-REPRISE2.md:127 | 2026-11-06 | audit | m-d : fromName posé par le serveur ne doit jamais être une adresse | EN PROD | prod:M/20261106150400_dispoteam_dispomsgs_garde.sql:254 |
| preuves-dt-final:PREUVE-REPRISE2.md:128 | 2026-11-06 | audit | m-e : note de pose (150400 avec le client, --include-all, MJ-C) | EN PROD | prod:docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/DISPOTEAM-MODERN-POSE.md:7, :8 et :11 |
| preuves-dt-final:PREUVE-REPRISE2.md:152 | 2026-11-06 | audit | kit : sauver le corps de la fonction avant 150400 | EN PROD | prod:docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/DISPOTEAM-MODERN-POSE.md:9 |
| preuves-dt-final:PREUVE-REPRISE2.md:162 | 2026-11-06 | audit | m4-rejeu à recaler à la pose et à justifier | PAS EN PROD | jamais écrit (aucune justification trouvée) |
| preuves-dt-final:PREUVE-REPRISE3.md:51 | 2026-11-07 | audit | m-g (N4) : banc pour la branche « master » de la voie master | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-REPRISE3.md:52 | 2026-11-07 | audit | m-h : voie master bornée au rôle, pas au geste (en-tête « Kein DELETE » faux) | PAS EN PROD | jamais écrit (accepté en mineur) |
| preuves-dt-final:PREUVE-REPRISE3.md:54 | 2026-11-07 | audit | m-i : la fiche senden dit encore « aucune porte ne retire » | PAS EN PROD | jamais écrit (prod:scripts/v10/lauf4/kontrollen.mjs:2561) |
| preuves-dt-final:PREUVE-REPRISE3.md:55 | 2026-11-07 | audit | m-j : résoudre PushEinladung.jsx après la pose pour notation-brett-t24r et ps01-t24-fixture | EN PROD | ps01-t24-fixture fusionnée dans la prod ; prod:src/modules/notifications/components/PushEinladung.jsx |
| preuves-dt-final:PREUVE-T2-DROITS-UI.md:6 | 2026-11-07 | audit / coordinateur | MJ-D1 : une seule table de routage (schicht_tausch, disposition) partagée écran / serveur | EN PROD | prod:src/modules/chat/einreichen.js:34 ; banc prod:T/team-chat-t2/t2b-einreichen-kreuz.test.js |
| preuves-dt-final:PREUVE-T2A-E3-RESPONSIVE-2.md:6 | 2026-11-07 | coordinateur | Krankmeldung : l'aide doit dire « Verwaltung », pas « Disposition » | EN PROD | prod:src/legacy/App.jsx:22041 |
| preuves-dt-final:PREUVE-T24-PRAEFIX.md:9 | 2026-11-07 | audit | garder le préfixe josan.push.dispoteam. ; commentaire « clé résiduelle » | EN PROD | prod:src/modules/diagnose/sammler.js:62 |
| preuves-dt-final:PREUVE-T24-PRAEFIX.md:5 | 2026-11-07 | audit | P2 survivant : aucun banc ne tient ce préfixe | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-T24-PRAEFIX.md:10 | 2026-11-07 | audit | m-k : la marque « réaction vue » doit porter un id, pas l'e-mail du collègue | PAS EN PROD | origin/coord/dispoteam-mineurs-kl (prod:src/modules/dispoteam/modern.js:251 garde l'e-mail) |
| preuves-dt-final:PREUVE-T24-UNION.md:21 | 2026-11-07 | audit | prendre le côté prod du hunk kontrollen.mjs (fiches dispoteam-modern) | EN PROD | prod:scripts/v10/lauf4/kontrollen.mjs:2559 |
| preuves-dt-final:PREUVE-T24-UNION.md:30 | 2026-11-07 | audit | m-l : retirer la règle CSS .dt-push et l'ancre dispoteam.push (code mort) | PAS EN PROD | origin/coord/dispoteam-mineurs-kl (prod:src/styles/dispoTeam.js:142) |
| preuves-dt-final:PREUVE-MINEURS-KL.md:1 | 2026-11-07 | audit | lot dispoteam-mineurs-kl ACCEPTÉ (marque sans e-mail, CSS mort retiré) | PAS EN PROD | origin/coord/dispoteam-mineurs-kl |
| preuves-dt-final:PREUVE-MINEURS-KL.md:23 | 2026-11-07 | audit | n-2 : corriger deux commentaires périmés de sammler.js (GESEHEN_KEY, Deckel :589, e-mail) | PAS EN PROD | jamais écrit (prod:src/modules/diagnose/sammler.js:62) |
| preuves-dt-final:PREUVE-T2A.md:20 | 2026-11-07 | audit / coordinateur | kontrollen ⑦ (planung.js:1004) : correctif de 22 lignes, à la décision du coordinateur | EN PROD | prod:scripts/v10/lauf4/kontrollen.mjs:2368 (références recalées vers planung.js:1004/1008) |
| preuves-dt-final:PREUVE-T2A-2.md:13 | 2026-11-07 | audit | MJ-A1 : recaler le relevé des menus MA (profile ②) | EN PROD | prod:docs/AUTOPILOT/VT2609/LAUF-4/PROFILE-LAUF-4.json:251 |
| preuves-dt-final:PREUVE-T2A-2.md:18 | 2026-11-07 | audit | MJ-A2 : une entrée visible « Meine Anträge » pour le MA | EN PROD | prod:src/modules/chat/__tests__/team-ma-t2a.test.jsx:165 |
| preuves-dt-final:PREUVE-T2A-3.md:21 | 2026-11-07 | audit | sondes navigateur qui cliquent ma-tab-antr / ma-tab-profil à recaler par leurs propriétaires | PAS EN PROD | jamais écrit (liste non suivie) |
| preuves-dt-final:PREUVE-T2A-E3.md:11 | 2026-11-07 | audit | m-E3a / m-E3b : « Entscheidet » faux pour krank et figé sur les profils par défaut | EN PROD | prod:src/legacy/App.jsx:21987 (libellé remplacé par « an … ») |
| preuves-dt-final:PREUVE-T2A-E3.md:13 | 2026-11-07 | audit | m-E3c : retirer les Feiertage des jours ouvrés | EN PROD | prod:src/modules/antraege/logic.js:942 |
| preuves-dt-final:PREUVE-T2A-E3-RESPONSIVE.md:8 | 2026-11-07 | propriétaire (ordre responsive) / audit | MJ-R1 : le bouton « Neue Nachricht » ne doit plus couvrir le bouton J | EN PROD | prod:src/styles/maPremium.js:117 |
| preuves-dt-final:PREUVE-T2A-E3-RESPONSIVE.md:9 | 2026-11-07 | audit | MJ-R2 : le bouton flottant passe sous les modales | EN PROD | prod:src/styles/maPremium.js:117 (z-index 45 < 50) |
| preuves-dt-final:PREUVE-T2K.md:16 | 2026-11-07 | audit | MJ-K1 : retirer une Anforderung ne touche que ses propres cloches | EN PROD | prod:M/20261108203000_team_anforderungen.sql:557 ; banc prod:T/team-t2k/zurueckziehen-genau-pglite.test.js |
| preuves-dt-final:PREUVE-T2K.md:28 | 2026-11-07 | audit | m-k1 : jamais d'adresse comme nom du destinataire | EN PROD | prod:M/20261108203000_team_anforderungen.sql:165 |
| preuves-dt-final:PREUVE-T2K.md:29 | 2026-11-07 | audit | m-k2 : Frist ≤ 2 h : pas de seconde cloche « bald » | EN PROD | prod:M/20261108203000_team_anforderungen.sql:72 |
| preuves-dt-final:PREUVE-TEAM-MA-ENSEMBLE.md:9 | 2026-11-07 | audit | poser dans l'ordre les 5 migrations Team (202000 → 203050) | EN PROD | prod:M/20261108202000…, 202100, 202200, 203000, 203050 présentes |
| preuves-dt-final:PREUVE-TEAM-MA-ENSEMBLE.md:14 | 2026-11-07 | audit | vérifier en prod le job cron team-anforderung-auto-erinnern (*/15) | PAS EN PROD | jamais écrit (aucune trace de contrôle) |
| preuves-dt-final:PREUVE-TEAM-MA-ENSEMBLE.md:8 | 2026-11-07 | audit | m-E1 : retirer l'exécution anon des 4 aides pures Team | EN PROD | prod:M/20261108203100_team_reaktionen.sql:163 et :164 |
| preuves-dt-final:PREUVE-TEAM-CHAT.md:19 | 2026-11-07 | audit | MJ-T1 : reformuler les commentaires qui cassent le banc team-m1 | EN PROD | team-chat-hotfix-t24 fusionnée ; prod:src/legacy/App.jsx:6136 |
| preuves-dt-final:PREUVE-TEAM-CHAT.md:31 | 2026-11-07 | audit | monter TeamChat dans la seule vue Dispo | EN PROD | prod:src/legacy/App.jsx:6136 |
| preuves-dt-final:PREUVE-TEAM-CHAT.md:34 | 2026-11-07 | audit | n-T6 : banc « l'onglet ne se ferme pas par Échap » | EN PROD | prod:src/modules/dispoteam/__tests__/team-chat-tab.test.jsx:127 |
| preuves-dt-final:PREUVE-TEAM-CHAT-3.md:23 | 2026-11-07 | coordinateur | R-T2 : recaler PROFILE-LAUF-4.json (showroom → KOMMUNIKATION « Team ») avant le train 25 | EN PROD | prod:docs/AUTOPILOT/VT2609/LAUF-4/PROFILE-LAUF-4.json:251 |
| preuves-dt-final:PREUVE-TEAM-3CSS.md:13 | 2026-11-07 | audit | m-3C1 : invitation push masquée sur écran bas (voulu) | EN PROD | prod:T/team-3css/team-3css.test.jsx:89 |
| preuves-dt-final:PREUVE-TEAM-GRUPPEN-RESPONSIVE.md:13 | 2026-11-07 | audit | césure « Mitglie-der » à 320 et place vide de 72 px pour l'image du groupe | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-WACHE1.md:1 | 2026-11-07 | audit | classer les 4 tables dispo_gruppe_* (migration 20261107140000) | EN PROD | prod:M/20261107140000_dispoteam_gruppe_klassen.sql |
| preuves-dt-final:PREUVE-WACHE1.md:25 | 2026-11-07 | audit | m-w1 : banc de l'ordre (ordnung) des tables neuves | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-LN-NUR-BESTAETIGT.md:1 | 2026-11-07 | audit | LN : seules les Schichten travaillées ET confirmées sont listées | EN PROD | prod:src/modules/ln/__tests__/ln-nur-bestaetigt.test.js |
| preuves-dt-final:PREUVE-LN-NUR-BESTAETIGT.md:11 | 2026-11-07 | audit / coordinateur | m-L1 : même règle côté LN-Manager (option i, lot ln-ml1 ACCEPTÉ) | PAS EN PROD | origin/coord/ln-ml1 (prod:src/modules/ln/management.js:120 et :495 inchangés) |
| preuves-dt-final:PREUVE-LN-GRUND-ANGLEICH.md:3 | 2026-11-07 | audit | m-L2 / m-L3 : écran qui bascule seul à la fin de Schicht ; futur borné à 7 jours | EN PROD | prod:src/modules/ln/logic.js:575 ; prod:src/modules/ln/__tests__/ln-ml2-ml3.test.js |
| preuves-dt-final:PREUVE-LN-GRUND-ANGLEICH.md:8 | 2026-11-07 | audit | hors lot : cibles < 32 px au bureau (« Mitglieder & Kontakt », « Senden ») | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-MA-CHAT-PLUS-T1.md:14 | 2026-11-07 | audit | m-ST1 : la puce de statut passe sous le nom (flex-wrap) | EN PROD | prod:src/styles/baustellenChat.js:126 |
| preuves-dt-final:PREUVE-MA-CHAT-PLUS-T1.md:15 | 2026-11-07 | audit | m-ST2 : le bouton ✎ ne mord plus « Abbrechen » de Mein Status | EN PROD | prod:src/styles/maPremium.js:117 (z 45) ; prod:src/modules/chat/__tests__/ma-chat-status-ui.test.jsx |
| preuves-dt-final:PREUVE-MA-CHAT-PLUS-T2.md:22 | 2026-11-07 | audit | indication « Eine Antwort wählen » à 3,12:1 en clair (.fns) | PAS EN PROD | jamais écrit (prod:src/styles.js:445) |
| preuves-dt-final:PREUVE-MA-CHAT-PLUS-T3.md:32 | 2026-11-07 | audit | MJ-S1 : le 🎤 ne doit plus être recouvert par 📎 | EN PROD | prod:src/styles/baustellenChat.js:172 |
| preuves-dt-final:PREUVE-MA-CHAT-PLUS-T3.md:34 | 2026-11-07 | audit | vérifier la prise réelle au micro d'un téléphone | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-MA-CHAT-PLUS-FUSION-D853.md:14 | 2026-11-07 | audit | hors lot : en-tête du fil Abteilung écrasé à 320 px | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-MA-CHAT-TERMIN-T4.md:23 | 2026-11-08 | audit | m-T1 : texte « quand · où » de la carte Termin en --tinte (contraste) | EN PROD | prod:src/styles/baustellenChat.js:203 |
| preuves-dt-final:PREUVE-MA-CHAT-TERMIN-T4.md:46 | 2026-11-08 | audit | MJ-T2 : la rangée d'envoi visible au-dessus de la barre d'onglets à l'ouverture | EN PROD | prod:src/modules/chat/components/MaChatSchichten.jsx:434 |
| preuves-dt-final:PREUVE-MA-V22-DISPO-D1.md:8 | 2026-11-08 | audit | MJ-D1 : Stunden v5, mois bornés au Zeitraum (corrigé en 2c6aef66f4) | PAS EN PROD | origin/coord/ma-v22-dispo |
| preuves-dt-final:PREUVE-MA-V22-DISPO-D1.md:20 | 2026-11-08 | audit | m-D2 : mois clos hors de « Ist-Zeit fehlt » | PAS EN PROD | origin/coord/ma-v22-dispo |
| preuves-dt-final:PREUVE-MA-V22-MATERIAL.md:20 | 2026-11-07 | audit | MJ-M1 : puces Material lisibles en sombre (classe + jetons) | EN PROD | prod:src/modules/material/__tests__/ma-v22-t1-puces.test.js:33 |
| preuves-dt-final:PREUVE-MA-V22-MATERIAL.md:17 | 2026-11-07 | audit | m-P1 : foncer la couleur #c87fd5 des pastilles | EN PROD | prod:src/modules/chat/__tests__/ma-v22-t2-pastillen.test.jsx:18 (#9c4fb0) |
| preuves-dt-final:PREUVE-NS-C-RESPONSIVE.md:13 | 2026-11-07 | audit | section « STATUS DER MITARBEITER » (bureau) non mesurée | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-NS-C-RESPONSIVE.md:12 | 2026-11-07 | audit | hors lot : nom tronqué à 320 et toast qui couvre la carte | PAS EN PROD | jamais écrit |
| preuves-dt-final:PREUVE-NS-RESPONSIVE.md:1 | 2026-11-07 | audit | « Nicht stören » ACCEPTÉ (responsive) | EN PROD | prod:src/modules/notifications/components/PushOptIn.jsx:87 |
| preuves-dt-final:PREUVE-REAKTIONEN-RESPONSIVE.md:2 | 2026-11-07 | audit | barre de réactions à z 48, sous les modales | EN PROD | prod:src/styles/baustellenChat.js:46 |
| preuves-dt-final:PREUVE-REAKTIONEN-RESPONSIVE.md:7 | 2026-11-07 | audit | à 320, la barre ouverte couvre une partie du J | PAS EN PROD | jamais écrit |
| preuves-dt-final:r3638-maplan-2d28a2055b/VERDICT.md:1 | 2026-11-08 | audit | banc r3638 suit la décision : cartes du jour, offen, geändert ouvertes | EN PROD | prod:src/__tests__/r3638-ma-plan-blick.test.jsx |
| preuves-dt-final:revue-rouges-herites-97f0c2e6f9/VERDICT.md:7 | 2026-11-08 | audit | 17 rouges hérités hors Stunden / Plan ; wortlaut-444 est une borne à ne pas toucher | PAS EN PROD | jamais écrit (les 17 rouges n'ont pas de correctif nommé) |
| preuves-dt-p1:PREUVE.md:15 | 2026-11-06 | audit | B1 : le prénom Dispo n'est jamais un libellé de rôle (adresses de fonction) | EN PROD | prod:src/lib/roles.js:101, :104 et :113 |
| preuves-dt-p1:PREUVE.md:30 | 2026-11-06 | audit | M1 : Empfehlung → Aufgabe ne retombe plus sur l'e-mail | EN PROD | prod:src/lib/roles.js:105 (personName) ; banc prod:src/modules/dispoteam/__tests__/dispoteam-p1-korrektur.test.jsx |
| preuves-dt-p1:PREUVE.md:34 | 2026-11-06 | audit | M2 : le chat Dispo n'affiche plus un ancien vonName qui est une adresse | EN PROD | prod:src/modules/dispoteam/__tests__/dispoteam-p1-korrektur.test.jsx (P-M2) ; relecture finale :180 |
| preuves-dt-p1:PREUVE.md:38 | 2026-11-06 | audit | M3 : accès supprimés ou désactivés hors du groupe Team (« Ehemalige » en lecture seule) | EN PROD | prod:src/modules/dispoteam/components/DispoTeamPanel.jsx:151 ; banc dispoteam-p1-korrektur.test.jsx:64 |
| preuves-dt-p1:PREUVE.md:43 | 2026-11-06 | audit | M4 : la cloche n'affiche plus une initiale seule | EN PROD | prod:src/modules/dispoteam/__tests__/dispoteam-p1-korrektur.test.jsx:96 |
| preuves-dt-p1:PREUVE.md:47 | 2026-11-06 | audit | M5 : garde « @ » protégée par un banc (dispoIch, dispoName) | EN PROD | prod:src/lib/roles.js:105 ; banc dispoteam-p1-korrektur.test.jsx |
| preuves-dt-p1:PREUVE.md:53 | 2026-11-06 | audit | m1, m2, m3, m5, m6, m9 : rôle au lieu de « Kollege », ß=ss, cas limites des noms, pastille, filtre, captures | EN PROD | prod:src/modules/dispoteam/__tests__/dispoteam-p1-korrektur.test.jsx (P-m1, P-m2, m3, P-m5, m9) |
| preuves-dt-p1:PREUVE.md:74 | 2026-11-06 | audit | m4 / mn11 : deux adresses homonymes donnent le même acteur | PAS EN PROD | jamais écrit |
| preuves-dt-p1:PREUVE.md:78 | 2026-11-06 | audit | m8 : adresse de test non fictive dans un banc | EN PROD | relecture P2C :111 (fait) ; prod:src/modules/dispoteam/__tests__/dispoteam-logic.test.js |
| preuves-dt-p1:PREUVE.md:124 | 2026-11-06 | audit | App.jsx hors lot : e-mail utilisé comme nom (l. 2962 « wer », invitations, etc.) | PAS EN PROD | jamais écrit (prod:src/legacy/App.jsx:2962 garde account?.email) |
| preuves-dt-p1:PREUVE-P2C.md:23 | 2026-11-06 | audit | B1-bis : cloche, push et acteur du Verlauf sans libellé de rôle | EN PROD | prod:src/lib/roles.js:105-106 ; prod:src/legacy/App.jsx:1350 ; banc dispoteam-p2c-korrektur.test.jsx:50 |
| preuves-dt-p1:PREUVE-P2C.md:50 | 2026-11-06 | audit | MJ1 : la cloche affiche le nom complet | EN PROD | prod:src/modules/dispoteam/__tests__/dispoteam-p2c-korrektur.test.jsx:65 |
| preuves-dt-p1:PREUVE-P2C.md:54 | 2026-11-06 | audit | MJ2 : l'Aufgabe créée une fois, à l'envoi, par le donneur ; pas de repli chez le destinataire | EN PROD | prod:src/modules/dispoteam/__tests__/dispoteam-p2c-korrektur.test.jsx:71 et :87 |
| preuves-dt-p1:PREUVE-P2C.md:58 | 2026-11-06 | audit | MJ3 : seule la Disposition peut programmer une notification | EN PROD | prod:M/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql:63 |
| preuves-dt-p1:PREUVE-P2C.md:63 | 2026-11-06 | audit | MJ4 : bancs du filtre « avant l'heure » sur kv et tables | EN PROD | prod:src/modules/notifications/__tests__/dispoteam-p2c-glocke-vor-der-zeit.test.js:2 |
| preuves-dt-p1:PREUVE-P2C.md:72 | 2026-11-06 | audit | mn1 : une Aufgabe forgée avec un from usurpé | EN PROD | prod:M/20261106150400_dispoteam_dispomsgs_garde.sql:252 (le serveur pose fromId) |
| preuves-dt-p1:PREUVE-P2C.md:77 | 2026-11-06 | audit | mn2 : écritures de la liste entière (M9 survivant) | EN PROD | relecture finale :186 ; prod:src/modules/dispoteam/nachrichtenRepository.js:191 (uebernehmen par diff) |
| preuves-dt-p1:PREUVE-P2C.md:80 | 2026-11-06 | audit | mn3 : une programmée sans appareil n'est pas close avant l'heure | EN PROD | prod:M/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql (S14 tué, relecture finale :94) |
| preuves-dt-p1:PREUVE-P2C.md:83 | 2026-11-06 | audit | mn4 : la cloche lit la colonne sichtbar_ab | EN PROD | prod:src/modules/notifications/repository.js:1175 |
| preuves-dt-p1:PREUVE-P2C.md:84 | 2026-11-06 | audit | mn5 : push_uhr_ticken jugé seulement par une regex | PAS EN PROD | jamais écrit |
| preuves-dt-p1:PREUVE-P2C.md:85 | 2026-11-06 | audit | mn6 : pastille de l'Erinnerung à l'heure (minuterie) | EN PROD | prod:src/modules/dispoteam/hooks.js:182 |
| preuves-dt-p1:PREUVE-P2C.md:86 | 2026-11-06 | audit | mn7 : un ancien client affiche une Erinnerung tout de suite | PAS EN PROD | jamais écrit (transitoire accepté) |
| preuves-dt-p1:PREUVE-P2C.md:87 | 2026-11-06 | audit | mn8 : retrait d'une Erinnerung adressée par la présence | PAS EN PROD | jamais écrit |
| preuves-dt-p1:PREUVE-P2C.md:88 | 2026-11-06 | audit | mn9 : le titre de la tâche part au Verlauf | PAS EN PROD | jamais écrit |
| preuves-dt-p1:PREUVE-P2C.md:89 | 2026-11-06 | audit | mn10 : aufgabeErledigtSetzen vérifie qui coche | PAS EN PROD | jamais écrit (déclaré fait, aucune preuve trouvée) |
| preuves-dt-p1:PREUVE-P2C.md:101 | 2026-11-06 | audit | M10 survivant : banc de la note de repli sur le registre | PAS EN PROD | jamais écrit |
| preuves-dt-p4:PREUVE-P4.md:73 | 2026-11-06 | audit | M1 : pas de « lu » (2 coches bleues) quand l'onglet est caché | EN PROD | prod:src/modules/dispoteam/hooks.js:40 ; prod:src/modules/dispoteam/components/DispoTeamPanel.jsx:364 |
| preuves-dt-p4:PREUVE-P4.md:87 | 2026-11-06 | audit | M2 : le fil n'est plus repeint à chaque tic de présence | EN PROD | prod:src/modules/dispoteam/components/DispoTeamPanel.jsx:315 |
| preuves-dt-p4:PREUVE-P4.md:97 | 2026-11-06 | audit | M3 : 14 nouvelles erreurs ESLint à retirer | EN PROD | prod:src/modules/dispoteam/logic.js (plus de _g / _x / _z) ; relecture finale :63 |
| preuves-dt-p4:PREUVE-P4.md:108 | 2026-11-06 | audit | M4 : statut écrit côté serveur pour MON entrée seulement | EN PROD | prod:src/modules/dispoteam/modern.js:274 ; prod:M/20261106150050_dispoteam_status_setzen.sql |
| preuves-dt-p4:PREUVE-P4.md:41 | 2026-11-06 | audit | mutants survivants M4, M9, M14, M16 : bancs à ajouter | EN PROD | relecture finale :197 (déclarés tués) ; prod:src/modules/dispoteam/components/DispoTeamKopf.jsx:57 (M14) |
| preuves-dt-p4:PREUVE-P4.md:121 | 2026-11-06 | audit | m2 : 💧 en double dans la table d'emojis | EN PROD | prod:src/modules/dispoteam/emojiTabelle.js (une seule occurrence) |
| preuves-dt-p4:PREUVE-P4.md:122 | 2026-11-06 | audit | m3 : jamais l'e-mail dans une citation | EN PROD | prod:src/modules/dispoteam/modern.js:337 ; prod:src/modules/dispoteam/components/Moderne.jsx:125 |
| preuves-dt-p4:PREUVE-P4.md:125 | 2026-11-06 | audit | m4 : l'heure avance (statut expiré, Erinnerung échue) | EN PROD | prod:src/modules/dispoteam/hooks.js:182 |
| preuves-dt-p4:PREUVE-P4.md:126 | 2026-11-06 | audit | m5 : sans « alt », le diff des réactions n'efface rien | EN PROD | prod:src/modules/dispoteam/logic.js:611 |
| preuves-dt-p4:PREUVE-P4.md:127 | 2026-11-06 | audit | m6 : « schreibt » reçu vérifié (von connu) | EN PROD | prod:src/modules/dispoteam/praesenzSpeicher.js:79 |
| preuves-dt-p4:PREUVE-P4.md:133 | 2026-11-06 | audit | m7 : garde serveur sur state:dispomsgs | EN PROD | prod:M/20261106150400_dispoteam_dispomsgs_garde.sql:68 |
| preuves-dt-p4:PREUVE-P4.md:134 | 2026-11-06 | audit | m8 : emoji du statut borné | EN PROD | prod:M/20261106150050_dispoteam_status_setzen.sql:39 |
| preuves-dt-p4:PREUVE-P4.md:135 | 2026-11-06 | audit | m9 : bandeau PushEinladung qui chevauche son titre ; point de la Schnellwahl sans zustand | PAS EN PROD | jamais écrit |
| preuves-dt-p4:PREUVE-P4.md:136 | 2026-11-06 | audit | m10 : arrivée pendant une écriture en vol | EN PROD | prod:src/modules/dispoteam/components/DispoTeamKopf.jsx:57 |
| preuves-faul-hors-ligne:PREUVE-FAUL-T1.md:5 | 2026-11-06 | audit | lot faul-hors-ligne ACCEPTÉ : les écrans MA téléchargés pour le hors-ligne | EN PROD | prod:public/sw.js:160 (maVorratLaden) ; prod:src/__tests__/faul-hors-ligne/sw-ma-vorrat.test.js |
| preuves-faul-hors-ligne:PREUVE-FAUL-T1.md:33 | 2026-11-06 | audit | m-1 : le vorrat ne peut pas bloquer l'install (catch + test) | EN PROD | prod:public/sw.js:187 (vorratAnstossen hors install) |
| preuves-faul-hors-ligne:PREUVE-FAUL-T1.md:34 | 2026-11-06 | audit | m-2 : budget global de 60 s | EN PROD | prod:public/sw.js:142 |
| preuves-faul-hors-ligne:PREUVE-FAUL-T1.md:35 | 2026-11-06 | audit | m-3 : skipWaiting sans attendre le vorrat | EN PROD | prod:public/sw.js:146-149 |
| preuves-faul-hors-ligne:PREUVE-FAUL-T2.md:29 | 2026-11-06 | audit | n-1 : déclencheur de repli dans activate si aucun GET même origine | PAS EN PROD | jamais écrit (prod:public/sw.js:147 « Pas dans activate ») |
| preuves-faul-hors-ligne:PREUVE-FAUL-T3.md:13 | 2026-11-07 | audit | n-2 : banc du délai de 8 s (VORRAT_VERZUG_MS) | PAS EN PROD | origin/coord/faul-hors-ligne-t23 (banc absent de prod:src/__tests__/faul-hors-ligne/sw-ma-vorrat.test.js) |
| preuves-faul-hors-ligne:PREUVE-FAUL-T2.md:31 | 2026-11-06 | audit | garde ?frisch tombée dans un commentaire, inactive (à B.notif) | EN PROD | prod:public/sw.js:397 |
| preuves-h2-mineurs-reprise:PREUVE-h2-mineurs-reprise-T1.md:5 | 2026-11-07 | audit | lot ACCEPTÉ : la même saisie signée garde sa signature si la session tombe | EN PROD | prod:src/lib/storage.js:1141 ; banc prod:src/__tests__/h2ter/h2ter-file-comptes.test.js:120 |
| preuves-h2-mineurs-reprise:PREUVE-h2-mineurs-reprise-T1.md:36 | 2026-11-07 | audit | m-1 : banc « ② ter » (même clé, saisie différente, session nulle ⇒ garée, sans signature) | PAS EN PROD | jamais écrit |
| preuves-h2-mineurs-reprise:PREUVE-h2-mineurs-reprise-T1.md:45 | 2026-11-07 | audit | condition : intégrer par revert du revert 71271e12c, puis le lot | EN PROD | prod:src/lib/storage.js:1141 (H2-ter et la reprise présents) |
| preuves-h2b-t3:PREUVE.md:17 | 2026-11-06 | audit | MA-1 : trace trop grosse garée spur_zu_gross (mesure jsonb::text, bord 64 Kio) | EN PROD | prod:src/__tests__/h2bis/h2bis-tour5.test.js:119 ; h2-bis fusionnée |
| preuves-h2b-t3:PREUVE.md:30 | 2026-11-06 | audit | mi-1 à mi-3 : journal de la file (un seul vidage, ligne gardée, « gesendet ») | EN PROD | h2-bis fusionnée (relecture T4:7 « tiennent ») ; prod:src/lib/storage.js:3282 |
| preuves-h2b-t3:PREUVE.md:36 | 2026-11-06 | audit | mi-4 : hacher le nom de l'acteur au journal | EN PROD | relecture T5:17 (motiv « a-… ») ; h2-bis fusionnée |
| preuves-h2b-t3:PREUVE.md:41 | 2026-11-06 | audit | mi-6 : purger l'ancienne clé ausstand:journal | EN PROD | prod:src/lib/storage.js:3282 |
| preuves-h2b-t3:PREUVE-T4.md:16 | 2026-11-06 | audit | B-1 : une décision sur une entrée spur_zu_gross ne doit jamais écraser sans copie | EN PROD | relecture T5:8 ; prod:src/modules/diagnose/warteschlange.js:89 |
| preuves-h2b-t3:PREUVE-T4.md:43 | 2026-11-06 | audit | mi-a : hacher le grund au journal | EN PROD | relecture T5:93 (M-I tué) ; h2-bis fusionnée |
| preuves-h2b-t3:PREUVE-T5.md:61 | 2026-11-06 | audit / coordinateur | MA-1 : « Meine Version als Datei sichern » atteignable en ligne (tiroir) | EN PROD | prod:src/legacy/App.jsx:3945 |
| preuves-h2b-t3:PREUVE-T5.md:69 | 2026-11-06 | audit | mi-1 : le rejeu Diagnose d'une entrée trop grosse ne dit plus « wartet auf Bestätigung » | EN PROD | prod:src/modules/diagnose/warteschlange.js:82 et :89 |
| preuves-h2b-t3:PREUVE-T5.md:43 | 2026-11-06 | audit | mi-2 : pas d'adresse dans le nom du fichier téléchargé | EN PROD | prod:src/lib/storage.js:3354 (hachage 8) |
| preuves-h2b-t3:PREUVE-T5.md:45 | 2026-11-06 | audit | mi-3 : export refusé quand le compte courant est inconnu | EN PROD | relecture T6:86 (S1c) ; h2-bis fusionnée |
| preuves-h2b-t3:PREUVE-T5.md:72 | 2026-11-06 | audit | mi-4 : une décision sur une entrée « schleife » survit à un changement du serveur | PAS EN PROD | jamais écrit |
| preuves-h2b-t3:PREUVE-T5.md:74 | 2026-11-06 | audit | mi-5 : nouvelles phrases passées au registre et traduites | PAS EN PROD | jamais écrit (aucune traduction dans prod:src/i18n.js) |
| preuves-h2b-t3:PREUVE-T6.md:29 | 2026-11-06 | audit | B-1 : OfflineLeiste ne plante plus au passage en ligne ↔ hors ligne (hooks avant tout retour) | EN PROD | prod:src/components/OfflineLeiste.jsx:60 |
| preuves-h2b-t3:PREUVE-T6.md:46 | 2026-11-06 | audit | mi-1 : bancs qui gardent « Verwerfen attend un fichier produit » | EN PROD | relecture T7:69 ; h2-bis fusionnée |
| preuves-h2b-t3:PREUVE-T6.md:55 | 2026-11-06 | audit | mi-2 : ausstandDatei chargé en statique | EN PROD | prod:src/legacy/App.jsx:3945 (aucun import() d'ausstandDatei) |
| preuves-h2b-t3:PREUVE-T6.md:61 | 2026-11-06 | audit | mi-4 : « fichier produit » = « téléchargement déclenché » (accepté, Papierkorb en filet) | PAS EN PROD | jamais écrit (limite gardée) |
| preuves-h2b-t3:PREUVE-T6.md:69 | 2026-11-06 | audit | mi-7 : captures claire et sombre identiques | PAS EN PROD | jamais écrit |
| preuves-h2b-t3:PREUVE-T7.md:21 | 2026-11-07 | audit | MA-1 : gestes du bandeau morts hors ligne (import dynamique) | EN PROD | prod:src/components/OfflineLeiste.jsx:450 et :454 |
| preuves-h2b-t3:PREUVE-T7.md:47 | 2026-11-07 | audit | MA-2 : conflit de code OfflineLeiste avec le hotfix kaskade | EN PROD | prod:src/components/OfflineLeiste.jsx:60 (les deux lignes gardées) |
| preuves-h2b-t3:PREUVE-T8.md:75 | 2026-11-07 | audit | mi-T8-1 : retirer readdirSync / statSync inutilisés | EN PROD | prod:src/__tests__/h2bis/h2bis-tour7.test.js (plus importés) |
| preuves-h2b-t3:PREUVE-T8.md:83 | 2026-11-07 | audit | mi-T8-2 : conflit trivial sim5-t6u (même valeur, commentaire) | EN PROD | prod:docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/H2-TER/RECETTE-TRAIN-SIM5.md:4 |
| preuves-h2b-t3:PREUVE-T8.md:90 | 2026-11-07 | audit | mi-T8-3 : phrase juste quand le fichier est parti puis que la suite échoue | EN PROD | prod:src/lib/ausstandDatei.js:17 et :50 |
| preuves-h2b-t3:PREUVE-T8.md:98 | 2026-11-07 | audit | mi-T8-4 : banc du catch « Datei » du bandeau | EN PROD | prod:src/__tests__/h2bis/h2bis-tour8.test.js:103 |
| preuves-h2b-t3:PREUVE-H2TER-R2.md:131 | 2026-11-07 | audit | r2-mi-1 : banc du catch de « Prüfen & senden » du tiroir | EN PROD | prod:src/__tests__/h2ter/h2ter-8-pruefen-online.test.js:78 |
| preuves-h2b-t3:PREUVE-H2TER-R2.md:136 | 2026-11-07 | audit | r2-mi-2 : la recette nomme la tête qu'elle couvre | EN PROD | prod:docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/H2-TER/RECETTE-TRAIN-SIM5.md:4 |
| preuves-h2b-t3:PREUVE-H2TER-R2.md:184 | 2026-11-07 | audit | t8m-mi-1 : garder la cause précise d'un refus après le fichier | EN PROD | prod:src/lib/ausstandDatei.js:51 |
| preuves-h2b-t3:PREUVE-H2TER-R2.md:71 | 2026-11-07 | audit | 42 bancs pglite non joués (« la suite du train ») | PAS EN PROD | jamais écrit (aucune trace de passage) |
| preuves-hotfix-logo:PREUVE-hotfix-logo-T1.md:3 | 2026-11-07 | audit | hotfix logo ACCEPTÉ : logo de chargement immobile (plus de b0float ni b0draw) | EN PROD | prod:index.html (aucun b0float / b0draw) ; coord/hotfix-logo-statique-50fb fusionnée |
| preuves-hotfix-logo:PREUVE-hotfix-logo-T1.md:12 | 2026-11-07 | audit / propriétaire | m1 : si le propriétaire veut un logo strictement immobile, retirer le translateY du fondu b0in / bootin | PAS EN PROD | jamais écrit (prod:index.html et prod:src/styles.js gardent translateY(10px)) |
| preuves-hotfix-logo:PREUVE-hotfix-logo-T1.md:13 | 2026-11-07 | audit | m2 : retirer @keyframes bootfloat inutilisé | PAS EN PROD | jamais écrit (prod:src/styles.js:103) |
| preuves-hotfix-postfach:postfach-407c-relcss/LISEZMOI.txt:3 | 2026-11-08 | audit | hotfix Postfach : groupes repliables, en-tête en grille (point / titre / chevron) | EN PROD | prod:src/styles.js:6748 ; banc prod:src/__tests__/notif-bout-en-bout/d1-telefon-nicht-verbunden.test.jsx:68 |
| preuves-hotfix-postfach:postfach-407c-relcss/LISEZMOI.txt:5 | 2026-11-08 | audit | en paysage téléphone (667×375, 844×390), le panneau cloche déborde ; 25 à 45 px de liste visibles | PAS EN PROD | jamais écrit (prod:src/styles.js:20672 ne borne le panneau que sous 620 px de large) |
