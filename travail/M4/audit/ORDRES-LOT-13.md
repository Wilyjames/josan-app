# ORDRES — LOT 13 (branches orphelines : rapports d'audit)

branches lues 14 / 14 ; lignes 331 ; EN PROD 276 ; PAS EN PROD 55 (une correction du 14.11, voir la note en fin de fichier)

PROD = origin/coord/train-ecrans-5 @ 86cba9abef. « mig. X » = fichier supabase/migrations/X présent dans la prod. « commit X ancêtre » = X figure dans l'histoire de la prod (git rev-list).

Limite de lecture : les 12 branches audit-* ont été lues en entier (rapports, volets, verdicts). Les branches bus et bus-1111 sont des boîtes aux lettres (environ 15 700 fichiers pour bus) : j'ai lu PROTOCOLE, etat, registre, PLAN-1111, AGENTS-1111, tous les sujets URGENT et les messages « DÉCISION / ORDRE du propriétaire ». Je n'ai pas lu chaque message un par un. La plupart des URGENT reprennent des constats déjà traités plus haut dans le tableau.

| source (branche:fichier:ligne) | date | qui | ce qui était demandé | EN PROD ou PAS EN PROD | preuve |
|---|---|---|---|---|---|
| audit-dokumente:AUDIT-dokumente.md:9 | 2026-11-07 | audit | D-4 : un profil bureau ne doit plus réécrire ni vider le fichier d'une pièce d'autrui (scan LN vérifié) | EN PROD | mig. 20261107115100_doku_d4_datei_fremd_unveraenderlich.sql |
| audit-dokumente:AUDIT-dokumente.md:10 | 2026-11-07 | audit | L-1 : le salarié ne doit plus accepter lui-même son LN ni l'écraser | EN PROD | mig. 20261107192500_ln_l1_ma_inhalt_garde.sql |
| audit-dokumente:AUDIT-dokumente.md:11 | 2026-11-07 | audit | L-2 : le salarié ne doit plus lire les messages LN, Klärung et réclamations des autres | EN PROD | mig. 20261107192600_ln_l2_ma_kanal_klaerung_anfragen_projektion.sql |
| audit-dokumente:AUDIT-dokumente.md:12 | 2026-11-07 | audit | L-3 : les cloches LN ne doivent plus rester « lues » ni survivre au retrait du LN | EN PROD | src/modules/ln/repository.js:350 (retrait de la cloche ln-eingereicht) |
| audit-dokumente:AUDIT-dokumente.md:13 | 2026-11-07 | audit | N-1 : le salarié ne doit plus modifier le malus de sa propre proposition | EN PROD | mig. 20261107132500_notation_ma_vorschlag_server_barem.sql |
| audit-dokumente:AUDIT-dokumente.md:14 | 2026-11-07 | audit | N-2 : le salarié ne doit plus déposer lui-même une proposition de points sans limite | EN PROD | mig. 20261107132500_notation_ma_vorschlag_server_barem.sql |
| audit-dokumente:AUDIT-dokumente.md:15 | 2026-11-07 | audit | Z-1 : un avis du tableau réservé à la Dispo ne doit plus partir chez les salariés | EN PROD | mig. 20261107132600_brett_ma_projektion_zielgruppe.sql |
| audit-dokumente:AUDIT-dokumente.md:16 | 2026-11-07 | audit | N-3 : le salarié ne doit plus voir ses points ni le barème | EN PROD | mig. 20261107132500_notation_ma_vorschlag_server_barem.sql |
| audit-dokumente:AUDIT-dokumente.md:17 | 2026-11-07 | audit | N-4 : la réponse à une prise de position doit sonner chez celui qui l'a demandée | EN PROD | src/modules/notation/repository.js:782 + mig. 20261107132500 (erstelltVon gardé) |
| audit-dokumente:AUDIT-dokumente.md:18 | 2026-11-07 | audit | B-1 : retirer les cloches d'un avis retiré, resserré ou signé | EN PROD | src/modules/anschlaege/hooks.js:62 (glockenZurueckziehen) |
| audit-dokumente:AUDIT-dokumente.md:19 | 2026-11-07 | audit | Z-2 : le salarié ne doit plus lire toutes les signatures des avis | EN PROD | mig. 20261107132600_brett_ma_projektion_zielgruppe.sql |
| audit-dokumente:AUDIT-dokumente.md:20 | 2026-11-07 | audit | D-2 : les PDF archivés avec montants de paie ne doivent être lus que par la paie | EN PROD | mig. 20261107115000_doku_d2_datei_urteil_betraege.sql |
| audit-dokumente:AUDIT-dokumente.md:21 | 2026-11-07 | audit | D-3 : la liste des archives ne doit plus montrer titre, nom et fichier des PDF à montants hors paie | EN PROD | mig. 20261107115200_doku_d3_archiv_ohne_betraege.sql |
| audit-dokumente:AUDIT-dokumente.md:22 | 2026-11-07 | audit | D-1 : « Speicher freigeben » ne doit plus détruire un fichier partagé avec le LN d'une autre semaine | EN PROD | src/legacy/App.jsx:14891 (lnFreigabeDateien) |
| audit-dokumente:AUDIT-dokumente.md:69 | 2026-11-07 | audit | Réserve D-1 : un fichier LN partagé avec une pièce non-LN ne doit pas être réutilisé (nurIn) | EN PROD | src/lib/files.js:31 (saveFile … nurIn) |
| audit-dokumente:AUDIT-dokumente.md:96 | 2026-11-07 | audit | Réserve L-2 : canal Sakra par identifiant seul, pas par nom (homonymes) | EN PROD | mig. 20261108209900_doku_l2_kanal_homonym.sql |
| audit-dokumente:AUDIT-dokumente.md:83 | 2026-11-07 | audit | Réserve t24r : remettre la borne NACH_STICHTAG_ENGER sur la règle (spec) et pas sur une note | PAS EN PROD | jamais écrit (src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js:167 juge toujours la note) |
| audit-dokumente:AUDIT-dokumente.md:102 | 2026-11-07 | audit | doku-mineurs : perf-0311 doit exiger nurIn pour réutiliser un fichier | EN PROD | src/lib/files.js:77 (clé de dépôt avec nurIn) |
| audit-droits:AUDIT-droits.md:11 | 2026-11-08 | audit | A1 : la GF ne doit plus changer le mot de passe, désactiver ou supprimer le compte Administrator | EN PROD | supabase/functions/admin-accounts/index.ts:466 (garde AUDIT-DROITS A1) |
| audit-droits:AUDIT-droits.md:12 | 2026-11-08 | audit | A5 : interdire un 2e compte sur la fiche d'un salarié qui a déjà son accès | EN PROD | mig. 20261107135000_a5_eigene_ids_belegte_akte.sql |
| audit-droits:AUDIT-droits.md:13 | 2026-11-08 | audit | A6 : la sortie d'une fiche ne doit désactiver que le compte salarié | EN PROD | mig. 20261107135100_a6_austritt_nur_mitarbeiter.sql |
| audit-droits:AUDIT-droits.md:14 | 2026-11-08 | audit | A3 : un compte supprimé ne doit plus garder ses droits par son jeton | EN PROD | mig. 20261107135200_a3_geloeschtes_konto_ohne_jwt_repli.sql |
| audit-droits:AUDIT-droits.md:15 | 2026-11-08 | audit | A10 : un profil sans droit ne doit plus réécrire le bilan Smart | EN PROD | mig. 20261108100200_kv_droits_schreibmatrix_a11.sql |
| audit-droits:AUDIT-droits.md:16 | 2026-11-08 | audit | A11 : fermer l'écriture large (seuils Doku, sentinelle) aux profils sans droit | EN PROD | mig. 20261108100200_kv_droits_schreibmatrix_a11.sql |
| audit-droits:AUDIT-droits.md:17 | 2026-11-08 | audit | m-1 : le salarié ne doit plus lire qui a lu quel avis | EN PROD | mig. 20261107132600_brett_ma_projektion_zielgruppe.sql |
| audit-droits:AUDIT-droits.md:18 | 2026-11-08 | audit | m-2 : la fonction notify ne doit plus laisser un profil sans droit retirer les cloches d'autrui | EN PROD | supabase/functions/notify/index.ts:349 (ohne_recht mesuré) |
| audit-droits:AUDIT-droits.md:19 | 2026-11-08 | audit | m-3 : fermer l'ajout libre au journal KV avant tout retour en mode dual | EN PROD | mig. 20261108100100_kv_droits_schreibregeln.sql |
| audit-droits:AUDIT-droits.md:44 | 2026-11-08 | coordinateur | Balayage KV : faire les projections décidées (unterkunft, lnanfragen) | EN PROD | mig. 20261108100000_kv_droits_projektionen.sql + 20261107192600 |
| audit-droits:BALAYAGE-REGLES-KV.md:26 | 2026-11-08 | audit | conf/conf2 : la clé « jour_nom » laisse deux homonymes partager la même entrée | PAS EN PROD | jamais écrit (aucune migration ne change la clé conf) |
| audit-droits:BALAYAGE-REGLES-KV.md:32 | 2026-11-08 | audit | chatindex / fileindex / material.audit : ajout sans auteur par le salarié | EN PROD | mig. 20261113432770_app_state_fileindex_dispo_eng.sql (fileindex) ; chatindex et material.audit non vus |
| audit-droits:AUDIT-droits.md:63 | 2026-11-08 | audit | Restent ouverts : homonymes NK (saisies au nom sans maId) ; state:dokumente et state:notifv2 derrière les portes du propriétaire | PAS EN PROD | jamais écrit |
| audit-droits:AUDIT-droits.md:53 | 2026-11-08 | audit | admin-a1 ACCEPTÉ | EN PROD | supabase/functions/admin-accounts/index.ts:466 |
| audit-droits:AUDIT-droits.md:54 | 2026-11-08 | coordinateur | admin-a5 À REPRENDRE : repartir du texte de droits-fuites | EN PROD | mig. 20261107135000 (reprise 73993b869) |
| audit-droits:AUDIT-droits.md:56 | 2026-11-08 | audit | kv-droits ACCEPTÉ ; consigne : poser 20261106140300 avec droits-fuites | EN PROD | mig. 20261108100000 + mig. 20261106140300_glocke_meldungen_zwei_masken.sql |
| audit-droits:AUDIT-droits.md:58 | 2026-11-08 | audit | ln-l123 ACCEPTÉ | EN PROD | mig. 20261107192500 / 192600 |
| audit-droits:AUDIT-droits.md:60 | 2026-11-08 | audit | hotfix-schicht mi-5 ACCEPTÉ (écran seul) | EN PROD | mig. 20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql (contenu de mi-5 repris, têtes mi5 non ancêtres) |
| audit-droits:AUDIT-droits.md:60 | 2026-11-08 | audit | Recaler les bancs d4 (7 migrations droits_fuites) et w4-reihenfolge (140300 après 120500) | EN PROD | src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js:33 |
| audit-droits:AUDIT-droits.md:62 | 2026-11-08 | audit | admin-a3 (A3 + m-2) ACCEPTÉ, à poser par A | EN PROD | mig. 20261107135200 ; notify/index.ts:349 |
| audit-droits:AUDIT-droits.md:63 | 2026-11-08 | audit | kv-droits-a10 ACCEPTÉ (A10/A11/m-3) | EN PROD | commit 08b9ed71f ancêtre ; mig. 20261108100200 |
| audit-droits:AUDIT-droits.md:64 | 2026-11-08 | audit | T2 droits À REPRENDRE : masquer « krank » aux profils sans droit santé | EN PROD | mig. 20261108202100_team_t2f_eingaenge.sql (reprise fe5638591 ancêtre) |
| audit-droits:AUDIT-droits.md:66 | 2026-11-08 | audit | T2 serveur : retirer les cloches par id exact, pas par préfixe | EN PROD | mig. 20261108203000_team_anforderungen.sql:557 |
| audit-droits:AUDIT-droits.md:68 | 2026-11-08 | audit | T2 droits MJ-D1 : une seule table de routage (EINREICHEN_ZIEL) | EN PROD | src/modules/chat/einreichen.js:34 |
| audit-droits:AUDIT-droits.md:71 | 2026-11-08 | audit | kv-droits-a10-t25 ACCEPTÉ | EN PROD | commit 656c46b32 ancêtre de la prod |
| audit-droits:AUDIT-droits.md:73 | 2026-11-08 | audit | team-alle-offen : nurLesen suit maAnsichtSchreibrecht(viewAs) | EN PROD | src/legacy/App.jsx:19573 |
| audit-droits:AUDIT-droits.md:75 | 2026-11-08 | audit | wache-sonden-t26 ACCEPTÉ | EN PROD | mig. 20261108209950_wache_sonden_lohndroits_angleichen.sql |
| audit-droits:AUDIT-droits.md:76 | 2026-11-08 | audit | ma-checkin (c) À REPRENDRE : prendre le début de la Schicht dans le plan | EN PROD | mig. 20261108208100_ma_checkin_status.sql (reprise ab7469d338 ancêtre) |
| audit-droits:AUDIT-droits.md:76 | 2026-11-08 | audit | ma-checkin (g) Nicht stören ACCEPTÉ | EN PROD | mig. 20261108208000_ma_nicht_stoeren.sql |
| audit-droits:AUDIT-droits.md:79 | 2026-11-08 | audit | team-reaktionen ACCEPTÉ | EN PROD | mig. 20261108203100_team_reaktionen.sql |
| audit-droits:AUDIT-droits.md:79 | 2026-11-08 | audit | Remarque : fil archivé et message retiré verrouillés seulement à l'écran | PAS EN PROD | jamais écrit |
| audit-droits:AUDIT-droits.md:81 | 2026-11-08 | audit | team-gruppen ACCEPTÉ | EN PROD | mig. 20261108203200_team_gruppen.sql |
| audit-droits:AUDIT-droits.md:82 | 2026-11-08 | audit | ma-chat-plus t-1 (statut) ACCEPTÉ | EN PROD | mig. 20261108220000_ma_chat_status.sql |
| audit-droits:AUDIT-droits.md:83 | 2026-11-08 | audit | ma-chat-plus t-2 + t-1b (sondages, 🤒 retiré) ACCEPTÉ | EN PROD | mig. 20261108220100 + 20261108220150_ma_chat_status_ohne_gesundheit.sql |
| audit-droits:AUDIT-droits.md:84 | 2026-11-08 | audit | ma-chat-plus t-3 vocaux ACCEPTÉ ; décider la durée de garde de la voix | EN PROD | mig. 20261108220200 + 20261108220400_ma_chat_sprache_ablauf.sql (90 jours) |
| audit-droits:AUDIT-droits.md:86 | 2026-11-08 | audit | MA tête 2 « Neu in Team » ACCEPTÉ | EN PROD | src/modules/ma-design/MaHeute.jsx:400 |
| audit-droits:AUDIT-droits.md:87 | 2026-11-08 | audit | Avis wache1 : donner une classe aux 8 tables team-chat | EN PROD | mig. 20261108221000_wache1_team_klassen.sql |
| audit-droits:AUDIT-droits.md:89 | 2026-11-08 | audit | Tausch an mich ACCEPTÉ (+ delta gb70) | EN PROD | mig. 20261108200000_ma_tausch_an_kollegen.sql:235 |
| audit-droits:AUDIT-droits.md:91 | 2026-11-08 | audit | sonder.aufgabe_geben ACCEPTÉ (+ delta nn0q) | EN PROD | mig. 20261108210000_sonder_aufgabe_geben.sql ; src/lib/roles.js:1754 |
| audit-droits:AUDIT-droits.md:92 | 2026-11-08 | audit | ma-chat-plus t-4 Termin ACCEPTÉ | EN PROD | mig. 20261108220300_ma_chat_termine.sql |
| audit-droits:AUDIT-droits.md:96 | 2026-11-08 | audit | viewAs MJ-V1/V2 (fuite prod) ACCEPTÉ, bon à poser | EN PROD | commit 589a4bc02b ancêtre ; src/modules/chat/components/ChatStatus.jsx:3 |
| audit-droits:AUDIT-droits.md:96 | 2026-11-08 | audit | MJ-V3 Termine sous viewAs | EN PROD | src/modules/chat/components/MaChatSchichten.jsx:397 |
| audit-droits:AUDIT-droits.md:97 | 2026-11-08 | audit | K4-PLUS : motif 23505 inexact, non traité | PAS EN PROD | jamais écrit |
| audit-droits:AUDIT-droits.md:99 | 2026-11-08 | audit | Team Dispo serveur k5 (240100–240300) ACCEPTÉ | EN PROD | mig. 20261108240100 / 240200 / 240300 |
| audit-droits:AUDIT-droits.md:100 | 2026-11-08 | audit | 240400 Umfragen/Termine ACCEPTÉ | EN PROD | mig. 20261108240400_team_dispo_umfragen_termine.sql |
| audit-droits:AUDIT-droits.md:101 | 2026-11-08 | audit | KOMM-2 Anforderungen ACCEPTÉ | EN PROD | commit 20e00d8d24 ancêtre ; src/modules/dispoteam/komm/KommTeam.jsx:54 |
| audit-droits:AUDIT-droits.md:104 | 2026-11-08 | audit | 240000 épingler ACCEPTÉ (banc « droit sans être membre » exigé puis livré) | EN PROD | mig. 20261108240000_team_dispo_anheften.sql |
| audit-droits:AUDIT-droits.md:105 | 2026-11-08 | audit | ma-gruppen-nachweis : droit client chat_gruppen = droit serveur | EN PROD | src/lib/roles.js:1556 |
| audit-droits:AUDIT-droits.md:107 | 2026-11-08 | audit | vocaux 90 jours (220400) ACCEPTÉ | EN PROD | mig. 20261108220400_ma_chat_sprache_ablauf.sql |
| audit-droits:AUDIT-droits.md:108 | 2026-11-08 | audit | 250300 forme des Termine ACCEPTÉ, à poser avec 240400 | EN PROD | mig. 20261108250300_ma_chat_termin_form.sql |
| audit-droits:AUDIT-droits.md:109 | 2026-11-08 | audit | 260100 rappel (AN-08) ACCEPTÉ | EN PROD | mig. 20261108260100_team_anforderung_typ_erinnerung.sql |
| audit-droits:AUDIT-droits.md:110 | 2026-11-08 | audit | 250100 réponse FG et 250200 Wächter ACCEPTÉ | EN PROD | mig. 20261108250100 / 20261108250200 |
| audit-droits:AUDIT-droits.md:111 | 2026-11-08 | audit | 250400 banc seul ACCEPTÉ | EN PROD | commit 8fec172b12 ancêtre de la prod |
| audit-droits:AUDIT-droits.md:112 | 2026-11-08 | audit | 240500/260200/260300 ACCEPTÉ | EN PROD | mig. 20261108240500 / 260200 / 260300 |
| audit-droits:AUDIT-droits.md:112 | 2026-11-08 | audit | FUITE : dispo_gruppe_lesen sert le texte d'un message retiré, à corriger à part | EN PROD | mig. 20261108260400_team_dispo_gruppe_lesen_zurueckgezogen.sql |
| audit-droits:AUDIT-droits.md:113 | 2026-11-08 | audit | delta unentziehbar (catalogue serveur + code) ACCEPTÉ | EN PROD | src/lib/rechte.js:39 (katalogZusammen) |
| audit-droits:AUDIT-droits.md:114 | 2026-11-08 | audit | Urlaub → Verwaltung ACCEPTÉ | EN PROD | commit 4bead8495b ancêtre de la prod |
| audit-droits:AUDIT-droits.md:117 | 2026-11-08 | audit | ma-design-b2 : aucune lecture de groupe sous viewAs, bouton Gelesen masqué | EN PROD | src/modules/maTeamB2/MaTeamUnterSchirm.jsx:157 |
| audit-droits:AUDIT-droits.md:120 | 2026-11-08 | audit | B1 M3 teamLeser ACCEPTÉ ; M4 quittance : cas exécuté exigé | EN PROD | src/modules/maTeamB1/chatsZeilen.js:64 ; src/modules/maTeamB1/__tests__/team-dispo-quittung-faellig.test.jsx:29 |
| audit-droits:AUDIT-droits.md:121 | 2026-11-08 | audit | URGENT faille state:antraege : 250600 (gestes en liste blanche) | EN PROD | mig. 20261108250600_ma_antraege_eigene_zeile_garde.sql |
| audit-droits:AUDIT-droits.md:123 | 2026-11-08 | audit | MJ-V4 ACCEPTÉ | EN PROD | commit 2d57b1fe15 ancêtre de la prod |
| audit-droits:AUDIT-droits.md:126 | 2026-11-08 | audit | kopfzeile-viewas : App.jsx:19795 doit passer nurLesen | EN PROD | src/legacy/App.jsx:19795 |
| audit-droits:AUDIT-droits.md:125 | 2026-11-08 | audit | KOMM-DESIGN-4 ACCEPTÉ | EN PROD | commit 29db38c7c0 ancêtre de la prod |
| audit-droits:AUDIT-droits.md:128 | 2026-11-08 | audit | B1-r4 MaKopfTor : fuite viewAs fermée | EN PROD | commit 3ddcad2198 ancêtre ; src/modules/ma-design/MaHeuteTor.jsx:19 |
| audit-droits:AUDIT-droits.md:129 | 2026-11-08 | audit | 250500 (CHECK) ACCEPTÉ | EN PROD | mig. 20261108250500_waechter_ks_beleg_mahnung.sql |
| audit-droits:AUDIT-droits.md:130 | 2026-11-08 | audit | team-dispo-server-k7 paquet 1 (260500/600/700) ACCEPTÉ | EN PROD | mig. 20261108260500 / 260600 / 260700 |
| audit-droits:AUDIT-droits.md:139 | 2026-11-08 | audit | paquet 2 + 260970 ACCEPTÉ (bancs g-liste-ma, f-table-grant exigés) | EN PROD | mig. 20261108260800 / 260900 / 260950 / 260960 / 260970 |
| audit-droits:AUDIT-droits.md:133 | 2026-11-08 | audit | KOMM-6 monde komm seulement en DEV | EN PROD | src/lib/demo/kommWelt.js:26 |
| audit-droits:AUDIT-droits.md:146 | 2026-11-08 | audit | KOMM : garde ProfilPanel + M-info-rpc (condition 861l) | EN PROD | commit b74046c7f4 ancêtre ; src/modules/dispoteam/komm/KommRubriken.jsx:230 |
| audit-droits:AUDIT-droits.md:137 | 2026-11-08 | audit | 250700 werkstattTermin ACCEPTÉ | EN PROD | mig. 20261108250700_kraftstoff_werkstatt_termin.sql |
| audit-droits:AUDIT-droits.md:138 | 2026-11-08 | audit | 250800 uk-bedarf ACCEPTÉ | EN PROD | mig. 20261108250800_waechter_uk_bedarf.sql |
| audit-droits:AUDIT-droits.md:143 | 2026-11-08 | audit | perf-b1-kosten 251000 ACCEPTÉ | EN PROD | mig. 20261108251000_perf_b1_eigen_viele_namensschluessel.sql |
| audit-droits:AUDIT-droits.md:147 | 2026-11-08 | audit | 250900 numéro KA ACCEPTÉ (bancs L-lesbar/L-aktiv exigés puis livrés) | EN PROD | mig. 20261108250900_kraftstoff_anfrage_nummer.sql |
| audit-droits:AUDIT-droits.md:144 | 2026-11-08 | audit | 260700 ✅ ACCEPTÉ | EN PROD | mig. 20261108260700_team_reaktion_alle.sql |
| audit-droits:AUDIT-droits.md:148 | 2026-11-08 | audit | KOMM tête 5 (réactions) ACCEPTÉ | EN PROD | src/modules/dispoteam/components/Moderne.jsx:51 |
| audit-droits:AUDIT-droits.md:154 | 2026-11-08 | audit | KOMM-10 : garde nurAnsicht sur les 3 écritures Umfrage | EN PROD | commit 0b1a9b660a ancêtre ; src/modules/dispoteam/komm/markiert.js:9 |
| audit-droits:AUDIT-droits.md:155 | 2026-11-08 | audit | komm-serveur-2 (270100–270400) ACCEPTÉ | EN PROD | mig. 20261108270100 / 270200 / 270300 / 270400 |
| audit-droits:AUDIT-droits.md:156 | 2026-11-08 | audit | ma-design-2 2b : pas de « Jetzt nachtragen » sous viewAs | EN PROD | commit 557db37105 ancêtre de la prod |
| audit-droits:AUDIT-droits.md:157 | 2026-11-08 | audit | b1-sous : Gruppe et Sakra ne lisent rien sous viewAs | EN PROD | src/modules/maTeamB2/MaTeamUnterSchirm.jsx:26 |
| audit-droits:AUDIT-droits.md:158 | 2026-11-08 | audit | E8 270500 ACCEPTÉ (n/m) | EN PROD | mig. 20261108270500_team_anforderung_bezug_quelle.sql |
| audit-droits:AUDIT-droits.md:162 | 2026-11-08 | audit | komm-serveur-2 270600 ACCEPTÉ | EN PROD | mig. 20261108270600_team_checkin_entscheiden_verrou.sql |
| audit-droits:AUDIT-droits.md:163 | 2026-11-08 | audit | komm-serveur-2 270700 ACCEPTÉ | EN PROD | mig. 20261108270700_team_postfach_aktionen_ma.sql |
| audit-droits:AUDIT-droits.md:168 | 2026-11-08 | audit | E8 270800 ACCEPTÉ | EN PROD | mig. 20261108270800_team_anforderung_stellen_quelle_nachricht.sql |
| audit-droits:AUDIT-droits.md:173 | 2026-11-08 | audit | KOMM UNIE (train) ACCEPTÉ | EN PROD | commit 5ae53de06c ancêtre de la prod |
| audit-droits:AUDIT-droits.md:174 | 2026-11-08 | audit | chat_gruppen = master, chefin, teamleiter, einsatzleiter | EN PROD | src/lib/roles.js:1556 |
| audit-droits:AUDIT-droits.md:174 | 2026-11-08 | audit | Rouge restant it.fails R3.3 lohnkosten_ablage sans écran lohn → à A | PAS EN PROD | jamais écrit |
| audit-droits:AUDIT-droits.md:175 | 2026-11-08 | audit | Profil c2 ACCEPTÉ | EN PROD | commit 3cfd52c873 ancêtre ; src/legacy/App.jsx:20045 |
| audit-droits:AUDIT-droits.md:176 | 2026-11-08 | audit | Profil c1 ACCEPTÉ ; bancs A-foto, A-komme, A-panne dus | PAS EN PROD | jamais écrit (aucun banc A-foto dans la prod) |
| audit-droits:AUDIT-droits.md:177 | 2026-11-08 | audit | B1-r8 ACCEPTÉ ; bancs « absent » dus | EN PROD | commit 1285809246 ancêtre de la prod |
| audit-droits:AUDIT-droits.md:179 | 2026-11-08 | audit | b390 URGENT : monde palette sans requête réseau (Tank, Profil) | EN PROD | src/data/repositories/planung.js:635 ; src/lib/eigene-unterweisungen.js:52 |
| audit-droits:AUDIT-droits.md:185 | 2026-11-08 | audit | Banc réseau palette de B à livrer | EN PROD | origin/coord/b-palette-reseau ancêtre de la prod |
| audit-einsatzsteuerung:AUDIT.md:10 | 2026-11-07 | audit | T1 : garde serveur des tâches (validation, statut, suppression) | PAS EN PROD | origin/coord/koord-garde-t1b (mig. 20261107135300 retirée au train 25, commit cbe1cb245d, jamais remise) |
| audit-einsatzsteuerung:AUDIT.md:52 | 2026-11-07 | audit | R1/R2 : un tiers ne doit pas annuler ni rouvrir la tâche d'autrui | PAS EN PROD | origin/coord/koord-garde-t1b |
| audit-einsatzsteuerung:AUDIT.md:60 | 2026-11-07 | audit | R3 : le porteur ne doit pas effacer une tâche donnée par un autre | PAS EN PROD | origin/coord/koord-garde-r3 (mig. 20261107135400 retirée au train 25, « part en train 26 ») |
| audit-einsatzsteuerung:AUDIT.md:72 | 2026-11-07 | audit | Mineur : un tiers modifie titre, échéance, description de la tâche d'autrui | PAS EN PROD | jamais écrit |
| audit-einsatzsteuerung:AUDIT.md:11 | 2026-11-07 | audit | V1 : la note dans la fonction doit peser dans la proposition | EN PROD | src/lib/assistent/assistCtx.js:114 ; src/lib/planungsAssistent.js:381 |
| audit-einsatzsteuerung:AUDIT.md:12 | 2026-11-07 | audit | V2 : l'explication doit lire la même proximité que le score | EN PROD | src/modules/einsatzsteuerung/logic.js:1502 |
| audit-fonctions:AUDIT-FONCTIONS-DISPARUES.md:33 | 2026-11-06 | propriétaire | Un seul bouton, au libellé exact « Wochenplan bestätigen » | EN PROD | src/modules/bestaetigung/wochenplanBestaetigen.js:2 ; src/modules/bestaetigung/hooks.js:110 |
| audit-fonctions:AUDIT-FONCTIONS-DISPARUES.md:34 | 2026-11-06 | propriétaire | Après un update, le bouton ne confirme que l'update, pas toute la semaine | EN PROD | src/modules/bestaetigung/wochenplanBestaetigen.js:15 |
| audit-fonctions:AUDIT-FONCTIONS-DISPARUES.md:35 | 2026-11-03 | propriétaire | On ne doit pas pouvoir confirmer un planning déjà passé | EN PROD | src/modules/einsatzsteuerung/planSenden.js:85 |
| audit-fonctions:AUDIT-FONCTIONS-DISPARUES.md:36 | 2026-11-06 | propriétaire | Le salarié ne voit sa Schicht qu'après « Plan senden », sans exception | EN PROD | src/modules/einsatzsteuerung/planSenden.js:86 |
| audit-fonctions:AUDIT-FONCTIONS-DISPARUES.md:37 | 2026-11-06 | propriétaire | Le Zwilling ne s'arrête que quand on le désactive | EN PROD | src/modules/einsatzsteuerung/zwillingBlase.js:2 |
| audit-fonctions:AUDIT-FONCTIONS-DISPARUES.md:56 | 2026-11-06 | propriétaire | Garder la vérification de l'Ist par la Dispo (pas d'auto-confirmation) | EN PROD | mig. 20261111420000_s_paie_01_ist_garde_nur_geaenderte_zellen.sql:90 |
| audit-fonctions:AUDIT-FONCTIONS-DISPARUES.md:57 | 2026-11-06 | propriétaire | Garder la reprise manuelle des suppressions interrompues | EN PROD | src/components/OfflineLeiste.jsx:248 |
| audit-gfcockpit:AUDIT.md:22 | 2026-11-07 | audit | GF-01 : le Cockpit doit compter les factures liées à la Schicht comme la Statistik | EN PROD | src/modules/koordination/components/GfCockpit.jsx:207 |
| audit-gfcockpit:AUDIT.md:23 | 2026-11-07 | audit | GF-02 : sans Lohn, Gewinn / Kosten / Marge disent « nicht gemessen » | EN PROD | src/modules/koordination/components/GfCockpit.jsx:309 |
| audit-gfcockpit:AUDIT.md:24 | 2026-11-07 | audit | GF-03 : la QM ne doit pas assigner une tâche à un autre service | EN PROD | GfCockpit.jsx:736 + mig. 20261108209800_gf03_koordination_zuweisen_qm.sql |
| audit-gfcockpit:AUDIT.md:25 | 2026-11-07 | audit | PJ-01 : séparer le droit « projet » et le droit « Nachtrag » (écran, code, serveur) | EN PROD | mig. 20261108209810_pj02_nachtraege_schreiben_nachtrag.sql |
| audit-gfcockpit:AUDIT.md:26 | 2026-11-07 | audit | PJ-02 : référence stable par personne, pas par rang de ligne | EN PROD | src/modules/projekte/logic.js:427 (einsatzRefStabil) |
| audit-gfcockpit:AUDIT.md:74 | 2026-11-07 | audit | Réserve PJ-02 : une ancienne référence par rang peut masquer le candidat de la personne qui occupe ce rang | PAS EN PROD | jamais écrit (logic.js:429 garde l'ancienne ref « af:<rang> ») |
| audit-gfcockpit:AUDIT.md:27 | 2026-11-07 | audit | GF-04 : heures et euros de la même année | EN PROD | src/modules/koordination/components/GfCockpit.jsx:214 |
| audit-gfcockpit:AUDIT.md:28 | 2026-11-07 | audit | PJ-03 : le bandeau Nachträge de la Statistik doit suivre la période choisie | PAS EN PROD | jamais écrit (src/modules/statistik/components/StatistikBereich.jsx:922 sans période) |
| audit-gfcockpit:AUDIT.md:29 | 2026-11-07 | audit | PJ-04 : la correction manuelle de l'Ist doit aussi changer les tableaux KW/Monat/Jahr | PAS EN PROD | jamais écrit |
| audit-gfcockpit:AUDIT.md:105 | 2026-11-07 | audit | Poser 209800 et 209810 (staging puis prod) | EN PROD | mig. 20261108209800 et 20261108209810 |
| audit-gfcockpit:AUDIT.md:114 | 2026-11-07 | audit | Avis t25b point 1 : le porteur est le triplet rôle / id / nom | EN PROD | mig. 20261108209800_gf03_koordination_zuweisen_qm.sql:79 |
| audit-gfcockpit:AUDIT.md:121 | 2026-11-07 | audit | Avis t25b point 2 : ne semer « nachtrag » que sur state:nachtraege | EN PROD | mig. 20261108209810_pj02_nachtraege_schreiben_nachtrag.sql:93 |
| audit-kosten:AUDIT-kosten.md:10 | 2026-11-07 | audit | K02 : un ticket déposé après « fehlendes Geld » ne doit pas doubler la dette | EN PROD | src/modules/kraftstoff/repository.js:743 (differenzGesperrt) |
| audit-kosten:AUDIT-kosten.md:11 | 2026-11-07 | audit | K03 / K03b : avance rendue (ou retour ouvert) puis ticket tardif : aucune dette | EN PROD | src/modules/kraftstoff/repository.js:743 |
| audit-kosten:AUDIT-kosten.md:12 | 2026-11-07 | audit | K04 : le document de rentabilité doit porter le même carburant que l'écran | EN PROD | src/modules/dokumentation/repository.js:796 |
| audit-kosten:AUDIT-kosten.md:13 | 2026-11-07 | audit | K10 / K10b : prévenir le salarié quand son séjour ou sa maison change | EN PROD | src/modules/unterkunft/repository.js:548 et :577 |
| audit-kosten:AUDIT-kosten.md:14 | 2026-11-07 | audit | K11 : ticket sur deux chantiers partagé à parts égales | EN PROD | src/modules/statistik/sammler.js:35 (groessteResteCt) |
| audit-kosten:AUDIT-kosten.md:15 | 2026-11-07 | audit | K12 : clé d'envoi sur la sortie de matériel (pas de double saisie) | EN PROD | src/modules/material/repository.js:917 |
| audit-kosten:AUDIT-kosten.md:16 | 2026-11-07 | audit | K14 : un salarié sorti perd aussi ses séjours futurs | EN PROD | src/modules/unterkunft/repository.js:854 |
| audit-kosten:AUDIT-kosten.md:17 | 2026-11-07 | audit | K17 : le crayon ne doit pas annuler un bail (motif et mois clos) | EN PROD | src/modules/unterkunft/repository.js:33 (vertragStornoFehler) |
| audit-kosten:AUDIT-kosten.md:18 | 2026-11-07 | audit | K18 : pas de réattribution de ticket dans un mois clos | EN PROD | src/modules/ln/managementRepository.js:1122 |
| audit-kosten:AUDIT-kosten.md:19 | 2026-11-07 | audit | F1-1 : pas d'assurance comptée deux fois | EN PROD | src/modules/fuhrpark/repository.js:755 |
| audit-kosten:AUDIT-kosten.md:20 | 2026-11-07 | audit | F1-2 : supprimer un véhicule archive la fiche et garde les coûts | EN PROD | src/modules/fuhrpark/repository.js:976 |
| audit-kosten:AUDIT-kosten.md:21 | 2026-11-07 | audit | F1-3 : garde de mois sur la suppression et la modification d'une police | EN PROD | src/modules/fuhrpark/repository.js:145 (monatsWache) |
| audit-kosten:AUDIT-kosten.md:22 | 2026-11-07 | audit | F1-4 : une panne garde la même catégorie par les deux chemins | EN PROD | src/modules/statistik/sammler.js:425 + src/modules/statistik/logic.js:1070 |
| audit-kosten:AUDIT-kosten.md:23 | 2026-11-07 | audit | F2-1 : un loyer payé sans contrat doit compter en Statistik | EN PROD | src/modules/statistik/sammler.js:506 |
| audit-kosten:AUDIT-kosten.md:24 | 2026-11-07 | audit | F2-2 : bail terminé = échéances suivantes plus dues | EN PROD | src/modules/unterkunft/repository.js:1480 (planAbgleichen) |
| audit-kosten:AUDIT-kosten.md:25 | 2026-11-07 | audit | F2-3 : le plan suit le nouveau loyer | EN PROD | src/modules/unterkunft/repository.js:1480 |
| audit-kosten:AUDIT-kosten.md:26 | 2026-11-07 | audit | F2-4 : correction de mois sans double loyer | EN PROD | src/modules/unterkunft/repository.js:1842 |
| audit-kosten:AUDIT-kosten.md:27 | 2026-11-07 | audit | K05 : figer le prix du matériel à la sortie | EN PROD | src/modules/material/repository.js:808 (preisEinfrieren) |
| audit-kosten:AUDIT-kosten.md:28 | 2026-11-07 | audit | K08 / K08b : la carte Finanzen doit compter le carburant payé, sans perdre la différence hors semaine | EN PROD | src/legacy/App.jsx:17014 ; src/modules/statistik/finanzenKraftstoff.js:22 |
| audit-kosten:AUDIT-kosten.md:29 | 2026-11-07 | audit | K07 : « ausgezahlt » doit compter l'argent parti | EN PROD | src/modules/unterkunft/tankgeld.js:696 |
| audit-kosten:AUDIT-kosten.md:30 | 2026-11-07 | audit | K09 : retirer la cloche « Lohnabzug prüfen » après la décision | EN PROD | src/modules/kraftstoff/repository.js:1962 |
| audit-kosten:AUDIT-kosten.md:31 | 2026-11-07 | audit | K13 : une panne estimée est marquée provisoire | EN PROD | src/modules/statistik/sammler.js:438 |
| audit-kosten:AUDIT-kosten.md:32 | 2026-11-07 | audit | K15 : le reset vide aussi verbrauch et nichtErhalten | EN PROD | src/modules/demo/global.js:754 |
| audit-kosten:AUDIT-kosten.md:33 | 2026-11-07 | audit | K16 : la cloche dit « prochaine avance carburant », pas « Lohn » | EN PROD | src/modules/kraftstoff/repository.js:2360 |
| audit-kosten:AUDIT-kosten.md:34 | 2026-11-07 | audit | K01 : le reset vide doppelVersuche et doppelFreigaben | EN PROD | src/modules/demo/global.js:839 |
| audit-kosten:AUDIT-kosten.md:117 | 2026-11-07 | audit | stat-kosten 40b00d81a ACCEPTÉ (à livrer avec fuhrpark-f1) | EN PROD | src/modules/statistik/logic.js:1070 (defizitPosten) |
| audit-kosten:AUDIT-kosten.md:120 | 2026-11-07 | audit | unterkunft-f2-t24r + banc des libellés ACCEPTÉS | EN PROD | src/modules/verlauf/aktionen.js:950 |
| audit-kosten:AUDIT-kosten.md:122 | 2026-11-07 | audit | Hotfix libellés Verlauf ACCEPTÉ, pose à décider par A | EN PROD | src/modules/verlauf/aktionen.js:306 |
| audit-lohn:AUDIT-lohn.md:8 | 2026-11-07 | audit | L-D8 : l'Einsatzleiter ne doit plus lire le Büro-Ausgleich par personne | EN PROD | mig. 20261107153000_lohndroits_d8_bueroabschluss_projektion.sql |
| audit-lohn:AUDIT-lohn.md:9 | 2026-11-07 | audit | L-D9 : PDF Chronik / Unternehmensbuch avec brut fermés hors paie | EN PROD | mig. 20261107153100_lohndroits_d9_datei_urteil_alte_form.sql |
| audit-lohn:AUDIT-lohn.md:10 | 2026-11-07 | audit | L-M10 : le Nachweis Büro imprime le congé Teilzeit aux heures du contrat | EN PROD | src/modules/lohn/components/NachweisTab.jsx:80 (stundenProTag) |
| audit-lohn:AUDIT-lohn.md:11 | 2026-11-07 | audit | L-M11 : un salarié sorti reste dans le Sammel-PDF | EN PROD | src/modules/lohn/monatsende.js:64 |
| audit-lohn:AUDIT-lohn.md:12 | 2026-11-07 | audit | L-M12 : la Statistik suit le décompte du Lohn-Manager | EN PROD | src/legacy/App.jsx:505 (useLohnPforte) |
| audit-lohn:AUDIT-lohn.md:14 | 2026-11-07 | audit | L-M13 / L-M14 / L-M15 : coût Büro en Statistik = paie Büro | EN PROD | src/modules/statistik/firmenkosten.js:83 |
| audit-lohn:AUDIT-lohn.md:17 | 2026-11-07 | audit | L-M16 : « AZK Ab » en euros après plafond au solde | EN PROD | src/modules/lohn/nachweis.js:671 |
| audit-lohn:AUDIT-lohn.md:19 | 2026-11-07 | audit | L-B4 : un changement de contrat ne rejoue plus le passé (contrat daté) | EN PROD | src/lib/vertrag.js:76 (vertragVerlauf) + mig. 20261107155000_lohn_buero_vertrag_verlauf_recht.sql |
| audit-lohn:AUDIT-lohn.md:20 | 2026-11-07 | audit | L-B5 : la retenue AZK d'un salarié sorti est versée | EN PROD | src/modules/lohn/azkAuszahlungMonat.js:95 |
| audit-lohn:AUDIT-lohn.md:21 | 2026-11-07 | audit | L-M9 : la nuit sous l'ancien contrat garde son Zuschlag | EN PROD | src/lib/vertrag.js:76 |
| audit-lohn:AUDIT-lohn.md:23 | 2026-11-07 | audit | L-m11 : Stundenzettel juste quand le taux change dans le mois | PAS EN PROD | origin/coord/lohn-ouverts |
| audit-lohn:AUDIT-lohn.md:25 | 2026-11-07 | audit | L-D1 : plus de brut par collègue dans state:monatsabschluss | EN PROD | mig. 20261107152500_lohndroits_d1_monatsabschluss_projektion.sql |
| audit-lohn:AUDIT-lohn.md:26 | 2026-11-07 | audit | L-D2 : monatsabschluesse.daten sans brut pour les profils sans paie | EN PROD | mig. 20261107152600_lohndroits_d2_monatsabschluesse_daten.sql |
| audit-lohn:AUDIT-lohn.md:27 | 2026-11-07 | audit | L-D3 : le salarié ne corrige plus son compte carburant | EN PROD | mig. 20261107152700_lohndroits_d3_kraftstoff_konto.sql |
| audit-lohn:AUDIT-lohn.md:28 | 2026-11-07 | audit | L-D4 / L-D5 : une avance accordée ne tombe plus sans le droit paie | EN PROD | mig. 20261107152800_lohndroits_d45_vorschuss_genehmigt.sql |
| audit-lohn:AUDIT-lohn.md:30 | 2026-11-07 | audit | L-D6 (+ L-D6-R) : pas de retenue carburant écrite ou effacée sur un mois clos | EN PROD | mig. 20261107152900_lohndroits_d6_lohnabzug_monat_sperre.sql |
| audit-lohn:AUDIT-lohn.md:146 | 2026-11-07 | audit | L-D7 : l'EL ne doit pas lire le brut gardé par la Freigabe (mig. 190100) | PAS EN PROD | origin/coord/lohn-ouverts (20261107190100 absente de la prod) |
| audit-lohn:AUDIT-lohn.md:33 | 2026-11-07 | audit | L-B1 : le Krank non payé n'entre plus dans l'AZK-Ist | EN PROD | src/modules/lohn/nachweis.js:440 |
| audit-lohn:AUDIT-lohn.md:34 | 2026-11-07 | audit | L-B2 : Wartezeit de 4 semaines pour le Krank Büro | EN PROD | src/modules/lohn/buero.js:1225 (bueroKrankInWartezeit) |
| audit-lohn:AUDIT-lohn.md:141 | 2026-11-07 | audit | Wartezeit EFZG aussi pour le Krank chantier | PAS EN PROD | origin/coord/lohn-ouverts (krankInWartezeit absent de src/lib/vertrag.js) |
| audit-lohn:AUDIT-lohn.md:35 | 2026-11-07 | audit | L-M1 : pas de férié Büro payé hors contrat | EN PROD | src/modules/lohn/buero.js:1214 |
| audit-lohn:AUDIT-lohn.md:36 | 2026-11-07 | audit | L-M2 : pas d'heures Büro proposées avant l'entrée | EN PROD | src/modules/lohn/buero.js:1214 |
| audit-lohn:AUDIT-lohn.md:37 | 2026-11-07 | audit | L-m1 : congés au prorata à l'entrée / sortie | PAS EN PROD | origin/coord/lohn-ouverts |
| audit-lohn:AUDIT-lohn.md:38 | 2026-11-07 | audit | L-m2 / L-m3 / L-m12 : Fixgehalt Büro suit la grille, l'Unbezahlt et la Wartezeit | PAS EN PROD | origin/coord/lohn-ouverts |
| audit-lohn:AUDIT-lohn.md:40 | 2026-11-07 | audit | L-M3 : une règle de Zuschlag sans colonne n'est plus perdue au Nachweis | EN PROD | src/modules/lohn/components/NachweisTab.jsx:432 (colonne sonst) |
| audit-lohn:AUDIT-lohn.md:41 | 2026-11-07 | audit | L-M4 : VMA par jour civil | EN PROD | src/modules/lohn/logic.js:295 |
| audit-lohn:AUDIT-lohn.md:138 | 2026-11-07 | propriétaire | ÜZ +25 % au-delà de 8 h gardée, comptée PAR JOUR civil (L-M5 / m6, Wortlaut n°560) | PAS EN PROD | origin/coord/lohn-ouverts (commit 184835a19 non ancêtre) |
| audit-lohn:AUDIT-lohn.md:45 | 2026-11-07 | audit | L-m5 : Schicht de 24 h signalée au Prüfassistent | EN PROD | src/modules/lohn/logic.js:191 |
| audit-lohn:AUDIT-lohn.md:48 | 2026-11-07 | audit | L-B3 : le fichier DATEV Lohn-Grundlage porte toutes les lignes du brut | EN PROD | src/legacy/App.jsx:532 (datevGrundlageCsv) |
| audit-lohn:AUDIT-lohn.md:49 | 2026-11-07 | audit | L-M7 : une Schicht non confirmée ne coûte rien en Statistik (aussi FinanzenView) | EN PROD | src/legacy/App.jsx:505 (useLohnPforte) |
| audit-lohn:AUDIT-lohn.md:50 | 2026-11-07 | audit | L-M8 : la Freigabe fige le montant ; un mois changé ne sort plus « freigegeben » | EN PROD | src/modules/lohn/logic.js:1314 (OhneFreigabe) |
| audit-lohn:AUDIT-lohn.md:51 | 2026-11-07 | audit | L-m7 : mindestAusGeld lit sd.mindestAusAb | EN PROD | src/modules/statistik/firmenkosten.js:72 |
| audit-lohn:AUDIT-lohn.md:145 | 2026-11-07 | propriétaire | Cloches de paie au profil Lohn + master seulement, plus chez la chefin (m8) | PAS EN PROD | origin/coord/lohn-ouverts (src/modules/lohn/buero.js:815 boucle encore sur dispo:chefin) |
| audit-lohn:AUDIT-lohn.md:100 | 2026-11-07 | audit | L-M17 : verser le solde AZK à la sortie | EN PROD | src/modules/lohn/azkAuszahlungMonat.js:119 (schlussMonat) |
| audit-lohn:AUDIT-lohn.md:147 | 2026-11-07 | audit | Réserve L-B4 : refaire vertragVerlauf des contrats changés avant le correctif (script à blanc) | PAS EN PROD | origin/coord/lohn-ouverts (vertragVerlaufNachtrag.js absent) |
| audit-lohn:AUDIT-lohn.md:150 | 2026-11-07 | coordinateur | Poser 155000, 152500..153100 avec le code | EN PROD | mig. 20261107155000 ; 20261107152500 à 153100 |
| audit-lohn:AUDIT-lohn.md:152 | 2026-11-07 | audit | Mineur : taux explicite par fonction sur le Stundenzettel | PAS EN PROD | jamais écrit |
| audit-lohn:AUDIT-lohn.md:153 | 2026-11-07 | audit | Mineur : bandeau « Lohn ≈ » et Statistik estiment l'ÜZ par Schicht | PAS EN PROD | jamais écrit |
| audit-lohn:AUDIT-lohn.md:154 | 2026-11-07 | audit | Mineur : plancher légal des congés Teilzeit | PAS EN PROD | jamais écrit |
| audit-lohn:AUDIT-lohn.md:155 | 2026-11-07 | audit | Mineur : BueroTab ne détaille pas les jours retirés du Fixgehalt | PAS EN PROD | jamais écrit |
| audit-lohn:AUDIT-lohn.md:156 | 2026-11-07 | audit | Mineur, à confirmer : un férié pendant un Unbezahlt est retiré du fixe | PAS EN PROD | origin/coord/lohn-ouverts |
| audit-lohn:volet-fix-chantier.md:48 | 2026-11-07 | audit | Incohérence n°64 / n°179 (Krank chantier « Vollzeit seulement ») à trancher par A | PAS EN PROD | jamais écrit |
| audit-notifications:AUDIT-notifications.md:12 | 2026-11-07 | audit | A1 : le salarié ne doit plus envoyer une cloche libre à un collègue | EN PROD | mig. 20261107170000_glocke_droits_ma_an_kollegen_sachverhalt.sql |
| audit-notifications:AUDIT-notifications.md:13 | 2026-11-07 | audit | A6 : retirer une cloche seulement chez soi ou ce qu'on a émis | EN PROD | mig. 20261107170100_glocke_droits_zurueckziehen_lesers_kopie.sql |
| audit-notifications:AUDIT-notifications.md:14 | 2026-11-07 | audit | A12 : la cloche groupée confirme toutes les Schichten | EN PROD | src/modules/einsatzsteuerung/planStille.js:64 |
| audit-notifications:AUDIT-notifications.md:15 | 2026-11-07 | audit | A3 : une cloche d'affectation perdue est dite à l'écran | EN PROD | src/modules/einsatzsteuerung/planSenden.js:473 |
| audit-notifications:AUDIT-notifications.md:16 | 2026-11-07 | audit | A2 : le service worker laisse passer ?frisch= | EN PROD | public/sw.js:397 |
| audit-notifications:AUDIT-notifications.md:17 | 2026-11-07 | audit | A5 : file de reprise pour les cloches | EN PROD | src/modules/notifications/repository.js:38 (warteschlange) |
| audit-notifications:AUDIT-notifications.md:18 | 2026-11-07 | audit | A4 : le clic sur un push ouvre l'avis visé | EN PROD | src/modules/notifications/components/NotificationBell.jsx:14 (tieflinkLesen) |
| audit-notifications:AUDIT-notifications.md:19 | 2026-11-07 | audit | A7 : une tâche réattribuée sonne chez le nouveau porteur | EN PROD | src/modules/koordination/repository.js:419 |
| audit-notifications:AUDIT-notifications.md:20 | 2026-11-07 | audit | A8 : rappels serveur sans navigateur ouvert | EN PROD | mig. 20261106120600_lauf4_bestaetigung_erinnerung.sql:56 + mig. 20261107180100_ps03_einsatzplanung_bestaetigung_erinnerung.sql |
| audit-notifications:AUDIT-notifications.md:21 | 2026-11-07 | audit | A9 : un échec n'arrête plus les destinataires suivants | EN PROD | le rapport lui-même : nachrichtenRepository.js:51-53 déjà en prod c97397817 |
| audit-notifications:AUDIT-notifications.md:22 | 2026-11-07 | audit | A10 : pas de push d'un avis déjà lu ; un retrait ferme la notification du téléphone | EN PROD | mig. 20261107120000_notif_gelesen_sonnt_nicht.sql ; src/modules/notifications/telefonAufraeumen.js:18 |
| audit-notifications:AUDIT-notifications.md:23 | 2026-11-07 | audit | A11 : le résumé ne se défait plus après 429/5xx | EN PROD | supabase/functions/push-dispatch/index.ts:330 |
| audit-notifications:AUDIT-notifications.md:136 | 2026-11-07 | audit | Réserve : un kritisch lu mais non accusé reste poussé | EN PROD | mig. 20261107120000_notif_gelesen_sonnt_nicht.sql |
| audit-notifications:AUDIT-notifications.md:156 | 2026-11-07 | audit | m-A5 / m-A3 : cloche retirée qui renaît ; toast sans ligne au Verlauf | EN PROD | src/modules/einsatzsteuerung/planSenden.js:458 |
| audit-notifications:AUDIT-notifications.md:167 | 2026-11-07 | audit | Condition de train : droits-fuites avec glocke-zwei-masken (140300) | EN PROD | mig. 20261106140300 + 20261106120500 |
| audit-notifications:AUDIT-notifications.md:236 | 2026-11-07 | audit | m-A10 : banc « bereit:false, liste vide → rien fermé » | EN PROD | src/modules/notifications/telefonAufraeumen.js:18 (verdict f78d31b00) |
| audit-notifications:AUDIT-notifications.md:237 | 2026-11-07 | audit | Point ⑨ : PushErreichbarkeit au train | EN PROD | src/modules/notifications/components/NotificationBell.jsx:15 |
| audit-notifications:AUDIT-notifications.md:254 | 2026-11-07 | audit | m-R1 : après 3 jours, « Letzte Erinnerung » d'emblée sans palier 1 | EN PROD | mig. 20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql l.330 et l.336 (CORRIGÉ le 14.11 — voir la note en fin de fichier) |
| audit-notifications:AUDIT-notifications.md:257 | 2026-11-07 | audit | Comptage prod avant d'allumer les rappels serveur | EN PROD | le rapport :324 (comptage fait : 1 cloche, condition remplie) |
| audit-notifications:AUDIT-notifications.md:261 | 2026-11-07 | audit | N1 : n'archiver que les Infos lues | EN PROD | src/modules/notifications/alter.js:73 |
| audit-notifications:AUDIT-notifications.md:267 | 2026-11-07 | audit | G1 : le clic d'une Zentrale comptée ouvre l'écran qui porte le compte | EN PROD | src/legacy/App.jsx:283 (zentraleZiel) |
| audit-notifications:AUDIT-notifications.md:273 | 2026-11-07 | audit | G2 : un groupe replié ne compte pas ce qu'il cache | EN PROD | src/legacy/App.jsx:5296 (gruppeSichtbareAnsichten) |
| audit-notifications:AUDIT-notifications.md:276 | 2026-11-07 | audit | G3 : une ligne nachricht ne remplit plus deux pastilles | EN PROD | src/modules/mitteilungen/components/MitteilungenZentrale.jsx:189 |
| audit-notifications:AUDIT-notifications.md:279 | 2026-11-07 | audit | G4 : la pastille d'un Bereich ouvre l'onglet qui porte le compte | PAS EN PROD | jamais écrit (src/modules/gemeinsam/ModulBereiche.jsx:13 ersterReiterIn) |
| audit-notifications:AUDIT-notifications.md:286 | 2026-11-07 | audit | S1 : l'assistant respecte la planification silencieuse | EN PROD | src/lib/assistent/planTuer.js:42 |
| audit-notifications:AUDIT-notifications.md:291 | 2026-11-07 | audit | S2 : la réponse d'un relais va au demandeur | EN PROD | src/lib/assistent/staffelstab.js:174 (antwortAn) |
| audit-notifications:AUDIT-notifications.md:295 | 2026-11-07 | audit | S3 : pas de cloche adressée à un nom | EN PROD | src/lib/assistent/auftragLauf.js:57 |
| audit-notifications:AUDIT-notifications.md:299 | 2026-11-07 | audit | S4 : « Aus Schicht entfernt » seulement à qui avait confirmé, avec id | EN PROD | src/lib/assistent/planZurueck.js:54 |
| audit-notifications:AUDIT-notifications.md:361 | 2026-11-07 | audit | S4 : ajouter au banc un cas sur la ligne 1 | PAS EN PROD | jamais écrit (src/__tests__/notif-audit2/s4-repli-wochenstatus.test.js:31 ligne 0 seule) |
| audit-notifications:AUDIT-notifications.md:302 | 2026-11-07 | audit | S5 : deux veilles ne se confondent plus ; plus de promesse « meldet » | EN PROD | src/lib/assistent/veille.js:124 ; src/lib/assistent/auftragKatalog.js:116 |
| audit-notifications:AUDIT-notifications.md:306 | 2026-11-07 | audit | S6 : le mémo d'envoi n'avale plus une replanification | EN PROD | src/modules/notifications/repository.js:2270 ; src/__tests__/notif-audit2/s6-gesendet-memo-nach-rueckzug.test.js:1 |
| audit-notifications:AUDIT-notifications.md:309 | 2026-11-07 | audit | S7 : la question de disponibilité a un but au clic (retrait non fait, décision écrite) | EN PROD | src/lib/assistent/faktenraum.js:613 |
| audit-notifications:AUDIT-notifications.md:336 | 2026-11-07 | audit | Hygiène state:msgs : brancher msgsErneuern dans App.jsx | EN PROD | src/legacy/App.jsx:73 (import msgsErneuern.js) |
| audit-notifications:AUDIT-notifications.md:345 | 2026-11-07 | audit | Poser 120000, 120100, 120200 ensemble, dans l'ordre | EN PROD | mig. 20261107120000 / 120100 / 120200 |
| audit-notifications:AUDIT-notifications.md:350 | 2026-11-07 | audit | m-S3a : banc du titre tiré du betreff | PAS EN PROD | jamais écrit |
| audit-notifications:AUDIT-notifications.md:351 | 2026-11-07 | audit | m-S3b : refuser un rappel quand le nom désigne deux personnes | PAS EN PROD | jamais écrit (src/lib/assistent/auftragLauf.js sans garde d'homonyme) |
| audit-plan-schicht:AUDIT-plan-schicht.md:20 | 2026-11-07 | audit | PS-01 : le salarié ne doit plus confirmer une Schicht passée en forgeant date et heure | EN PROD | mig. 20261107180000_ps01_conf2_inhalt_richter.sql |
| audit-plan-schicht:AUDIT-plan-schicht.md:111 | 2026-11-07 | audit | Réserve PS-01 : antidatage encore possible jusqu'à 24 h | PAS EN PROD | jamais écrit |
| audit-plan-schicht:AUDIT-plan-schicht.md:21 | 2026-11-07 | audit | PS-02 : un refus puis une modification redemande la confirmation | EN PROD | src/modules/bestaetigung/repository.js:149 (snap et v aussi au refus) |
| audit-plan-schicht:AUDIT-plan-schicht.md:114 | 2026-11-07 | audit | Réserve PS-02 : un refus ancien, sans snap, reste bloqué | PAS EN PROD | jamais écrit |
| audit-plan-schicht:AUDIT-plan-schicht.md:22 | 2026-11-07 | audit | PS-03 : rappel automatique à l'Einsatzplanung quand un salarié n'a pas confirmé | EN PROD | mig. 20261107180100_ps03_einsatzplanung_bestaetigung_erinnerung.sql |
| audit-plan-schicht:AUDIT-plan-schicht.md:23 | 2026-11-07 | audit | PS-04 : réindexer gedeckt.schluessel à l'effacement de rangée | EN PROD | src/lib/schichtSpeicher.js:132 |
| audit-plan-schicht:AUDIT-plan-schicht.md:24 | 2026-11-07 | audit | PS-05 : le rapprochement d'absence ne touche pas un mois clos | EN PROD | src/modules/bestaetigung/absenz.js:19 |
| audit-plan-schicht:AUDIT-plan-schicht.md:25 | 2026-11-07 | audit | PS-06 : effacer une rangée déplace aussi Ist, présence et PSA | EN PROD | src/lib/zeileEinsatzNachziehen.js:47 + mig. 20261107137500 / 137600 |
| audit-plan-schicht:AUDIT-plan-schicht.md:115 | 2026-11-07 | audit | Réserve PS-06 m1 : le « déplacement pur » de la garde Ist doit être lié au plan | EN PROD | mig. 20261107137600_r1_ist_garde_v3_gleiche_person.sql (v3 « plan écrit d'abord ») |
| audit-plan-schicht:AUDIT-plan-schicht.md:73 | 2026-11-07 | audit | MaPlan filtre les Schichten par nom et non par maId | PAS EN PROD | jamais écrit |
| audit-plan-schicht:AUDIT-plan-schicht.md:74 | 2026-11-07 | audit | planSenden : l'écriture de state:wa n'est pas attendue (refus silencieux) | PAS EN PROD | jamais écrit (src/modules/einsatzsteuerung/planSenden.js:441) |
| audit-plan-schicht:AUDIT-plan-schicht.md:75 | 2026-11-07 | audit | Garde « mois clos » côté client ouverte quand la lecture échoue | EN PROD | src/modules/durchfuehrung/repository.js:168 (H3, illisible = clos) |
| audit-plan-schicht:AUDIT-plan-schicht.md:81 | 2026-11-07 | audit | « veraltet » daté au jour du Kasten : sur-envoi aux collègues | EN PROD | src/modules/einsatzsteuerung/planSenden.js:159 (juge par personne, hotfix 07.11) |
| audit-plan-schicht:AUDIT-plan-schicht.md:136 | 2026-11-07 | audit | Hotfix « Plan senden » ACCEPTÉ, corriger 2 erreurs ESLint avant la pose | EN PROD | mig. 20261107138000_hotfix_plansenden_kopie_richter.sql |
| audit-plan-schicht:AUDIT-plan-schicht.md:136 | 2026-11-07 | audit | m2 : l'index 17 montre les entrées des collègues | PAS EN PROD | jamais écrit |
| audit-plan-schicht:AUDIT-plan-schicht.md:141 | 2026-11-07 | audit | PLAN-MINEURS ACCEPTÉ | EN PROD | mig. 20261107138100_plan_mineurs_projektion_kopie.sql / 138200 |
| audit-plan-schicht:AUDIT-plan-schicht.md:141 | 2026-11-07 | audit | Bancs manquants M-c (hatKopieInWoche) et M-e (jour passé, homme retiré) | PAS EN PROD | jamais écrit |
| audit-remontee:REMONTEE.md:40 | 2026-11-07 | audit | R1 : « Zeile löschen » réindexe aussi state:ist (paie) | EN PROD | src/lib/zeileEinsatzNachziehen.js:47 + mig. 20261107137500_r1_ist_garde_reine_verschiebung.sql |
| audit-remontee:REMONTEE.md:41 | 2026-11-07 | audit | R5 : « Kasten duplizieren » au milieu réindexe state:ist | EN PROD | src/legacy/App.jsx (duplikatGespeichert) + mig. 20261107137600 |
| audit-remontee:REMONTEE.md:42 | 2026-11-07 | audit | R6 : un pointage Ist se fusionne entier hors ligne (atome) | EN PROD | src/lib/storage.js:2237 (zeitAtom) |
| audit-remontee:REMONTEE.md:43 | 2026-11-07 | audit | R2 : la Statistik prend le décompte du Lohn-Manager et « nur bestätigt » (3 lecteurs) | EN PROD | src/legacy/App.jsx:17014 ; src/modules/dokumentation/repository.js (lohnQuellenLesen) |
| audit-remontee:REMONTEE.md:44 | 2026-11-07 | audit | R3 : l'estimation carburant ne se tait que dans les mois du réel | EN PROD | src/modules/statistik/finanzenKraftstoff.js:27 (echteKraftstoffMonate) |
| audit-remontee:REMONTEE.md:45 | 2026-11-07 | audit | R4 : une semaine en double dans plan:index ne double plus la paie | EN PROD | src/lib/ladeplan.js:33 |
| audit-remontee:REMONTEE.md:64 | 2026-11-07 | audit | R3 bis : dans le mois du ticket, l'estimation des autres conducteurs est retirée (règle à confirmer) | PAS EN PROD | jamais écrit |
| audit-remontee:REMONTEE.md:150 | 2026-11-07 | audit | Pas de rejeu réseau de la renumérotation (détection seulement par R1-02) | PAS EN PROD | jamais écrit |
| audit-remontee:REMONTEE.md:155 | 2026-11-07 | audit | R5-15 : le Lohn-Manager revoit les pointages de la semaine dupliquée d'octobre | PAS EN PROD | jamais écrit (aucune trace de revue) |
| audit-statistik:AUDIT-statistik.md:11 | 2026-11-07 | audit | ST-01 : ticket multi-chantier partagé entre les chantiers | EN PROD | src/modules/statistik/sammler.js:35 |
| audit-statistik:AUDIT-statistik.md:12 | 2026-11-07 | audit | ST-02 : clé « nach Umsatz » sans part négative | EN PROD | src/modules/statistik/logic.js:1184 |
| audit-statistik:AUDIT-statistik.md:13 | 2026-11-07 | audit | ST-03 : coût mensuel avec période : Σ mois = année | EN PROD | src/modules/statistik/logic.js:882 |
| audit-statistik:AUDIT-statistik.md:14 | 2026-11-07 | audit | ST-04 : « nach Umsatz » avec période garde la clé choisie | EN PROD | src/modules/statistik/logic.js:1183 |
| audit-statistik:AUDIT-statistik.md:15 | 2026-11-07 | audit | ST-05 : Fixgehalt Büro compté depuis l'entrée, pas la dernière modification | EN PROD | src/modules/statistik/firmenkosten.js:105 |
| audit-statistik:AUDIT-statistik.md:107 | 2026-11-07 | audit | Réserve ST-05 : le fixe compté depuis l'entrée surestime les mois payés à l'heure (contrat non daté) | PAS EN PROD | jamais écrit |
| audit-statistik:AUDIT-statistik.md:16 | 2026-11-07 | audit | ST-06 : taux €/jour « einmalig » : Σ mois = année | EN PROD | src/modules/statistik/logic.js:900 |
| audit-statistik:AUDIT-statistik.md:17 | 2026-11-07 | audit | ST-07 : un avoir baisse la créance ouverte et le facturé | EN PROD | src/lib/geld.js:124 |
| audit-statistik:AUDIT-statistik.md:116 | 2026-11-07 | audit | Réserve ST-07 : facture payée + avoir : « eingegangen » > « fakturiert » | PAS EN PROD | jamais écrit |
| audit-statistik:AUDIT-statistik.md:118 | 2026-11-07 | audit | stat-kosten 40b00d81a (vt10f + vt2609) VALIDÉ | EN PROD | src/modules/statistik/logic.js:1070 |
| audit-statistik:AUDIT-statistik.md:132 | 2026-11-07 | audit | Mineur « Kosten je Mitarbeiterstunde » : heures retenues par la paie, pas du plan | PAS EN PROD | origin/coord/stat-mineurs (src/modules/statistik/wirtschaft.js:1477 lit encore e.net du plan) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:11 | 2026-11-07 | audit | ZF-06 : effacer une rangée ou dupliquer un Kasten ne fait plus glisser l'Ist | EN PROD | mig. 20261107137500 + 20261107137600 ; src/lib/zeileEinsatzNachziehen.js:47 |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:180 | 2026-11-07 | audit | ZF-06-g : la garde ne doit pas poser la Prüfung d'un autre sur une case | EN PROD | mig. 20261107137600_r1_ist_garde_v3_gleiche_person.sql |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:197 | 2026-11-07 | audit | Risques résiduels ZF-06 : case sans ligne miroir, plan non écrit en 10 s | PAS EN PROD | jamais écrit |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:12 | 2026-11-07 | audit | ZF-01 : un Ist après minuit garde son jour vécu (Zuschläge) | EN PROD | src/lib/lohn.js:696 (istTagVersatz) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:151 | 2026-11-07 | audit | ZF-01-r : Ist sans recouvrement après minuit reste au jour du plan | PAS EN PROD | jamais écrit (accepté en l'état) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:13 | 2026-11-07 | audit | ZF-02 : l'Ist hors ligne du salarié est garé, pas jeté | EN PROD | src/lib/storage.js:3050 (h2Positionell) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:14 | 2026-11-07 | audit | ZF-03 : un Ist corrigé après décompte est signalé et sonne au Lohn | EN PROD | src/modules/zeitbefund/abrechnung.js:569 (vorschlagGeaendert) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:15 | 2026-11-07 | audit | ZF-04 : l'Ist saisi par le Sakra est « offen » et compté à la clôture | EN PROD | src/modules/zeitbefund/abrechnung.js:393 ; src/modules/lohn/components/LohnBereich.jsx:134 |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:16 | 2026-11-07 | audit | ZF-05 : un Krank saisi au bureau sonne chez l'Einsatzleitung | EN PROD | src/modules/abwesenheit/wirkung.js:133 (krankGeplantWirkung) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:17 | 2026-11-07 | audit | ZF-m1 : le garde « un jour une fois » compare la personne correctement | EN PROD | src/modules/abwesenheit/logic.js:675 (namensSchluessel) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:18 | 2026-11-07 | audit | ZF-m2 : un Krank un samedi ou dimanche planifié est payé | PAS EN PROD | origin/coord/zf-mineurs (src/modules/lohn/nachweis.js saute encore samedi et dimanche) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:19 | 2026-11-07 | audit | ZF-m3 : la pause réelle se saisit dans la Zeiterfassung | EN PROD | src/modules/zeitbefund/components/Zeiterfassung.jsx:372 |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:20 | 2026-11-07 | audit | ZF-m4 : retirer l'écriture directe du salarié sur ist_zeiten | PAS EN PROD | origin/coord/zf-mineurs (mig. 20261107157500 absente de la prod) |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:279 | 2026-11-07 | audit | Reste : ist_zeiten_leitung écrit aussi en direct | PAS EN PROD | jamais écrit |
| audit-zeiterfassung:AUDIT-zeiterfassung.md:21 | 2026-11-07 | audit | ZF-m5 : la reprise d'un Krank prévient l'Einsatzleitung | PAS EN PROD | origin/coord/zf-mineurs |
| bus:PROTOCOLE.md:133 | 2026-11-06 | propriétaire | Invariants : App.jsx 22520 lignes, roles.js 1901, styles.js 21440 | EN PROD | src/legacy/App.jsx:22520 (dernière ligne) ; src/lib/roles.js:1901 ; src/styles.js:21440 |
| bus:registre/jetons.md:35 | 2026-11-06 | coordinateur | Arbitrage L-M5 : garder l'ÜZ 25 % au-delà de 8 h, payée le mois même | EN PROD | src/lib/lohn.js:1003 (lnZuschlagVersionen) ; src/lib/lohn.js:156 |
| bus:registre/jetons.md:68 | 2026-11-07 | propriétaire | Droit serveur sonder.aufgabe_geben (décision 8ost-2) | EN PROD | mig. 20261108210000_sonder_aufgabe_geben.sql |
| bus:registre/jetons.md:81 | 2026-11-07 | coordinateur | La maquette v22 l'emporte sur la mise en page du 03.11 pour le Plan | EN PROD | commit 1f32b8dd49 (Plan v22) ancêtre de la prod |
| bus:registre/jetons.md:85 | 2026-11-07 | coordinateur | Tausch an mich : 8e type, le collègue accepte, la Disposition valide | EN PROD | mig. 20261108200000_ma_tausch_an_kollegen.sql |
| bus:registre/jetons.md:135 | 2026-11-08 | propriétaire | Migration 270900 (jour de Berlin) : staging d'abord, prod sur ordre | EN PROD | mig. 20261108270900_w532_uk_berlin_tag_ohne_timestamp_date.sql |
| bus:etat/B.md:4 | 2026-11-10 | propriétaire | Choix en attente pour l'appel entre profils (tel:, audio, audio + vidéo) | PAS EN PROD | jamais écrit (choix non rendu) |
| bus:inbox/B/20261109T105514Z-A-B-o72v.md:15 | 2026-11-09 | propriétaire | Gespräch / Sonstiges → Verwaltung + GF + EL ; Krank → Verwaltung + Lohn ; menu et routage identiques | EN PROD | src/modules/chat/einreichenZiel.js:33 |
| bus:inbox/A/20261108T033852Z-B-A-a6nv.md:15 | 2026-11-08 | propriétaire | Ist nachtragen : aucune auto-validation, la saisie du MA reste à vérifier | EN PROD | mig. 20261111420000_s_paie_01_ist_garde_nur_geaenderte_zellen.sql:90 |
| bus:inbox/A/20261108T033852Z-B-A-a6nv.md:18 | 2026-11-08 | propriétaire | 1re étape « Gesendet » ; « Abgelehnt » affiché comme étape de refus | EN PROD | src/modules/chat/gesendetAnsicht.js:48 et :50 |
| bus:inbox/A/20261108T033852Z-B-A-a6nv.md:31 | 2026-11-08 | propriétaire | CHECK waechter_uhr uebernommen = '{}' (relances Tank) | EN PROD | mig. 20261108250200_waechter_uhr_nichts_uebernommen.sql |
| bus:inbox/A/20261108T033852Z-B-A-a6nv.md:33 | 2026-11-08 | propriétaire | FG : réponse du MA (table ma_fg_antwort) ; AN-08 type « erinnerung » | EN PROD | mig. 20261108250100_ma_fg_antwort.sql ; 20261108260100 |
| bus:inbox/A/20261108T033852Z-B-A-a6nv.md:46 | 2026-11-08 | propriétaire | Groupe Unterweisung : le MA lit et confirme ; cloche « Unterweisung bestätigt » côté serveur | EN PROD | mig. 20261108260300_team_gruppe_unterweisung_glocke.sql |
| bus:inbox/A/20261108T024259Z-B-A-kaxq.md:33 | 2026-11-08 | propriétaire | D5 B : c'est la Verwaltung qui décide de l'Urlaub | EN PROD | src/modules/chat/einreichenZiel.js:20 (urlaub → verwaltung) |
| bus:inbox/A/20261108T024259Z-B-A-kaxq.md:40 | 2026-11-08 | propriétaire | D11 c : la Disposition voit le statut et le « Nicht stören » du MA | EN PROD | mig. 20261108260960_dispo_status_lesen.sql |
| bus:inbox/A/20261108T024259Z-B-A-kaxq.md:41 | 2026-11-08 | propriétaire | D11 d : épingler et marquer Dringend dans les fils des MA | EN PROD | mig. 20261108240000_team_dispo_anheften.sql ; 20261108270300_team_gruppen_dringend.sql |
| bus:inbox/A/20261108T024259Z-B-A-kaxq.md:42 | 2026-11-08 | propriétaire | #14 A : garder Frage, Aufgabe, Erinnerung et Dringend dans les groupes | EN PROD | mig. 20261108260500_team_dispo_gruppe_arten.sql |
| bus:inbox/A/20261108T024259Z-B-A-kaxq.md:43 | 2026-11-08 | propriétaire | Bearbeiten NON : on ne peut pas modifier un message envoyé | PAS EN PROD | jamais écrit — la prod fait l'inverse : mig. 20261109112200_komm12_nachricht_bearbeiten.sql |
| bus:inbox/B/20261107T115740Z-B_design-B-yjad.md:17 | 2026-11-07 | propriétaire | Kraftstoff « Rest » = ausgezahlt − Tankbeleg par Anfrage | EN PROD | src/modules/kraftstoff/verbrauchSchaetzung.js:311 |
| bus:inbox/A/20261107T103041Z-B-A-y242.md:16 | 2026-11-07 | propriétaire | LN seulement pour une Schicht travaillée ET confirmée | EN PROD | src/modules/ln/logic.js:134 |
| bus:inbox/A/20261107T103041Z-B-A-y242.md:18 | 2026-11-07 | propriétaire | Bouton « Neue Nachricht » du Team MA en bouton flottant | EN PROD | src/modules/maTeamB1/TeamChats.jsx:190 (mx-team-fab) |
| bus:inbox/A/20261107T195738Z-B-A-8ost.md:15 | 2026-11-07 | propriétaire | Ausfallschichten option (i) : pas de LN demandé au MA | EN PROD | src/modules/ln/logic.js:180 |
| bus:inbox/A/20261107T195738Z-B-A-8ost.md:18 | 2026-11-07 | propriétaire | Anforderungen avec Frist dans « Für dich » | EN PROD | src/modules/ma-design/MaHeute.jsx:58 |
| bus:inbox/A/20261107T195738Z-B-A-8ost.md:19 | 2026-11-07 | propriétaire | Sondages, messages vocaux, statut personnel : oui, maintenant | EN PROD | mig. 20261108220100 / 20261108220200 / 20261108220000 |
| bus:inbox/A/20261107T205314Z-B-A-0val.md:1 | 2026-11-07 | propriétaire | Statut 🤒 Krank retiré | EN PROD | mig. 20261108220150_ma_chat_status_ohne_gesundheit.sql |
| bus:inbox/A/20261108T000833Z-B-A-3duv.md:1 | 2026-11-08 | propriétaire | Vocaux gardés 90 jours, par archivage | EN PROD | mig. 20261108220400_ma_chat_sprache_ablauf.sql |
| bus:inbox/A/20261108T000621Z-B-A-hfhp.md:16 | 2026-11-08 | propriétaire | Oui prod : Plan (1f32b8dd49) et k6 (206d26f949) | EN PROD | commits 1f32b8dd49 et 206d26f949 ancêtres de la prod |
| bus:inbox/A/(URGENT 2b bouton 112) | 2026-11-08 | coordinateur | Bouton « 112 » de la feuille Notfall : pleine cible ≥ 44 px | EN PROD | src/modules/maDesign2/stil.js:46 |
| bus-1111:PLAN-1111.md:41 | 2026-11-11 | coordinateur | Train 30 en prod tout de suite (candidate 2a8b95bc09) | EN PROD | commit 2a8b95bc09 ancêtre de la prod |
| bus-1111:PLAN-1111.md:31 | 2026-11-11 | coordinateur | Lot L remis sur le train (migrations lot_l) | EN PROD | 20 migrations *_lot_l_* dans supabase/migrations, ex. 20261111111000_lot_l_rls_namensfang_sakra_kanal_ln_mahnungen.sql |
| bus-1111:PLAN-1111.md:32 | 2026-11-11 | coordinateur | Team point 2 : borne des vidéos dans src/lib/files.js | PAS EN PROD | jamais écrit (aucune borne vidéo dans src/lib/files.js) |
| bus-1111:PLAN-1111.md:32 | 2026-11-11 | coordinateur | Team point 8 : photos de groupe sans data URL lourde | EN PROD | mig. 20261110111000_team_bilder_schlank.sql |
| bus-1111:PLAN-1111.md:32 | 2026-11-11 | coordinateur | Team point 10 : émojis | EN PROD | src/modules/dispoteam/komm/KommTeam.jsx:81 |
| bus-1111:AGENTS-1111.md:32 | 2026-11-11 | coordinateur | BLOQUANT P100-06 = P070-01 : le cache ne part qu'avec le rechargement dur | EN PROD | src/lib/hartNeuLaden.js:22 |
| bus-1111:AGENTS-1111.md:60 | 2026-11-11 | coordinateur | BLOQUANT P029-3 (App.jsx, droits « × ») : prouver, corriger si besoin | PAS EN PROD | origin/a/lot-c-sid-1111 (correctif 477154e540 non ancêtre de la prod) |
| bus-1111:AGENTS-1111.md:121 | 2026-11-11 | coordinateur | BLOQUANT P047-F1 : Schwarzes Brett Dispo injoignable (KommTeam + App.jsx) | PAS EN PROD | origin/a/u-app1-1111 (part dispoteam f453399977 en prod ; part App.jsx 010502ae8d absente) |
| bus-1111:PLAN-1111.md:26 | 2026-11-11 | coordinateur | P061-5 : heure du Kasten entière (styles) | EN PROD | src/__tests__/u-styles-1111/p061-5-uhrzeit-drei-groessen.test.js |
| bus-1111:PLAN-1111.md:26 | 2026-11-11 | coordinateur | P019-F7 : ne pas ressemer GF/Teamleiter dans le seed | EN PROD | supabase/seed.sql:159 |
| bus-1111:AGENTS-1111.md:108 | 2026-11-11 | coordinateur | Mietmaterial : trancher Buchhaltung, Kaution, fin de Baustelle selon le Wortlaut | EN PROD | mig. 20261111101000_lot_a_miete_zeilen.sql ; 20261111422400_s_flotte_miete_kaution_stand_geld_sicht_greffe.sql |

---

## CORRECTION du 14.11.2026, 19:00Z — ligne 232 (AUDIT-notifications.md:254, m-R1)

Écrite par la fenêtre RAPPELS (compte M6), sur l'assignation du modérateur du 14.11 18:25Z.
**La ligne disait « PAS EN PROD | jamais écrit ». C'est FAUX, et ce l'était déjà quand l'audit l'a écrite.**
Le texte de la demande n'est pas touché ; seuls le verdict et la preuve le sont, et l'ancien verdict est
reproduit ici pour que rien ne disparaisse :

> ancien : `| … :254 | 2026-11-07 | audit | m-R1 : après 3 jours, « Letzte Erinnerung » d'emblée sans palier 1 | PAS EN PROD | jamais écrit |`

**Mesure, par commande, pas de mémoire** — dans
`supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql` (du **06.11**, donc
écrite AVANT la ligne d'audit du 07.11) :
- `l.329` : `v_tage := v_heute - (x.gesendet at time zone 'Europe/Berlin')::date`
- `l.330` : `v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end`
- `l.333` : `v_stufe := greatest(v_stufe, coalesce(v_alt, 0))` — un palier ne redescend jamais et
  `greatest` ne fait que MONTER : à J+3, une personne **jamais rappelée** reçoit le palier **2
  directement**, sans passer par le palier 1. C'est exactement le « d'emblée sans palier 1 » demandé.
- `l.336` : le titre `'Letzte Erinnerung: Schicht bestätigen'` quand `v_stufe = 2`.

**Pourquoi « EN PROD » selon la convention de ce tableau** (en-tête : « mig. X = fichier
supabase/migrations/X présent dans la prod ») : `git cat-file -e 86cba9abef:supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql`
rend **0** — le fichier est présent à la référence de prod `86cba9abef`.
**Limite dite franchement** : c'est une preuve de CONTENU, pas de déploiement. Que la fonction tourne
réellement en prod se lit en prod, et cette fenêtre ne lit pas la prod ; le modérateur l'a lu le 14.11
à 17:13Z du côté du cron (`team-anforderung-auto-erinnern` : 343 passages succeeded, 0 échec).

**Témoin qui empêche le retour de l'erreur** : `src/__tests__/rappels-1114/p100-m-r1-letzte-erinnerung-d-emblee.test.js`
(8 clauses, **8/8** mesurées le 14.11 à 18:59Z sur `m4/t41-sandkasten-1114@83792bbf4a`). Il ne code rien :
il lit la migration et rougit si le seuil des 3 jours, le `greatest` ou le titre du palier 2 disparaissent.

**Conséquence** : m-R1 n'est pas un trou de code, et aucune ligne n'est à écrire pour lui. Cela rejoint la
décision du 12:05Z (« m-R1 est couvert ; L5 = la lecture seule ; pas de 3e étage, pas de texte "Letzte
Erinnerung" ») et prive de base la note plus récente « reste m-R1 (code) », qui s'appuyait sur cette ligne
d'audit fausse.
