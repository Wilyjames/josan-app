# AUDIT AX2-M5 · les ordres reçus par M5 · M4.r-paie-39

**ÉTAT 05:54Z, ARRÊTÉ sur ordre (M5 …o59f) : fichier COMPLET pour son périmètre, rendu à 05:30Z (…g5f8).**
Lu : travail/M5/DOSSIERS-POSE.md, ANCIENS-39.md, TABLEAU-AUDIT.md, DECISIONS-POUR-M4.md, et les 96 ordres de inbox/M5 (DEMANDE, VERDICT, URGENT, JETON, BLOQUE, et tous les messages de M4).
PAS LU :
- les INFO et RENDU de inbox/M5 venus d'autres fenêtres que M4 (environ 320 messages) : ce sont des comptes rendus, pas des ordres ;
- les messages arrivés après 05:17Z (le fetch des branches date de 05:17Z) ;
- la base de données (aucune lecture de staging ni de prod) : les états « allumé » et « posé en base » sont ceux rapportés par M4.

Lecture seule (STOP et HALTE du propriétaire), sans code, sans fusion, sans sous-agent.
Commande : M5 …ts7l. Forme : travail/M5/AUDIT-ORDRES-A-M1-M5.md.
Repères :
- prod = origin/coord/train-ecrans-5 @86cba9abef ;
- 39 = origin/a/train39b-1113, tête du moment @536a7f2678 (lue au fetch de 05:17Z).

Méthode :
- « EN PROD » veut dire que le contenu se trouve sur @86cba9abef, preuve fichier:ligne.
- Pour un hotfix, je montre deux choses : sa tête est ancêtre de @86cba9abef, et une ligne de son propre commit se trouve en prod.
- Pour le train 38, posé par UN commit squash de M4, aucune tête n'est ancêtre de la prod. La preuve est donc le CONTENU : le fichier de migration présent dans supabase/migrations de la prod, ou la ligne retrouvée.
- « dans le 39 » = présent sur a/train39b-1113, mais PAS en prod.

Section 5 : les 96 ordres de inbox/M5 (DEMANDE, VERDICT, URGENT, JETON, BLOQUE, et les TOURS de M4), dans l'ordre du temps. Un ordre déjà couvert par les sections 1 à 3 renvoie à sa ligne. Les ordres de pure coordination (transfert, tour, fiches, demandes de passe navigateur, accusés) sont comptés à la fin, sans ligne.

