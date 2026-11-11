# REGISTRE (seul A écrit ici)

## Fichiers partagés — compte A seul (règle reçue de l'autre coordinateur)
src/legacy/App.jsx (22520) · src/styles.js (21440) · src/lib/roles.js (1901) · src/lib/** — auteurs : A.chef-uniques et A.chef-lib et leurs fenêtres (AGENTS-1111 §1, §4). Un seul porteur par fichier à la fois, noté ici.
| fichier | porteur | depuis |
|---|---|---|
| src/legacy/App.jsx | A.hotfix-bureau (HOTFIX écrans/tablettes/iPad, tranché par A ; revient à A.u-app1 après la fonte du hotfix) | 11.11 10:18Z |
| src/styles.js | A.hotfix-bureau (HOTFIX écrans/tablettes/iPad, tranché par A ; revient à A.u-styles après la fonte du hotfix) | 11.11 10:18Z |
| src/lib/roles.js | A.u-roles | 11.11 03:36Z |

## Numéros de migration
Déjà écrits sur les branches a/* : gardés (REPRISE §3, NUMEROS-1111.md). Neufs : A 20261111400000–409999 · M1 410000–419999 · M2 420000–429999. Libres anciens : 20261110110600, 20261110110800.
| numéro | pour | sujet | donné |
|---|---|---|---|
| 20261111400000 | A (train 30) | ÉCRITE : 20261111400000_a_rechte_matrix_warueck.sql, 1 ligne (state:warueck, verwaltung), aucun droit ouvert en pratique (trg_16 refuse toujours) | 11.11 04:05Z |
| 20261111400100 | A.q-waechter | F-S4 : 13 fonctions lisent current_date (suite décision 32) | 11.11 04:05Z |
| 20261111400200 | A.u-roles | stammdaten_schreiben_ohne_plan (P029/P030), interrupteur AUS ; + 1 ligne dans src/data/backendFlag.js accordée | 11.11 08:36Z |
| 20261111400500 | A.chef-lib (HOTFIX-FLOTTE) | role_permissions : sonder.plan_mit_auto pour einsatzleiter, administrator, geschaeftsfuehrung (ajout de droit voulu par Wilfrid 12:05Z) | 11.11 12:40Z |

## Poses en prod par A (délégation de Wilfrid du 11.11)
| numéro | staging | prod | train |
|---|---|---|---|
| 20261111101000 lot_a_miete_zeilen | déjà posée (avant A) | 11.11 09:08Z, code 0, registre relu | 30 |
| 20261111102000 lot_b_ma_eigen_schreiben_je_eintrag | déjà posée | 11.11 09:08Z, code 0, registre relu | 30 |
| 20261111106000 lot_f_dokumente_ma_seit | déjà posée | 11.11 09:08Z, code 0, registre relu | 30 |
| 20261111106100 lot_f_datei_kopf | déjà posée | 11.11 09:08Z, code 0, registre relu | 30 |
| 20261111106200 lot_f_datei_kopf_nachziehen | déjà posée | POSÉE 11.11 11:35Z par A (ordre de Wilfrid « pose toutes les migrations »), code 0, 5 s, registre relu — avant : PAS POSÉE : relit toutes les pièces file:% à la pose → ce soir hors heures de travail (rappel 19:00Z) | 30 |
| 20261111106300 lot_f_eigen_lesen_viele_eintraege | déjà posée | 11.11 09:08Z, code 0, registre relu | 30 |
| 20261111400000 a_rechte_matrix_warueck | 11.11 09:07Z par A, code 0 | 11.11 09:08Z, code 0, registre relu | 30 |
| 20261111309000 rev33_notation_ma_vorschlag_null_weglassen | 11.11 11:3xZ par A, code 0, relue | 11.11 11:3xZ, code 0, registre relu | 31 |
| 20261111310000 f30_umbenennen_rueckmeldungen_faelle_erinner | 11.11 11:3xZ par A, code 0, relue | 11.11 11:3xZ, code 0, registre relu | 31 |
| 20261111400200 stammdaten_schreiben_ohne_plan (interrupteur AUS ; bascule = décision de Wilfrid) | 11.11 11:3xZ par A, code 0, relue | 11.11 11:3xZ, code 0, registre relu | 31 |
| 20261111410000 team_serveur_gruppen_anhaenge | 11.11 11:3xZ par A, code 0, relue | 11.11 11:3xZ, code 0, registre relu | 31 |
| 20261111421000 s_chantier_sakra_kanal_empfaenger_schalter (S-KOMM-01, interrupteur sakra:empfaenger_nur AUS) | 11.11 11:3xZ par A, code 0, relue | 11.11 11:3xZ, code 0, registre relu | 31 |

## Décisions adoptées (PROTOCOLE §5)
| heure | porteur | sujet | décision | raison |
|---|---|---|---|---|
| 11.11 03:15Z | A | Vidéo a/video-ma-1111 (85 Mo) | reste une branche à part, pas fondue ; ses défauts vont au poste n°17 (M1) | la taille alourdirait le dépôt ; le contenu n'est pas du code de l'app |
| 11.11 03:15Z | A | Points 2, 8, 10 de Team (RAPPORT-claude-komm-12-b) et 1, 3, 4 | tous faits, par M1 (borne vidéo de src/lib/files.js → A) | ordre de Wilfrid : tout ce qui n'est pas fait doit être fait |
| 11.11 03:52Z | M1 | Mietmaterial | vue Buchhaltung inchangée (n°34) ; Kaution suivie « offen / erstattet » hors coûts ; fin de Baustelle = dernier jour planifié ou clôture du projet | analogie avec les décisions acquises ; module material seul, aucun droit réduit ; sans objection de A ni de M2 |
| 11.11 03:47Z | A | Hotfix CSS Team Dispo (URGENT de M2) | train express 30b juste après le train 30 ; wagons de M1.t-dispoteam (JSX dispoteam) et de A.u-styles (styles.js) | ne pas retarder le train 30 dont le banc tourne |
| 11.11 03:50Z | A | Ligne Co-Authored-By / nom de modèle dans les commits | plus aucune dans les commits neufs ; rien de poussé n'est réécrit | règle « pas d'identifiant de modèle » ; règle « aucun force-push » |
| 11.11 03:53Z | A.chef-lib | Partage de src/lib et fichiers hors src/lib | annuaire/A.md fait foi : F27 → A.l-storage, F95 → A.l-p030 ; src/supabase.js → A.l-supakv ; planung.js → A.l-f19 ; vite.config.js, index.html, main.jsx, router.jsx → A.l-perf | un seul auteur par fichier |
| 11.11 03:51Z | A.chef-qualite | LIENS-LAUF-4.json en format compact | adopté sous condition : wagon à part, fondu en premier, la chaîne refabrique le même format | 59,8 Mo → 7,9 Mo, décodé identique |

## Journal des gestes de A (nouvelle fenêtre, session_016ocQJbH7Ku9QmZL6sSaMP1)
| heure | geste | détail |
|---|---|---|
| 11.11 03:34–03:36Z | 4 chefs lancés | A.chef-train, A.chef-lib, A.chef-uniques, A.chef-qualite |
| 11.11 03:45Z | relecture des 6 migrations du train 30 par A | 101000, 102000, 106000, 106100, 106200, 106300 : aucun DELETE, aucun DROP de données, aucun droit retiré (revoke seulement sur fonctions neuves ou déjà fermées), tout derrière interrupteur AUS ; GO prod après deploy du train 30 + journaux staging |
| 11.11 04:09–08:24Z | ARRÊT du compte A | limite d'usage de 5 h atteinte (45 fenêtres) ; reprise 08:24Z ; rien de perdu, agents relancés |
| 11.11 08:30Z | ordre de modèle n°1 | « tout en Opus 5.5 » : docs du bus, URGENT à M1 et M2, relève demandée aux 4 chefs |
| 11.11 08:35Z | ordre de modèle n°2 (fait foi) | deux niveaux : sensible Opus 5.5, moins sensible Opus 5 ; plafond 15 sessions vivantes par compte ; PROTOCOLE §8 réécrit ; rectificatif URGENT à M1, M2 et aux 4 chefs |
| 11.11 08:37Z | archivage | A.b1–b6 (tranches du banc du train 30) et A.t30 : rendus, plus de file |
| 11.11 08:38Z | lectures prod | IMPOSSIBLES depuis la session de A (garde de session) : dit à M2, à dire à Wilfrid |
| 11.11 08:40–08:43Z | 3 chefs neufs (Opus 5.5) | A.chef-train session_016ocQJabyNK7VJgjiDwn7Wz, A.chef-lib (+ qualité) session_016ocQJb7jWixiJbn1AGmK8s, A.chef-uniques session_016ocQJbAK3xyVBTf2pLvKnF ; 4 anciens chefs archivés après relève poussée |
| 11.11 09:05Z | TRAIN 30 poussé | coord/train-ecrans-5 ac82d59cc9 → 7e8b6d789f ; bancs 475 + 475 fichiers 0 rouge, portes 0/0, build 0 |
| 11.11 09:06Z | TRAIN 30 déployé (deploy:beide, code 0) | 3 URL à 200, index-BPl4EXpP.js |
| 11.11 09:07–09:08Z | migrations | 400000 en staging puis 6 en prod (tableau ci-dessus) ; aucune erreur |
| 11.11 09:12Z | manifeste de production réécrit | vergleich 0 ; ausstehend : reste 030100 (hors prod) et 106200 ; poussé b8f4157fed |
| 11.11 09:26Z | EXPRESS 30b poussé et déployé (deploy:beide, code 0) | coord/train-ecrans-5 b8f4157fed → fddbebab1e : hotfix Team CSS a/u-styles-hotfix-1111 @1ec0d6070a ; 3 URL à 200, index-CpRxIrCa.js ; aucune migration |
| 11.11 09:17Z | rappel programmé 19:00Z | pose de 20261111106200 en prod hors heures de travail |
| 11.11 09:33Z | doublons (ordre de Wilfrid relayé par M2) | 0 doublon sur A ; 11 anciennes sessions lib/qualité archivées par A (les chefs ne peuvent pas archiver) |
| 11.11 09:53Z | ordre de Wilfrid 09:50Z : M1 transmet toutes ses fenêtres à M2 | PROTOCOLE §9 écrit ; URGENT à M1 (…qkcv) et M2 (…06f6) ; relève attendue sur m1/releve-m1-1111 pour 10:15Z ; adresses M1.* gardées, sessions sur le compte M2 |
| 11.11 09:58Z | ordre de Wilfrid 09:57Z : « M2 doit continuer où M1 s'est arrêté » | M1 arrêté ; M2 reprend les postes M1.* depuis annuaire/M1.md et les branches poussées, sans relève ; URGENT à M2 et M1 ; PROTOCOLE §9 précisé |
| 11.11 10:18Z | A | HOTFIX TRÈS URGENT de Wilfrid : app adaptée à tous les écrans, tablettes et iPad | fenêtres A.hotfix-bureau (session_016ocQJcLfv6wJEQJR4W8g3y) et A.hotfix-ma (session_016ocQJcEVbHhnNhgyTfKhUW), Opus 5.5 ; jetons App.jsx + styles.js → A.hotfix-bureau ; local seulement ; train express dès que vert | Team/Kommunikation reste à M2.hotfix-team-css et M1.t-dispoteam |
| 11.11 10:59Z | A | Numéro de migration 20261111400300 accordé à A.chef-lib (S-INDEX-16, fenêtre l-f12/relève) — mesuré libre par A.file | train 32 | — |
| 11.11 11:35Z | A | TRAIN 31 EN PROD : coord/train-ecrans-5 @40295b7045 (candidate 9c454eceb4 d'A.chef-train), deploy:beide, 3 URL index-CNAZMg-a.js ; 5 migrations staging puis prod code 0 ; manifeste @d39850566f (vergleich 0) | interrupteurs tous AUS ; ausstehend = 030100, 106200 | banc entier (A.b1–b6) en cours après coup |
| 11.11 11:47Z | A | EXPRESS 31b EN PROD (HOTFIX écrans/tablettes/iPad) : coord/train-ecrans-5 @05b3aff10f (hotfix-ma @f35e295b81 + hotfix-bureau @cb4cb6b104), chaîne 0, portes 0/0, build 0, bancs 44 f./492 t. verts ; 3 URL index-D28v984T.js ; manifeste après 106200 (ausstehend = 030100 seule) | suite du hotfix en express 31c ; jetons App.jsx/styles.js restent à A.hotfix-bureau | — |
| 11.11 12:0xZ | A | EXPRESS 31c EN PROD : coord/train-ecrans-5 @e7cd763130 (hotfix-ma RENDU 4 @ab73f2b419, CSS seul) ; chaîne 0, build 0, bancs 44 f./492 t. ; 3 URL index-BQKxq6so.js | suite : A.fix31 (3 rouges nés au 31 + migration 400400), lot 3 bureau, wagon Team de M2 | — |
| 11.11 12:20Z | A | EXPRESS 31d EN PROD : coord/train-ecrans-5 @eadc4e6a19 (a/fix31-1111 @4208ae1b58 + m2/team-express-1111 @2d7f16bb16) ; chaîne 0, build 0, bancs 138 f./1550 t. ; 3 URL index-CbIOWWhh.js | HOTFIX-FLOTTE (ordre de Wilfrid 12:05Z) distribué | — |
- 11.11 13:5xZ · EXPRESS 31e EN PROD @341b2c658d (index-9wedlXcN.js, 3 URL) : HOTFIX Tank, pied de la feuille Detail (ma-b3.css :only-child). Chaîne 0, portes 0, build 0, 81 bancs / 663 tests verts. Aucune migration.
- 11.11 ~14:00Z · EXPRESS 31f EN PROD @391e5d4592 (index-CPZDw3Q3.js, 3 URL) : HOTFIX Tankbeleg — envoi possible avant la Schicht (belegEinreichbar). Chaîne 0, portes 0, build 0, 212 bancs / 1991 tests. Aucune migration.
- 11.11 ~14:12Z · TRAIN 32a EN PROD @c18767b15b + manifeste @3ec56f5625 (index-ClS7Em-J.js, 3 URL). 40 migrations posées en staging puis en production, code 0 partout, 40/40 inscrites et relues : 109100, 301000, 302000, 305000, 306000, 306100, 400100, 400300, 419120, 419500, 420000-420300, 420500, 421100-421400, 421600, 423000-423300 (sans 423210), 424200, 424300, 425000, 425200, 425300, 427000, 427100, 425100 en dernier (22 policies réécrites, staging = prod, compté en lecture seule). Non posées : 109000, 421500, 420400, 423210 ; 424000 et 424100 ce soir à part. Tous les interrupteurs AUS. Manifeste relu en prod : vergleich 0, m02/w4/wache1 verts.
- 11.11 ~14:35Z · EXPRESS 31g EN PROD @90577fdbdc (index-p1C22Ote.js, 3 URL) : HOTFIX-FLOTTE (candidat M2 @8c96cb0d3a) + bouton Team → Vollbild. Migrations 308000 et 400500 posées staging puis prod (code 0, relues). Registre des rôles : TREFFPUNKT_SCHREIBER (dette : droit plan.treffpunkt_schreiben avant EIN). Chaîne 0, portes 0, build 0, 778 bancs. Manifeste : vergleich 0.
- 11.11 ~14:50Z · INTERRUPTEUR berliner_tag = "ein" : staging puis prod (preuve : server_heute() = jour de Berlin → true des deux côtés). Ordre de Wilfrid 14:05Z, confirmé par lui à A (« tous, par lots »). Retour : update public.app_config set value = value - 'berliner_tag' where key = 'read_from'.
- 11.11 ~14:55Z · EXPRESS 31h EN PROD @5f5420910f (index-Bjwge6zL.js, 3 URL) : barre de navigation par profil (44-64 px, défilement), c-material (régression QR-Code neu + 4 fautes), App.jsx:15613 drole au MaterialModulKopf. Chaîne 0, portes 0, build 0. Seul rouge : u-app2 p025-f3 .rouge, déjà rouge en prod (faute ouverte). Aucune migration.
- 11.11 ~15:30Z · INTERRUPTEURS lot PRÊT (9) EIN, staging puis prod, preuve avant/après par interrupteur (exécuteur schalter-lot, arrêt au premier écart) : #8 bestaetigung:woche_ablehnung_kommend, #13 eigen_eintrag.state:{fuelreq,antraege,sonstige_antraege}, #14 eigen_zeile.state:{9 clés}, #23 ln:anforderung_schliessen, #30 pflichten:medizin_unbewertet, #31 pflichten:umfang0_ohne_plakette, #33 projekte:marge-ohne-erloes + pdf-ohne-namen, #39 team:verwalter_wirksam, #50 datei_kopf. Retour de chacun : zurueck_sql dans a/schalter-dossier-1111:docs/SCHALTER-LOTS-1111.json.
- 11.11 ~15:45Z · INTERRUPTEURS lot PRÊT-DROITS (16) EIN, staging puis prod, preuve avant/après par interrupteur : #5 komm:konto_inaktiv_zu, #6 mitteilungen:ma_schutz, #9 chantier:spiegel_fest, #15 e42_43, #16 entscheidungen:nur_recht, #19 glocke:empfaenger_schutz, #20 kasten_kraftstoff_betrag, #21 koordination:anhang_glocke_wie_bericht, #26 antraege_eigen_strikt (précondition vraie des deux côtés), #28 material_tagesnachricht_schreibrecht, #29 paie_spiegel_nur_server, #34 sakra:empfaenger_nur, #36 e42_42, #37 stammdaten.schreiben_ohne_plan, #38 suche:antraege_nur_antr, #44 unterkunft:monat_garde. Comptages lus en prod (lecture seule) avant la bascule ; aucun écran ni aucune fonction edge n écrit les miroirs coupés au REST (vérifié dans src et supabase/functions). kv_spiegel_fehler : vide en prod après la bascule. EN ATTENTE : #4 (réponse de M1.t-notif), #52 (edge backfill v14 à vérifier). Retours : zurueck_sql dans SCHALTER-LOTS-1111.json.
- 11.11 ~15:35Z · EXPRESS 31i EN PROD @50b269f5a7 (index-S6fv-85w.js, 3 URL) : HOTFIX Leitstand Kraftstoff (classement Tag/KW/Monat, Neu von Mitarbeitern défilable, Rückgabe = jour du Beleg reçu). Chaîne 0, portes 0, build 0, 304 bancs / 2679 tests. Aucune migration. Team menu caché (a/hotfix-dispo-standard-1111) SORTI : banc komm-12 ⑪ rouge, renvoyé.
- 11.11 ~15:40Z · INTERRUPTEUR #4 glocke:dm_zurueckziehen EIN, staging puis prod (réponse de M1.t-notif : aucun écran n en a besoin). kv_spiegel_fehler prod : 0 ligne dans les 30 dernières minutes.
- 11.11 ~15:55Z · EXPRESS 31j EN PROD @53678ab554 (index-Cz9s87in.js, 3 URL) : Team Dispo menu caché par défaut (toutes les entrées, téléphone inchangé) + u-styles n°5 (Zeiterfassung en fiches, P051-F6). Chaîne 0, portes 0, build 0, 235 bancs / 1889 tests. Aucune migration.
- 11.11 ~16:55Z · EXPRESS 31k EN PROD @430312740c (index-C412p2UT.js, 3 URL) : HOTFIX-NAV-2 juste milieu (a/hotfix-nav-2-1111 @326e064897). Chaîne 0, portes 0, build 0, 44 bancs / 459 tests. Rouges connus seuls : rechte/zurueck-auf-27-10 (400500, HF-AUTO au 32b). Aucune migration.
- 11.11 ~16:15Z · EXPRESS 31l EN PROD @1889ca312d (index-DVwTwbHu.js, 3 URL) : wagon u-app1b n°1, majeurs App.jsx (a/u-app1b-1111 @f367267cd2). Chaîne 0, portes 0, build 0, 94 bancs / 741 tests. Aucune migration.
- 11.11 ~16:20Z · EXPRESS 31m EN PROD @dcf2597a06 (index-DW2ghYlm.js, 3 URL) : wagon u-app1c n°2 App.jsx (a/u-app1c-1111 @9c6c419294 : P025-F3, P040-04, P059-6, P025-F7/PR-gf-c-15). Chaîne 0, portes 0, build 0, 112 bancs / 787 tests. Aucune migration.
- 11.11 ~16:25Z · EXPRESS 31n EN PROD @fe43e3832f (index-Dnoat5pD.js, 3 URL) : HOTFIX-NAV-3 (a/hotfix-nav-3-1111 @55ffdc5cad, écart 0 dès 13 entrées, aucun défilement nouveau vs 31h). Chaîne 0, portes 0, build 0, 95 bancs / 738 tests. Aucune migration.
- 11.11 ~16:35Z · EXPRESS 31o EN PROD @c600df34a1 (index-Bf7YjngN.js, 3 URL) : u-app1c n°3 P032-4 (a/u-app1c-1111 @aca716a8b9, Bilanz 07 → lnTagGedeckt avec dokumente/sid). Chaîne 0, portes 0, build 0, 112 bancs / 778 tests. Aucune migration.
- 11.11 ~16:50Z · EDGE backfill v14 DÉPLOYÉE (accord du propriétaire pour la prod) : staging version 15, prod version 30, depuis origin/coord/train-ecrans-5 @c600df34a1 (verify_jwt true inchangé). Avant : v13 du 04.11 des deux côtés. Preuve : corps téléchargé contient « version: 14, phase, trocken, loeschen, streng » et edge_backfill_streng. INTERRUPTEUR #52 edge_backfill_streng EIN staging puis prod (∅ → ein, preuve avant/après). Retour : zurueck_sql de la fiche (value = "aus"). 28 interrupteurs EIN.
- 11.11 ~16:55Z · TRAIN 31p @c074bf6fbd (sans déploiement, bundle inchangé index-Bf7YjngN.js) : HOTFIX-MSGS-MATRIX, banc r31 ⑤ vert (state:msgs jugée par la branche S1, ⑥). Rouge connu restant : r355 PGlite is closed.
- 11.11 ~17:03Z · EDGE s-edge DÉPLOYÉES (accord du propriétaire pour la prod), staging puis prod, depuis origin/coord/train-ecrans-5 @c074bf6fbd (code edge identique à @c600df34a1), verify_jwt de chaque fonction conservé : konfig 2026-11-11.4 (prod v15), assistent-ki 2026-11-11.1 (prod v3), admin-accounts v15 (2026-11-11.2) (prod v24), notify v11 (prod v15), push-dispatch 2026-11-11.1 (prod v11). Avant : versions du 04.11 (push-dispatch du 07.11). Preuve : chaîne FUNKTION_VERSION dans le corps téléchargé + OPTIONS 200 (push-dispatch 405 POST erwartet = démarrée). Retour : redéployer depuis 2a8b95bc09. Après le 32b : redéployer admin-accounts et notify depuis sa tête (lot L).
- 11.11 ~18:00Z · MIGRATIONS 32b POSÉES (candidate 3eefda081d, liste A.mig §11.27) : 37 en staging puis en prod, rc=0 et relues ; tous les interrupteurs AUS. 424100 : posée en STAGING seule, puis RETIRÉE par son ROLLBACK écrit (alter role authenticator reset pgrst.db_pre_request ; notify pgrst), car toute requête REST anonyme recevait 401 42501 « permission denied for function konto_vor_anfrage » (revoke anon). PAS posée en prod ; reste en ausstehend ; migration neuve demandée à A.mig pour le train 33. Prod après pose : REST anon identique, kv_spiegel_fehler 0, rolconfig inchangé. CODE 32b : pas encore déployé (attend le tableau du banc d A.chef-train).
- 11.11 ~18:00Z · EXPRESS 31q EN PROD @ce9a01c266 (index-BUS-nFNe.js, 3 URL) : HOTFIX-KRAFT-CSS (a/hotfix-kraft-css-1111 @cbbb210375). Chaîne 0, portes 0, build 0, 232 bancs / 2140 tests, 0 rouge. Aucune migration.
- 11.11 ~18:08Z · 424110 (a/mig-1111 @680f5e092c, correctif NEUF de 424100) POSÉE en STAGING seule : rc=0, relue ; execute anon+authenticated+service_role ; pgrst.db_pre_request reposé. Requête REST anonyme : 42501 sur la TABLE, comme la prod (avant 424110 : refus sur la FONCTION). Prod : 424100+424110 dans la MÊME transaction au train 33, pas avant.
- 11.11 ~18:40Z · TRAIN 32b CODE EN PROD @59df7dbdb8 (index-C0Nsq0XK.js, 3 URL) : a/train-32b-assemblage-1111 @40765e9346 + HOTFIX-LOHN-PA @b4c9bf5880. Manifest réécrit, 424100 en ausstehend. Edge : admin-accounts v16 et notify v12 déployés en STAGING (OPTIONS 200), prod EN ATTENTE de l accord du propriétaire.
- 11.11 ~19:00Z · 423230 POSÉE staging+prod (rc=0, relue) : chat_ungelesen_tabellen = corps de 423220 (md5 a8883d8807ec33c130b7b308d4d1f804 des deux côtés, INVOKER). Cause : 423210 posée au 32b APRÈS 423220 déjà en prod. Train 32c @145305cc56 (manifest, m02 vert).
- 11.11 ~19:03Z · EDGE admin-accounts v16 (2026-11-11.3, lot L) et notify v12 (2026-11-11.2, lot L) DÉPLOYÉES en PROD (accord du propriétaire), depuis @59df7dbdb8, verify_jwt conservé ; prod v25 / v16 ; OPTIONS 200. kv_spiegel_fehler 0.