| source | date | qui | ce qui était demandé | EN PROD (preuve sur @86cba9abef) / PAS EN PROD |
|---|---|---|---|---|
| **1. travail/M5/DOSSIERS-POSE.md** | | | | |
| DOSSIERS-POSE (POSÉ 21:03Z) | 13.11 | M4 | hotfix perf index @af47370afa | EN PROD : tête ancêtre ; src/lib/geraete-konto.js:61 |
| DOSSIERS-POSE (POSÉ 21:03Z) | 13.11 | M4 | hotfix plan-update @05751add35 | EN PROD : tête ancêtre ; src/lib/schreibfile.js:72 |
| DOSSIERS-POSE (POSÉ 21:03Z) | 13.11 | M4 | crédit de connexion @f8f6b08232 (sans les filtres Datencenter) | EN PROD : tête ancêtre ; src/AuthGate.jsx:1188 |
| DOSSIERS-POSE (n°3, 22:34Z) | 13.11 | M4 | quelle-dokumente @aad5897f33 | EN PROD : tête ancêtre ; src/lib/kvLeseRecht.js:103 |
| DOSSIERS-POSE (n°3) | 13.11 | M4 | tank @f47ca6b794 + migration 432670 | EN PROD : tête ancêtre ; supabase/migrations/20261113432670_hotfix_tank_anfrage_korrektur.sql ; src/modules/maB3/ma-b3.css:59 |
| DOSSIERS-POSE (n°4, 23:27Z) | 13.11 | M4 | lohn-pause @c5f8472e85, clé lohn:ohne_pause_schicht éteinte | EN PROD : tête ancêtre ; src/lib/ohnePauseSchicht.js:12. L'allumage de 01:33Z est un état de la base : il n'a pas été lu, aucune lecture de la prod |
| DOSSIERS-POSE (n°4) | 13.11 | M4 | Planungsassistent @140c716938 | EN PROD : tête ancêtre ; src/styles/refonte/dispo.js:331 |
| DOSSIERS-POSE (n°5, 00:09Z) | 14.11 | M4 | rech v5 @2217856c8b, clé rechnung.register_v5 éteinte | EN PROD : tête ancêtre ; src/legacy/App.jsx:17224 (clé lue par l'app) |
| DOSSIERS-POSE (n°5) | 14.11 | M4 | Datencenter (filtres à 390) + lueur de connexion @6c91413b4c | EN PROD : tête ancêtre ; src/modules/datencenter/components/DatencenterView.jsx:12 |
| DOSSIERS-POSE (n°6, 01:04Z) | 14.11 | M4 | rech cartes 390 @89205b1387 | EN PROD : tête ancêtre ; src/modules/ln/components/ErloesMehrfach.jsx:24 |
| DOSSIERS-POSE (n°6) | 14.11 | M4 | lohn-pause écran @62ecc34f0e | EN PROD : tête ancêtre ; src/legacy/App.jsx:10203 |
| DOSSIERS-POSE (n°7, 01:49Z) | 14.11 | M4 | ausgabe-art @68692a6372, clé material:ausgabe_ablage_foto | EN PROD : tête ancêtre ; src/modules/material/ausgabeArt.js:15 ; src/modules/material/components/MaterialBaustellen.jsx:325 |
| DOSSIERS-POSE (n°8, 02:03Z) | 14.11 | M4 | rech Storno @e1f61f145c | EN PROD : tête ancêtre ; docs/schalter/rechnung-register-v5.md:44 |
| DOSSIERS-POSE (n°8, RÉSERVE) | 14.11 | M4 | onglet « 2025 » du classeur rech lu (lot 39, M3.rech) | PAS EN PROD : sorti du 39 par ordre du propriétaire du 14.11 (« on laisse les factures 2025 »), revert ce9f37334d sur a/train39b-1113 |
| DOSSIERS-POSE (n°9, 04:01Z) | 14.11 | M4 | lnp3 @51675a6977 (LN papier, plusieurs dépôts par Baustelle) | EN PROD : tête ancêtre ; docs/schalter/ln-vorbereitet-nur-auf-wunsch.md:45 ; src/lib/lnPapierMehrfach.js présent |
| DOSSIERS-POSE (n°9) | 14.11 | M4 | ArbZG Arbeitszeitregelung @f8205fc7f0 + migration 432680 ; planung:arbzg_streng éteinte | EN PROD : tête ancêtre ; supabase/migrations/20261113432680_hotfix_arbzg_regelung_schalter.sql ; src/legacy/App.jsx:6019 ; src/data/repositories/planung.js:847 |
| DOSSIERS-POSE (n°10, 04:24Z) | 14.11 | M4 | bande Zentrale à 390 | PAS EN PROD : m4/hotfix-zentrale-390-1114 @8d266b1e65. Sur la prod, ref={ueberlauf} est seulement sur la <nav> (src/modules/gemeinsam/ZentraleBand.jsx:67). Déploiement n°10 suspendu par la HALTE |
| DOSSIERS-POSE (TRAIN 38, 03:05Z) | 14.11 | M4 | train 38, 24 migrations, UN commit @d1566eb86a | EN PROD : d1566eb86a ancêtre de la prod ; p. ex. supabase/migrations/20261113432690_t18_sicherung_taeglich_und_aussen.sql, …432910_a3_fahrzeug_notiz_eng.sql, …432800…432830_a2m_*.sql |
| DOSSIERS-POSE (SUITE 38) | 14.11 | M4 | 433070 (D8 étape 3 ①), « POSÉE staging 03:23Z puis prod 03:24Z », clé d8:ohne_zuweisungen éteinte | PAS EN PROD dans le dépôt : le fichier 433070 est absent de supabase/migrations de la prod ET du 39 ; il n'existe que sur a/d8-1114 @0c43792ded. **ÉCART À SIGNALER** : selon M4 …07xw, la migration est appliquée en base, mais la branche de prod ne la porte pas |
| DOSSIERS-POSE (TRAIN 39, À MONTER) | 14.11 | M4 | D1, D13, D14, L-D7 v2, D3, D4, D5, D15, E7, B5 ét. 1, T31, a3-lib, verw-c, l-revue-b, l-audit-mix, a2-ma-fix, ba-01, t03 v2, design-stamm5, A1–A8, rech 2025, lot H | PAS EN PROD : voir chaque ligne des sections 2 et 3 ; le 39 lui-même n'est pas posé (a/train39b-1113 @536a7f2678 n'est pas ancêtre de la prod) |
| **2. travail/M5/ANCIENS-39.md** | | | | |
| ANCIENS-39 A1 | 14.11 | M4 → M2.a2-durch | Stammdaten (master) : toast « HTTP 404 » sous AUS | PAS EN PROD : m2/a2-durch-a1-1114 @22a0066b5c (2 lignes de StammdatenSchirm.jsx), ni prod ni 39 |
| ANCIENS-39 A2 | 14.11 | M4 → M2.s-noms37 | Stammdaten : 20 textes collés à 390 | PAS EN PROD : m2/a2-stamm-39-1114 @a485d738d5, ni prod ni 39 |
| ANCIENS-39 A3 | 14.11 | M4 → M1.a2-ma | Unterkunft à 390 : onglet actif caché, badge coupé | PAS EN PROD : m1/a2-ma-anciens-39-1114 @e7a7347fe5, dans le 39 (a/train39b-1113) |
| ANCIENS-39 A4 | 14.11 | M4 → M1.a2-ma | .jg-root déborde à la connexion | PAS EN PROD : jamais écrit (diagnostic demandé à nav37 seulement) |
| ANCIENS-39 A5 | 14.11 | M4 | Finanzen : fin-bst-liste défile à 390 | PAS EN PROD : rien à écrire, CLOS par M4 01:34Z (pas un défaut ; règle K3 fin-telefon gardée) |
| ANCIENS-39 A6 | 14.11 | M4 → M2.s-wagons37b | tableau Erlös collé sous AUS | PAS EN PROD : m2/a6-erloes-karten-39-1113 @e98fcc21fb, ni prod ni 39 |
| ANCIENS-39 A7 | 14.11 | M4 → M4.r-paie-39 | Entwurf d'AuftragKarte sans style (.jab dl/dt/dd) | PAS EN PROD : m4/r-paie-a7-39-1114 @ae9ae0e96b ; « .jab dl{ » absent de src/styles/refonte/assistenz.js sur la prod et le 39 ; passe nav37 suspendue (HALTE) |
| ANCIENS-39 A8 | 14.11 | M4 → M2.a2-droits | notiz_eng : 403 en console sous EIN | PAS EN PROD : m2/a2-droits-a8-1114 @332ede1036 (correction du BANC : le 403 venait de la sonde, pas de l'app) |
| ANCIENS-39 (reste) | 14.11 | M4 → M3.css37b | T32 (ui:zentrale_kopf) et T31 | PAS EN PROD : porteur M3.css37b, aucune tête nommée dans la source ; ui:zentrale_kopf sur la liste des INTERDITS D'ALLUMAGE |
| **3. travail/M5/TABLEAU-AUDIT.md** | | | | |
| TABLEAU D1 | 07.11 | M4 → M3.paiea39 | lohn-mineurs, clé lohn:mineurs_0711 éteinte | PAS EN PROD : origin/coord/lohn-mineurs @14af4c53ce ; la clé est absente de la prod et du 39 |
| TABLEAU B5 | 13.11 | propriétaire 22:07Z → M3.paiea39 | réduction de congé pour absence non payée, PROPOSÉE puis appliquée ou refusée par écran (Lohnmanager, Geschäftsführung) | PAS EN PROD : jamais écrit pour l'étape 2 (plan seul ; lecture Verwaltung A/B/C non tranchée, DECISIONS n°71 ; HALTE) |
| TABLEAU D2 | 13.11 | M4 → M3.paieB39 | restes audit paie L-M17, L-M7/M12, L-B2 : banc témoin | PAS EN PROD : m3/d2-temoin-39-1113 @f9f40c20b9, dans le 39. Les fonctions elles-mêmes sont déclarées en prod (trains 24/25) par M4 ; la preuve fichier:ligne est celle du banc témoin, qui n'est pas en prod |
| TABLEAU D3 | 13.11 | M4 → M2.s-droits37 | R3 koord / T1, clé koordination:aufgaben_garde | PAS EN PROD : m2/s-koord-d3-39-1113 @5b5c6d0fff ; 432920 seulement sur cette branche ; la clé est absente de la prod et du 39 |
| TABLEAU D4 | 13.11 | M4 → M2.a2-droits | rueckzahlung-garde sous AUS (432930) | PAS EN PROD : @d914a88907, dans le 39 (432930 dans supabase/migrations du 39 seulement) |
| TABLEAU D5 | 13.11 | M4 → M1.ba-22 + ba-18 | ma-erreichbarkeit client, clé mae:client (432940, 432950) | PAS EN PROD : m1/ba-22-d5-39-1113 @0c92882c7c et m1/ba-18-d5-mig-39-1113 ; 432940/432950 ni en prod ni dans le 39 ; la clé est absente |
| TABLEAU D6 | 14.11 | propriétaire 04:00Z | R7 ist-maid : écran de rattachement, PAR L'APP (outil SQL abandonné) | PAS EN PROD : jamais écrit (lot neuf suspendu par la HALTE) ; D6 (a)/(b) tranchés par M4 …eenb |
| TABLEAU D7 | 13.11 | M4 | aktueller_mitarbeiter_id (constat 3 = 3 sur 48) | EN PROD : src/modules/fuhrpark/repository.js:1637 ; banc src/__tests__/audit-e3/e3-fahrzeuge-aktueller-ma-pglite.test.js |
| TABLEAU D8 | 14.11 | M4 → A.mig | bascule zuweisungen → schicht_zeilen (étapes 0, 1, 3 ①) | PAS EN PROD dans le dépôt : a/d8-1114 @0c43792ded (433070, 433080) ; étapes ② ③ abandonnées (fonctions mortes) ; voir l'écart 433070 en section 1 |
| TABLEAU D9 | 13.11 | M4 → M1.ba-18 | stat-mineurs Kosten/Erlös je MA-Stunde | PAS EN PROD : m1/ba-18-d7-d9-1113 @fce614a889, dans le 39 |
| TABLEAU D10 | 13.11 | M4 → M1.a3-sql | MaStundenV5 + MJ-D1/D3 | EN PROD pour la fonction : MA-DESIGN-2 Stunden 8606ce0923 est ancêtre de la prod (src/legacy/App.jsx:20011, MQ2.stunden). Le banc de couverture m1/d10-stunden-v5-1113 @0a613eb054 est dans le 39 seulement |
| TABLEAU D11 | 13.11 | M4 → M2.chef-37 | mineurs acceptés (7 reprises) | PAS EN PROD : m2/d11-39-1113 @17bd42136e, dans le 39 |
| TABLEAU D12 | 13.11 | M4 → M1.ba-24 | rouges-charge 3/4 (vérification) | EN PROD : m2/charge-rouges-1112 @ec373afffa ancêtre de la prod |
| TABLEAU D13 | 13.11 | M4 → M3.app37 | décisions Lohn A–G (7 clés éteintes) | PAS EN PROD : m2/lohn-entscheide-1111 @f430fb0cae ; repris par m3/paie-39-d13-1113 @4a470c5e4e ; ni prod ni 39 |
| TABLEAU D14 | 13.11 | M4 → M4.r-paie-39 | l-audit-lohn lots 1/2/3 (L01, L02, L03, L20, ⑦, ⑩, sous clés AUS) | PAS EN PROD : m4/r-paie-d14-39-1113 @649e5ef7a2 ; les 6 clés lohn:* sont absentes de la prod, du 39 et de D13 |
| TABLEAU D15 | 13.11 | M4 → M3.app37 | C6 au 38 (paie s-lohn04 : fiche unique lohn:bestaetigt_ein_richter + preuve AVANT/APRÈS) | EN PROD par le contenu (38 squash) : docs/schalter/lohn-bestaetigt-ein-richter.md, docs/ALLUMAGE-1113/C6-PREUVE.md et src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js IDENTIQUES à l'octet à m2/s-lohn04-c6-preuve-1113 (commits a5c64b3738, 3dc6c5b86a) |
| TABLEAU D15 (reste) | 13.11 | M4 → M3.app37 | paie 3 et le reste de s-lohn04 / ba-03 (7 têtes du PLAN-39) | PAS EN PROD : au 39, porteur M3.app37 (« ce que D1 ne porte pas », M4 …eenb) |
| TABLEAU D16 | 13.11 | M4 → M3.lnp3 | Verwaltung AV-02 / AD-2 / AD-3 (wagon 16) | PAS EN PROD : m3/av02-38-1113 @3238ef5132 ; docs/schalter/verwaltung-av02-bestandsschutz-erneuerung.md seulement dans le 39 (et dans D13) |
| TABLEAU D17 | 13.11 | M4 → M1.ba-24 | T18 sauvegardes SQL (432690/700/710) | EN PROD : supabase/migrations/20261113432690_t18_sicherung_taeglich_und_aussen.sql, …432700_t18_sicherung_robot.sql, …432710_t18_sicherung_export_scheiben.sql |
| TABLEAU D18 | 13.11 | M4 → M3.rech | T48 Bautagebuch v2 (432760) | PAS EN PROD : @417d1ba4af ; 432760 dans le 39 seulement |
| TABLEAU D19 | 13.11 | M4 → M1.ba-18 | T03 v2 Unterkunft (432590) | PAS EN PROD : m1/ba-18-t03-v2-1113 @71c384c88f ; 432590 ni en prod ni dans le 39 (« dans la file du 39 ») |
| TABLEAU D20 | 13.11 | M4 → M2.a2-droits / M1.ba-24 / M2.s-maplan37 | Notiz → 432910 ; torWache 432530 | EN PROD : supabase/migrations/20261113432910_a3_fahrzeug_notiz_eng.sql ; …432530_m2_app_state_ma_schreiben_nur_regel.sql |
| TABLEAU D20 | 13.11 | M4 → M2.a2-droits | austritt (432360 → 432780) | PAS EN PROD : 432780 n'existe sur aucune branche ; la tête est A2-droits verlauf/austritt @7c8cb15515, encore sous 432360 (numéro neuf à donner par A.mig, M4 …eenb) |
| TABLEAU D20 | 13.11 | M4 → M3.rech | purge 432380 → 432790 (R2) | PAS EN PROD : 432790 n'existe sur aucune branche (R2 « en cours » chez rech, M4 …eenb) |
| TABLEAU D21 | 13.11 | M4 → M3.lnp3 | A2-sql mineures (432800–432830) | EN PROD : supabase/migrations/20261113432800_a2m_buero_tag_storniert.sql … 20261113432830_a2m_notification_upsert.sql |
| TABLEAU D21 | 13.11 | M4 | a2-partiels 06 | PAS EN PROD : rien à écrire, DOUBLON prouvé (M4) |
| TABLEAU D21 | 13.11 | M4 → M1.a2-ma | A2-ma-19, clé zeiten:ist_offen_bis_antwort | PAS EN PROD : la clé est absente de la prod ; dans le 39 seulement comme patch (docs/AUDIT2-1113/PATCH-A2-ma-19.md) |
| TABLEAU D22, …ypng | 13.11 ; 14.11 04:46Z | M4 → M3.css37b | T28 états vides (accepté pour le 38) | PAS EN PROD : ses 4 commits propres (c8d52e866e, 03598822a5, 89f3207a25, 72aa9b7d48) ajoutent 67 lignes d'app, et seules 21 se retrouvent sur la prod (des lignes génériques). Oublié du 38 ; remis au 39 : m3/t28-39-1114 @96ccacf84f (jeton App.jsx de 23 lignes demandé) |
| TABLEAU D22 | 13.11 | M4 → M1.ba-22 / M1.ba-21 | T10 Kaution ; T05 | PAS EN PROD : T10 @6d79a7e2e7 (« MONTÉ au 39 », en un commit) ; T05 au 39 après D5 |
| TABLEAU D22 | 13.11 | M4 | T45 | REFUSÉ PROPRIÉTAIRE (T45) |
| TABLEAU D22 | 13.11 | M4 → (M5 nomme) | a2-plan-14 | PAS EN PROD : m2/a2-plan-14-1113 (tête @117606bb42 selon M4 …eenb) |
| TABLEAU D23 | 13.11 | M4 → M3.rech | ba-05 w2 (K-01, R-02) | PAS EN PROD : m3/ba05-w2-38-1113 @691d7122d9 (« MONTÉ au 39 en un commit ») |
| TABLEAU D23 | 13.11 | M4 | ba-05-material : 3 clés AUS (429310 / 410 / 420) | EN PROD : supabase/migrations/20261111429310_m2_material_ma_nicht_erhalten.sql, …429410_m2_kraftstoff_ma_doppel_lesen.sql, …429420_m2_fuhrpark_rf2_archiv.sql ; allumage L4 PAS FAIT (HALTE) |
| TABLEAU D24 | 13.11 | M4 → M2.s-noms37 / M3.rech / M3.josan37 | lot j ; T01 hors ligne (sans photo) ; L07 Josan G3 | PAS EN PROD : lot j m2/lot-j-39-1113 @cbc4410971 dans le 39 ; T01 @3023b2b2ae ; L07 au 39 après D5 et T05 |
| TABLEAU D25 | 13.11 | M4 → M3.rech | ba-06 aup-uk / dt-01 + B3 | PAS EN PROD : m3/ba06-b3-38-1113 @59dc6c7b3d (« MONTÉ au 39 en un commit ») |
| TABLEAU D26 | 13.11 | M4 → M1.a3-sql + A.mig | SQL anciens en numéros neufs (> 432910) | PAS EN PROD : 432970 seulement sur m1/e7-qcm-1113 ; 432980 et 432990 ni en prod ni dans le 39 (voir E7) |
| TABLEAU D26 | 13.11 | M4 | 429910, T45, ZF-m4 | REFUSÉ PROPRIÉTAIRE pour T45 ; 429910 et ZF-m4 : PAS EN PROD, écartés par M4 (doublons) |
| TABLEAU D26 | 13.11 | M4 → M3.tuto37 | mod-tutorial comme base du tutoriel | PAS EN PROD : au 39 (V4), jeton src/lib/tutorial, 12 chapitres à corriger |
| TABLEAU E1 | 14.11 | propriétaire 04:28Z → M1.a3-sql + A.mig | idle_in_transaction_session_timeout 60 s | PAS EN PROD : réglage = 0 lu par M4 à 04:28Z ; commande E1 v2 @a7ca972ac1, non jouée (HALTE) |
| TABLEAU E2 | 14.11 | M4 | admin-accounts vérifie le jeton | EN PROD : supabase/functions/admin-accounts/index.ts:23 (lecture du jeton) ; 401 prouvé par M4 à 04:28Z |
| TABLEAU E3 | 14.11 | propriétaire 04:28Z → A.mig | staging : août 2026 « geschlossen », miroir Stammdaten | PAS EN PROD : staging seul ; commandes E3 v2 non jouées (HALTE) |
| TABLEAU E4 | 14.11 | propriétaire 04:28Z → M4.r-paie-39 | tableau de la prod contre les Lohnnachweise, puis réalignement par l'app | PAS EN PROD : script de lecture rendu (travail/M4.r-paie-39/E4-requetes-select.sql), pas encore joué ; réalignement par les écrans LOHN-EINSTELLUNGEN : jamais écrit |
| TABLEAU E5 | 13.11 | M4 → M2.s-noms37 | patchs ag-E3, 98 ancres, h2-ca85 (à classer) | PAS EN PROD : jamais commencé (« pas commencé ») |
| TABLEAU E6 | 13.11 | M4 → M3.paiea39 | Wortlaut L-M5 (ÜZ 25 % au-delà de 8 h/jour), n°560 | PAS EN PROD : « à poser » (écriture du n°560 dans la base du Wortlaut) |
| TABLEAU E7 | 13.11 | M4 → M1.a3-sql + A.mig | 14 migrations d'avant le train 1 à reprendre (432970 v2, 432980, 432990 v2…) | PAS EN PROD : 432970 sur m1/e7-qcm-1113 seulement ; 432980 et 432990 sur aucune branche lue sous ce numéro |
| TABLEAU E8 | 13.11 | M4 | 432540 ; torWache 432530 ; a2m 432800–432830 ; 432670 Tank | EN PROD : supabase/migrations/20261113432540_m2_verdienst_eigen_ohne_wirkung.sql ; …432530_… ; …432800…432830_a2m_* ; …432670_hotfix_tank_anfrage_korrektur.sql |
| TABLEAU E8 | 13.11 | M4 → M3.gf38 | 432620 / gf38 (profil Geschäftsführung, clé gf:profil_v2) | PAS EN PROD : 432620 et docs/schalter/gf-profil-v2.md dans le 39 seulement (« OUBLI du 38, entre au 39 ») |
| TABLEAU F L1 | 13.11 | M4 | allumer ma:plan_nur_echter_storno, komm:anfragen_nur_mit_recht, postfach:domaenen | EN PROD (code) : clés lues par src/legacy/App.jsx et src/lib (p. ex. smart.* App.jsx:226) ; l'état ALLUMÉ est en base, non lu (aucune lecture de la prod) |
| TABLEAU F L2–L5 | 13.11 | M4 → M1.allumage | allumer L2 (affichage), L3 (serveur), L4 (droits), L5 (paie) | PAS EN PROD : aucun allumage, tout est SUSPENDU par la HALTE ; le code des clés est présent, p. ex. kvs:dokumente src/components/MaDokument.jsx:38 |
| TABLEAU F HORS | 13.11 | propriétaire | planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen, smart.kein_modell, smart.auftragsbuch_server éteintes | EN PROD éteintes (code : src/data/repositories/planung.js:847 lit planung:arbzg_streng) ; laissées éteintes par décision du propriétaire |
| TABLEAU G | 13.11 | M4 → M2.a2-durch | smart-ki-36 (420800 → 432560) | PAS EN PROD : m2/a2-durch-ki-1113 @2cbfd289d0, dans le 39. Le fichier 432560 de la prod est un autre objet (…432560_pt409_konto_gedaechtnis.sql) |
| TABLEAU G | 13.11 | M4 → M2.s-noms37 | koepfe P2 + koepfe-direkt (réécrits sur 432400) | PAS EN PROD pour P2 : le fichier 432400 de la prod est …432400_m3_koepfe_p1_schluessel_lesen_v2.sql (P1) |
| TABLEAU G | 13.11 | M4 → M2.chef-serveur-2 / M3.css37b / M2.chef-37 | l-perf ; design-stamm5 ; wagon sans-npx @cbbd44f3b8 ; lot chunk-plan ; gf38 L6 | PAS EN PROD : au 39 (sans-npx @cbbd44f3b8 dans le 39) |
| TABLEAU G | 13.11 | M4 → M1.a3-sql + A.mig | zero-g38 PDF (429880), 431360, 20261108990000 | PAS EN PROD : « seulement si l'apport manque » ; preuve d'apport pas rendue |
| TABLEAU G | 11.11 | propriétaire | AD-4 prorata et lohn:urlaub_anteilig | REFUSÉ PROPRIÉTAIRE (AD-4) |
| TABLEAU G | 13.11 | propriétaire | la vidéo | REFUSÉ PROPRIÉTAIRE (vidéo) |
| TABLEAU G | — | propriétaire | R1 unterkunft, kvs:lohnsaetze, Q1/Q4 | REFUSÉ PROPRIÉTAIRE (R1 / kvs:lohnsaetze / Q1 / Q4) |
| TABLEAU G | — | propriétaire | 030100 | REFUSÉ PROPRIÉTAIRE (030100, hors prod par règle permanente) |
| **5. inbox/M5 : les ordres (1 à 48 sur 96)** | | | | |
| …94es | 13.11 20:31Z | propriétaire, relayé par M4 | Urlaub au prorata : « c'est à enlever » ; lohn:urlaub_anteilig et AD-4 ne montent nulle part ; contrôle de la prod et du 38, retrait s'il existe | REFUSÉ PROPRIÉTAIRE (AD-4). Contrôle : « urlaub_anteilig » est absent de src sur la prod. Reste en prod un AFFICHAGE de réduction : src/modules/lohn/abwesenheitHinweise.js:17 et src/modules/lohn/components/AbwesenheitHinweise.jsx:10 ; il est traité par B5 (section 3, PAS EN PROD) |
| …a7yb, …ejcu | 13.11 20:36Z, 22:43Z | M2.s-maplan37 | l-revue-b au 39 (26 commits, ~22 fichiers src/lib ; jeton src/lib) | PAS EN PROD : m2/l-revue-b-39-1113 @9a17bb3528, ni prod ni 39 (jeton accordé par M4 …ye0t, 25 fichiers) |
| …j93r | 13.11 20:49Z | M2.s-wagons37b | l-audit-mix au 39 (20 commits, 15 fichiers src/lib) | PAS EN PROD : m2/l-audit-mix-39-1113 @5a4ef097dc, ni prod ni 39 |
| …uiv2 | 13.11 20:52Z | M2.chef-serveur-2 | hotfix 2 du tutoriel à la demande (App.jsx l.611/616 en faul(…, {still:true})), bloqué par la borne de 140 fichiers | PAS EN PROD : src/legacy/App.jsx:611 reste un import direct de TutorialHost (forme (a) au 39, décision n°24) ; la borne 140 n'a pas été montée (lot chunk-plan, section 3 G) |
| …ib1d | 13.11 21:04Z | M4 | e42_40 ARMÉE en prod 21:01Z (c15) | PAS LUE : c'est un état de la base, aucune lecture de la prod (règle) ; armement rapporté par M4 seul |
| …m0do, …uu2m, …5k0u, …t4rn | 13.11 21:16Z–23:14Z | M2.s-droits37 | D3 v2 : porte e18_01, 432920 v2, 1 ligne de rechteKatalog.js | PAS EN PROD : voir D3 (section 3) ; m2/s-koord-d3-39-1113 (dernière tête citée @0eaad36a18) |
| …6mqq, …mi7s, …wjhy | 13.11 21:18Z–22:05Z | M3.rech | rech v5 : banc de rendu @3a77d3a84e ; défaut 390 corrigé @7027829e53 | EN PROD : 3a77d3a84e et 7027829e53 sont ancêtres de la prod ; dans le n°5 @2217856c8b (section 1) |
| …obye, …yt83, …dzpk | 13.11 21:35Z–22:50Z | M3.css37b | Planungsassistent hotfix 1 + 2 sur une tête, banc corrigé | EN PROD : fd0bbe73bb et 140c716938 sont ancêtres de la prod ; src/styles/refonte/dispo.js:331 |
| …7wx2 | 13.11 21:49Z | M1.a3-sql | E7 k3_meine_dokumente : écart confirmé (fichier et nom en Personalakte fermée), OUI/ABANDON + numéro | PAS EN PROD : 433050 absente de la prod et du 39 ; m1/e7-qcm-1113 @b6f33ab042 |
| …nsd7 | 13.11 22:01Z | M4 | n°34 : le 39 = a/train39b-1113, auteurs neutres ; aucun commit d'auteur « Claude » ne monte en prod | PAS EN PROD : c'est une règle de pose, pas de code ; le 39 n'est pas posé |
| …l51o | 13.11 22:07Z | propriétaire, relayé par M4 | B5 : le Lohnmanager décide par un écran (proposition, jamais de retrait sec) | PAS EN PROD : voir B5 (section 3) |
| …ur30 | 13.11 22:20Z | M4 | gs0-d2 voie A : acte de registre 298 → 300 dans le 38 | EN PROD : fait dans le 38 (regel m2/chef-serveur-2-regel38-1113 = tête du 38 @945914d17c), posé par le commit unique d1566eb86a |
| …ur30 | 13.11 22:20Z | M4 | rech : cartes sous AUS = NON maintenant, OUI au 39 ; L07 au 39 | PAS EN PROD : au 39 (L07 : section 3, D24) |
| …w9a1, …a9we, …cesv | 13.11 22:24Z–22:34Z | M4 | 432670 (tank) : garde fausse, puis migration posée 22:32Z, clé kraftstoff:anfrage_korrektur AUS | EN PROD : supabase/migrations/20261113432670_hotfix_tank_anfrage_korrektur.sql (section 1) |
| …c1x7, …7nvm (n°44) | 13.11 22:25Z–22:43Z | M4.r-paie-39 ; M4 | suite D14 sous piège : un Chromium sortait par un intermédiaire (93 tentatives refusées) ; exclure les bancs navigateur, y compris ceux lancés par un sous-processus | PAS EN PROD (outil du bus, pas de l'app) : le filtre qui suit les sous-processus est sur m2/filtre-nav-1112 @f020af9521, absent de coord/bus-1111 (travail/outils/filtre-transitif.mjs = 33 lignes) |
| …7nvm | 13.11 22:43Z | M4 | jeton a posteriori src/lib/backup.js l.279 → t03 v2 @71c384c88f | PAS EN PROD : voir D19 (section 3) |
| …0l7i | 13.11 22:54Z | M4 | D6 : écriture R7 par SQL refusée (règle du propriétaire), question posée ; étapes 1-2 sans écriture | PAS EN PROD : voir D6 (section 3) ; le propriétaire a tranché « par l'app » à 04:00Z |
| …z5yz, …ye0t, …v0yk | 13.11 23:13Z–23:28Z | M4 | n°4 = lohn-pause @c5f8472e85 + Planungsassistent @140c716938 | EN PROD (section 1) |
| …nncy | 13.11 23:41Z | M4 | lohn-pause KW47, voie (b) : corriger l'écran, puis marquer « P0 » et allumer | Écran EN PROD : 62ecc34f0e est ancêtre de la prod, src/legacy/App.jsx:10203. Marquage KW47 : PAS FAIT, il attend du propriétaire le compte qui signe (DECISIONS n°67) |
| …2tiw, …f3d9, …udr2 (1) | 13.11 23:43Z – 14.11 00:51Z | M3.css37b ; M4 | T31 au 39 : 5 lignes a11y de MaPlan.jsx, épingle maplan-e1 réécrite déclarée (voie A) | PAS EN PROD : m3/t31-39-1113 @1a31f73280, ni prod ni 39 |
| …k09d | 14.11 00:00Z | M3.rech | rech n°6 : cartes coupées à 390 (@045f25cc3c) | EN PROD : m3/rech-v5-n6-1113 @89205b1387 est ancêtre de la prod ; src/modules/ln/components/ErloesMehrfach.jsx:24 |
| …de46 | 14.11 00:10Z | M4 | n°5 = rech v5 (AUS) + Datencenter et lueur | EN PROD (section 1) |
| …1z7f, …fzur | 14.11 00:19Z–00:22Z | M2.chef-serveur-2 ; M4 | regel du 38 (rg-000 à rg-007, ancres T07, torWache) ; le 38 fusionne la prod 4220 avant la suite | EN PROD : contenu du 38, posé par d1566eb86a (section 1) |
| …c0t0 | 14.11 00:36Z | M4 | D8 étape 0 (lecture agrégée : prod zuweisungen = 0) | PAS EN PROD : lecture seule faite par M4, aucun code ; suite de D8 en section 3 |
| …udr2 (2) | 14.11 00:51Z | M4 | B5 : jeton src/lib/backup.js + acte de registre c-eventlog 101 → 102 | PAS EN PROD pour B5 (section 3). Le banc c-eventlog ⑤ ATTEND 102 déclencheurs (côté prod, selon le merge du 39 bfb0ff2e17). Rejoué seul sur bfb0ff2e17, il en COMPTE 103 : c'est un rouge du 39 (vu par le banc L-D7). Je ne l'ai pas rejoué sur la prod |
| **5. inbox/M5 : les ordres (49 à 96 sur 96)** | | | | |
| …qxmr | 14.11 01:04Z | M4 | n°6 = rech cartes 390 + lohn-pause écran (App.jsx l.10203 + l.10231) | EN PROD (section 1) |
| …e26y, …a4ao, …9txc (1) | 14.11 01:08Z–04:17Z | M3.gf38 ; M4 | T36 W3 (App.jsx du 39, rang 7) ; gf38 L1-L5 (profil Geschäftsführung, gf:profil_v2 AUS) = oubli du 38, au 39 | PAS EN PROD : m3/t36-w3-38-1113 @495ece9540, gf38 @dd8a57159c et @5839139f7c, tous dans le 39, aucun ancêtre de la prod |
| …9txc (2) | 14.11 04:17Z | M4 → M3.gf38 | gf38 L6 (menu, roles.js l.223, GfCockpit) | PAS EN PROD : jamais écrit (jeton App.jsx + roles.js donné pour plus tard ; HALTE) |
| …8pul, …prx0, …zkdb, …hyeq | 14.11 01:18Z–02:32Z | M4 ; M2.chef-serveur-2 | 38 : acte de registre c-eventlog 101 → 102 ; acte 558 → 562 (T07_ABZUG_28_11) ; nav du 38 répartie | EN PROD : contenu du 38, posé par d1566eb86a |
| …npuz, …wenc, …gx7u | 14.11 01:19Z–01:26Z | M2.a2-durch | A1 : plan, banc @5de75eb6a8, banc navigateur rouge | PAS EN PROD : voir A1 (section 2) |
| …k5dp, …9yjr, …07xw | 14.11 01:21Z–03:24Z | M2.s-droits37 ; M4 | 433070 (D8 étape 3 ①) : relecture OUI @df80cc1961, posée en base 03:23Z/03:24Z | PAS EN PROD dans le dépôt : fichier seulement sur a/d8-1114 (ÉCART, section 1) |
| …ipa0 | 14.11 01:34Z | M4 | ALLUMER lohn:ohne_pause_schicht (staging puis prod 01:33Z) | Code EN PROD : src/lib/ohnePauseSchicht.js:12. L'état « an » est en base, non lu ici |
| …o9mo, …qmv0 | 14.11 01:48Z–01:50Z | M4 | n°7 ausgabe-art ; ALLUMER material:ausgabe_ablage_foto | Code EN PROD : src/modules/material/ausgabeArt.js:15. L'état « an » est en base, non lu |
| …g02n | 14.11 02:05Z | M4 | n°8 rech Storno ; ALLUMER rechnung.register_v5 | Code EN PROD : src/legacy/App.jsx:17224. L'état « an » est en base, non lu |
| …88s8, …k47z | 14.11 02:07Z–02:25Z | M3.rech | onglet « 2025 » non lu : lot 39 (registerV5.js, App.jsx l.17228) | PAS EN PROD : m3/rech-2025-39-1114 ; sorti du 39 par ordre du propriétaire (revert ce9f37334d) |
| …wf6t, …5ouq, …mj8i | 14.11 02:49Z–03:06Z | M4 | pose du 38 (arrêtée sur écarts de sondes, puis faite 03:02Z–03:05Z) | EN PROD : d1566eb86a (section 1) |
| …62ci, …4yia | 14.11 03:10Z–03:26Z | M2.s-droits37 | D3 : fusionner la prod / le 39 dans la branche (@d1daac97e4) | PAS EN PROD : voir D3 (section 3) |
| …850l, …n3wm | 14.11 03:21Z, 04:39Z | M4 ; propriétaire | L2 (4 clés), puis « TOUT ALLUMER, seule condition le visuel CSS » | PAS FAIT : annulé par la HALTE de 04:47Z (…dwam) ; aucun allumage depuis |
| …klkn (1) | 14.11 03:33Z | M4 | t03 v2 (432590 + backup.js l.279) au 39 | PAS EN PROD : voir D19 (section 3) |
| …klkn (2), …hyl2, …6853 | 14.11 03:33Z–03:58Z | M4 ; M3.paiea39 | src/lib pur : lohn.js et lohnMineurs.js sans backendFlag (D1 lit ./schalterKarte.js ; exception déclarée pour l'arête dynamique) | PAS EN PROD : D1 m3/d1-lohn-mineurs-39-1113 @734d02c181 ; src/lib/schalterKarte.js absent de la prod (T40 m3/t40-e5-39-1113 @7600c78db4, ni prod ni 39) |
| …gr8a | 14.11 03:45Z | M4 | chunk-plan 39 : épingle r35 ① réécrite déclarée ; wagon 16 (R2 lnp3, banc AV-12 @3238ef5132) au 39 | PAS EN PROD : chunk-plan au 39 (section 3 G) ; wagon 16 = D16 (section 3) |
| …9h4b | 14.11 04:04Z | M4 (6 réponses du propriétaire) | D6 par l'app ; B5 aussi Geschäftsführung ; D8 colonne gemeldet_mitarbeiter_id ; ArbZG éteint ; « 2025 » laissé ; lot LOHN-EINSTELLUNGEN | PAS EN PROD pour D6, B5, D8 et LOHN-EINSTELLUNGEN (jamais écrits ou suspendus par la HALTE) ; « 2025 » retiré du 39 ; ArbZG éteint : planung:arbzg_streng lue par src/data/repositories/planung.js:847, état « aus » non lu ici |
| …qysq | 14.11 04:09Z | M3.paiea39 | B5 étape 2 : migration qui ajoute geschaeftsfuehrung au droit lohn.urlaubkuerzung_entscheiden (après 433060) | PAS EN PROD : jamais écrit (numéro neuf demandé ; 433060 ni en prod ni dans le 39) |
| …mioq, …8ikp (1) | 14.11 04:10Z–04:30Z | M3.t40e5 ; M4 | T40 e5 : fusion de la prod (8 conflits) ; jeton ohnePauseSchicht.js (import vers ./schalterKarte.js) | PAS EN PROD : m3/t40-e5-39-1113 @7600c78db4, ni prod ni 39 |
| …6f6c | 14.11 04:28Z | propriétaire, relayé par M4 | E1 à E4 | Voir E1–E4 (section 3) |
| …qvgv, …kybs | 14.11 04:29Z–04:44Z | M2.s-droits37 ; M4 | 433080 : relecture OUI, puis « POSÉE staging + prod 04:44Z, AUS » | PAS EN PROD dans le dépôt : 433080 absente de supabase/migrations de la prod et du 39, fichier seulement sur a/d8-1114 @0c43792ded. **ÉCART À SIGNALER**, comme 433070 : appliquée en base, absente de la branche de prod |
| …kybs (2) | 14.11 04:44Z | M4 | E1 v2 staging | PAS FAIT : non joué, écart à la sonde ① (un autre rôle a déjà ce réglage) ; voir E1 |
| …g5hw | 14.11 04:40Z | propriétaire, relayé par M4 | kvs:dokumente = OUI (« les documents se lisent par les tables ») → paquet 1 de L3 | Code EN PROD : src/components/MaDokument.jsx:38. Allumage PAS FAIT (HALTE). À ne pas confondre avec kvs:lohnsaetze (REFUSÉ PROPRIÉTAIRE) |
| …ln1a, …9vm2, …pqjk, …msgu | 14.11 04:42Z–04:51Z | M4 ; propriétaire | balai par le contenu (462 absentes) ; « tout doit retourner » ; audit axe 2 | PAS EN PROD : ce sont des ordres d'audit (lecture seule) ; leur résultat est dans TRI-OUBLIS et dans ce fichier |
| …1skd | 14.11 04:43Z | M4 | 11 absents du 38 → 39 avec porteurs (T28, T36 W1 Speicher, paie 3, R2 purge 432790, T03 v2, gf38, A2-plan-14, A2-plan-09 nuit, A2-droits mineures, A2-droits verlauf/austritt, gemeldet390, a2-durch-min3, ba-13-t06-37) | PAS EN PROD, chacun : T28 m3/t28-39-1114 @96ccacf84f ; a2-plan-14 @117606bb42 ; A2-plan-09 nuit @a51c55cd1f (m2/a2-plan-09-nacht-1113) ; A2-droits mineures @fca815c8fa ; verlauf/austritt @7c8cb15515 ; gemeldet390 @faf9dfb1ab ; R2 432790 et T03 v2 432590 : voir section 3 |
| …1skd (D6) | 14.11 04:43Z | M4 | D6 (a) la marque « zugeordnet » ne bat jamais une cellule qui a déjà un autre maId ; (b) 2 épingles IST_MAID_SHA256 réécrites déclarées | PAS EN PROD : jamais écrit (lot suspendu par la HALTE) |
| …vduf | 14.11 04:46Z | M3.paiea39 | B5 étape 2 : lecture Verwaltung, A (droit neuf) / B (copie dérivée) / C (rien) | PAS EN PROD : non tranché (DECISIONS n°71) |
| …dwam, …rb8n | 14.11 04:47Z–05:01Z | propriétaire, relayé par M4 | HALTE : aucun allumage, aucune pose, aucun gel, aucun lot neuf ; audit seul | En vigueur. Le code de la prod n'a pas bougé depuis : origin/coord/train-ecrans-5 = @86cba9abef au fetch de 05:17Z |
| **4. travail/M5/DECISIONS-POUR-M4.md (encore ouvertes)** | | | | |
| DECISIONS n°67 | 14.11 04:17Z | M4 → propriétaire | marquage « P0 » de la KW47 : compte qui signe | PAS FAIT : attend le propriétaire |
| DECISIONS n°68 | 14.11 04:36Z | M3.app37 → propriétaire | concept LOHN-EINSTELLUNGEN v2 : 5 points à trancher (FZ 125 ou 100, Stichtage en lecture, défauts contraires à la loi, Mindestlohn/Pfändung en alerte, Bundesland) | PAS EN PROD : jamais écrit (LE-1 suspendu par la HALTE) ; concept travail/M3.app37/lohn-einstellungen-konzept.md |
| DECISIONS n°69 | 14.11 04:31Z | M2.a2-droits | D6 : « la cellule gagne » + une question avant de coder l'écran | PAS EN PROD : tranché par M4 …1skd (a)/(b), code jamais écrit |
| DECISIONS n°70 | 14.11 04:35Z | M1.allumage | L2 : ordre de nav37b | PAS FAIT : annulé par la HALTE |
| DECISIONS n°71 | 14.11 04:59Z | M3.paiea39 | B5 étape 2, lecture Verwaltung (A/B/C) | PAS EN PROD : non tranché |

## Comptes
- Lus :
  - travail/M5 : DOSSIERS-POSE (104 lignes), ANCIENS-39 (14), TABLEAU-AUDIT (108), DECISIONS-POUR-M4 (53) ;
  - inbox/M5 : 96 ordres (DEMANDE 36, VERDICT 30, URGENT 6, JETON 2, BLOQUE 4, et les TOURS/INFO de M4).
- Les ordres de pure COORDINATION sont comptés, sans ligne : transfert et clones (…knqu, …j60a, …yfex), tour de 10 min (…d28o), demandes de passe navigateur ou de rendu (…fh6b, …8lps, …5k0u, …t4rn, …4yia, …prx0, …gx7u, …yt83, …dzpk), tours de M4 sans fonction neuve (…9nse, …3tju, …ib1d, …a9we, …cesv, …p04k, …z5yz, …v0yk, …1lm2, …de46, …fzur, …c0t0, …rb8n), jetons rendus (…e26y, …a4ao). Ils renvoient tous à une fonction déjà ligne ci-dessus.

## Constats pour M4 (à trancher, je ne touche à rien)
1. **433070 et 433080 sont appliquées en base, mais absentes du dépôt de prod.** M4 les dit posées en base (…07xw 03:24Z, …kybs 04:44Z). Pourtant aucun des deux fichiers n'est dans supabase/migrations de origin/coord/train-ecrans-5 @86cba9abef ni de a/train39b-1113 ; ils ne vivent que sur a/d8-1114 @0c43792ded. Une pose qui part de la prod ne les connaît pas.
2. **T28 a été déclaré « monté au 38 » mais il est ABSENT de la prod** : 21 lignes sur 67 seulement. M3 l'a vu aussi (…ypng).
3. **Le filtre des bancs navigateur qui suit les sous-processus n'est pas sur le bus vivant.** Il n'existe que sur m2/filtre-nav-1112 @f020af9521. C'est la cause d'au moins une sortie de Chromium (13.11, …c1x7).
4. **Plusieurs têtes citées « MONTÉ au 39 en un commit »** (D23, D25, T10, T01) **ne sont pas ancêtres du 39.** C'est normal pour un commit squash. La preuve doit alors se faire par le contenu au moment de la pose du 39.
