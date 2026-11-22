# SUIVI M6 — NUIT-1121 (généré depuis FILE.md, ne pas éditer à la main)

Mis à jour : 22/11 06:38 (Berlin). 460 sujets. Page : https://claude.ai/artifact/GcnTNuVdJm4vNH4HXq6t3S

| état | nombre |
|---|---|
| En prod | 213 |
| Décidé · lot à faire | 26 |
| Rendu · prochain train | 11 |
| Dans la pile v8g (en tests) | 2 |
| Train styles.js | 0 |
| Train des bancs | 5 |
| À poser seul | 13 |
| Attend M3 (paie / Bestätigung) | 0 |
| Pour vous (décision) | 0 |
| Condition avant pose ou allumage | 8 |
| Constat à faire ou à mesurer | 5 |
| Clé à allumer (une par une) | 4 |
| Fermé · retiré · info | 173 |

## En prod (213)

| n° | sujet | branche | état |
|---|---|---|---|
| 1 | T45.5 GF par Abteilung | m6/t45-5-gf-abteilung-1120 @3858760959 | EN PROD 00:29:01Z (Ccg612Db), +5 vert ; clé gf:abteilung_steuerung_1119 AUS jusqu à capture vue par le propriétaire |
| 2 | L3 Wächter-Uhr | m6/l3-waechter-uhr-1120 @c6ea954065 (banc a23 évolué) — EN PROD 01:36:12Z, registre 01:40:19Z, CTRL CLOS (p67a) | EN PROD 01:36Z (migration 20261120233000), +10 vert, CLOS |
| 3 | 2 clés ob01 (konto_verwaist, miete_ende_projekt) | — (prod read_from) | EN PROD 00:49:00Z, carte 1021 abe497730558 ; lesefehler RETIRÉE (inerte) |
| 4 | CONF2-1 Bestätigung hors position | m8/nuit-conf2-1-1121 @16cf0618bd (arbre 8fb50a9e95e0) | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 5 | schaden-fg-fahrer | m8/nuit-schaden-fg-fahrer-1121 @0cc6512497 (arbre 21ca2c173805) | EN PROD : migration 20261121000100 appliquée en prod 17:08:40Z (P1 v8d), client v8d 17:20:36Z. |
| 6 | material-nichterhalten | m8/nuit-material-nichterhalten-1121 @cfdd8b6eb4 (tic minute ; revue CTRL demandée ; avant : e467cc4555) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 7 | chat-ruecknahme-glocke | m8/nuit-chat-ruecknahme-glocke-1121 @871521c8b1 (arbre 910d4bc62f2f) | clé posée (wu60), témoin + kontrollen 18/18 ; train N2 ; R9 au staging |
| 8 | uk-glocke-datum | m8/nuit-uk-glocke-datum-1121 @b7d5f36118 | rendu ; train d'app |
| 9 | verbandbuch-tag | m8/nuit-verbandbuch-tag-1121 @b4a4e47f60 | rendu ; train d'app |
| 10 | vw17-lesefehler | m8/nuit-vw17-lesefehler-inert-1121 @8d0067923d (arbre 32b50a71aa2b ; sur a4b02be053) | tête de pose 1653a228ba (n°287) RENDUE ; OUI M3 ; suite + build CTRL, pose |
| 11 | css-m-treffpunkt | m8/nuit-css-m-treffpunkt-1121 @c9d58db8eb | rendu ; train d'app |
| 12 | nachtrag-glocken | m8/nuit-nachtrag-glocken-1121 @5185425134 (arbre 7d6ad936db00) | clé posée (3gjs), témoin AUS + kontrollen 21/21 ; train N2 ; R9 au staging  ; CTRL : fiche écrite m8/nuit-nachtrag-glocken-fiche-1121 @e9b67ac693 (docs seuls, N3) ; schalterAn sans === true mais booléen |
| 13 | css-d-plan-ist-gold (train App.jsx 13+14 ACCEPTÉ CTRL 04lj) | m8/nuit-css-d-plan-ist-gold-1121 @33c3c5467d (arbre 9bd71131acbc) | rendu (pveb) ; SEUL (App.jsx) sauf avis CTRL ; fusion avec L3 et 14 propre |
| 14 | uk-datum-reste | m8/nuit-uk-datum-reste-1121 @6ac87f8270 (arbre 9bd72ddd330e) | rendu (lcv6) ; SEUL (App.jsx) sauf avis CTRL ; LAUF 4 jouée ; fusion avec 8 et 12 propre |
| 15 | DURCH-1 constat sur position périmée | m8/nuit-durch-1-1121 @e195a4b21d | EXCEPTION M3 heyl 00:55Z : REMPLACÉE par la version déjà en prod 71d1beb295 (CTRL 6opd + M8 27ku confirment) ; jamais à poser |
| 16 | ersetzt-hinweis | m8/nuit-ersetzt-hinweis-1121 @6fb7a1d582 (arbre 38d7d7ff53eb) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 17 | css-chatname (m + d) | m8/nuit-css-d-chatname-1121 @f21e2a5ec5 (arbre fa730f0a0f07 ; contient b26c4f3315) | CLÉ EN PROD 01:05:00Z statistik:monat_ist_1121 → 1050 99af60080750 ; cmp CTRL IDENTIQUE 01:07Z ; +5 VERT 01:10Z ; 2e cmp-paie IDENTIQUE ; CLOSE côté M6 |
| 18 | CONF2-3 confirmation qui revit | m8/nuit-conf2-3-1121 @579114fa06 | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 21 | fz-zuordnung-glocke | m8/nuit-fz-zuordnung-glocke-1121 @90db33de18 (arbre e432be523244) | PGlite tables OK (qvs0) ; proposé pour N1 |
| 22 | maheute-homonym | m8/nuit-pose-homonym-1121 @79757d4384 | OUI M3 sur la tête de pose 79757d4384 (92a1) ; F3 RENDU (nvuf) : lot seul sur 726322, chaîne 0, modules 2004 verts ; → suite + build CTRL, puis pose |
| 23 | bancs à date fixe | m8/nuit-bancs-date-1121 (à venir) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 24 | css-d-lohn-kontrast | m8/nuit-css-d-lohn-kontrast-1121 @e0677115b1 (arbre 7cfbe8e5d361) | OUBLI DE PLAN (49tk) : absent de la pile des seuls depuis 01h ; maintenant EN TÊTE de la pile des seuls (bvp7) ; OUI M3 pnrl |
| 25 | ks-chat-glocke | m8/nuit-ks-chat-glocke-1121 @220c74677a (arbre 1c417a3a8b33) | PGlite tables OK (qvs0) ; proposé pour N1 |
| 26 | css-glocke-zeit (m + d) | m8/nuit-css-d-glocke-zeit-1121 @ca32891128 (arbre 8815ee102768 ; contient 00b0610178) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 27 | ks-chat-zuruecknehmen-knopf | m8/nuit-ks-chat-zuruecknehmen-1121 @ece58e326d | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 28 | lnw-anfrage | m8/nuit-lnw-anfrage-1121 @dcfd6412f6 (arbre 450f5ea91685 ; FINAL, poor) | clé ln:anfrage_ma_erfuellt_1121 AUS + PGlite tables + banc large demandés ; train d'app |
| 29 | dokument-angefordert-glocke | m8/nuit-dokument-angefordert-glocke-1121 @26cd800231 (arbre 26a6ecb34d70) | prêt (ysr4) ; kontrollen 10/10 ; train N2 |
| 30 | css-glocke-knopf (m + d) | m8/nuit-css-d-glocke-knopf-1121 @a03f710ace (arbre dfb37e113d1d) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 31 | clé abwesenheit:zurueck_frisch = an | — (prod read_from) | EN PROD 02:11:00Z, carte 1022 23c6cf55c813 (CTRL 7xo9) ; CMP IDENTIQUE, CLOS (pxg4) |
| 32 | css-d-frage-gefahr | m8/nuit-css-d-frage-gefahr-1121 @8d22a7709a (arbre cefa369de733) | LAUF 4 entière à 0 (sprs) ; train N2 |
| 33 | css-m-nachweis | m8/nuit-css-m-nachweis-1121 @5f63b8bb95 (arbre d5119990c948) | portes 0 ; train CSS |
| 34 | lnw-datum | m8/nuit-lnw-datum-1121 @e32ac5ae90 (arbre e14b088d9515) | LAUF 4 jouée ; sans clé ; train d'app |
| 35 | lnw-glocken | m8/nuit-lnw-glocken-1121 @2e9d13e3ec (arbre c686e99c8da4) | clé posée (q03s) ; train N2 |
| 36 | dispofaden-glocke | m8/nuit-dispofaden-glocke-1121 @adf9f4015e (arbre e9c9bbdad90e) | LAUF 4 jouée, kontrollen 10/10 ; train N2 |
| 37 | css-m-plan-inhalt | m8/nuit-css-m-plan-inhalt-1121 @fb52df66d0 (arbre d3ca68bfa00f) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 38 | stunden-nach-fiche | m8/nuit-stunden-nach-fiche-1121 @6c2cb6ce4f | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 39 | css-m-antrag-zeile | m8/nuit-css-m-antrag-zeile-1121 @94bf1a8362 (arbre ea60fed6912a) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 40 | anforderung-karte-bleibt | m8/nuit-anforderung-karte-bleibt-1121 @9768f54608 (arbre 55461d96899e) | LAUF 4 à 0 ; train N2 |
| 41 | team-direkt-klartext | m8/nuit-team-direkt-klartext-1121 @a8acf79e8f (arbre 6e47630465bb) | LAUF 4 à 0 ; train N2 |
| 42 | uk-glocken-datum-dispo | m8/nuit-uk-glocken-datum-dispo-1121 @02499d69f9 (arbre 904d3c146895) | sans clé ; 0 uk-nachfass en prod ; train N2 |
| 43 | dok-pruefung-glocke (+ n°29) | m8/nuit-dok-pruefung-glocke-1121 @06feb43f83 (arbre b87f1100d3a8 ; contient 26cd800231) | train N2 (remplace n°29 seul) |
| 44 | uk-glocke-ziel-ma | m8/nuit-uk-glocke-ziel-ma-1121 @357429b272 (arbre 5671b4d53a5d) | kontrollen 10/10 ; train N2 |
| 45 | css-d-uk-leerstand | m8/nuit-css-d-uk-leerstand-1121 @31ae5bda96 | LAUF 4 entière à 0 ; train N2 |
| 46 | gruppe-senden-relecture | m8/nuit-gruppe-senden-relecture-1121 @da5d53c67f (arbre f7da2b2ca098) | LAUF 4 à 0 ; train N2 |
| 47 | stat-alarm-glocken | m8/nuit-stat-alarm-glocken-1121 @904ee4fb21 (arbre 557d72dff5b0) | kontrollen 0 ; train N2 |
| 48 | bautagebuch-entwurf | m8/nuit-bautagebuch-entwurf-1121 @e1605ad49d (arbre 604a2e324c07) | kontrollen 0 ; train N2 |
| 49 | dok-wiederhergestellt-glocke (+ n°43 + n°29) | m8/nuit-dok-wiederhergestellt-glocke-1121 @a4b02be053 (arbre 3d5bd3bec8b5) | TÊTE de la pile verwaltung dans N2  ; CTRL : ses 3 clés verwaltung (verwaltung:anforderung_erledigt_1121 n°29, verwaltung:pruefung_glocke_erledigt_1121 n°43, verwaltung:wiederhergestellt_glocke_1121 n°49) au compte rendu et à allumer UNE PAR UNE |
| 50 | unterlage-angefordert-glocke | m8/nuit-unterlage-angefordert-glocke-1121 @853c71d0e5 (arbre 60fee09a712a ; sur n°29) | fusion avec a4b02be053 verte ; train N2 |
| 51 | anforderungen-text | m8/nuit-anforderungen-text-1121 @aa3f44388f (arbre 0d98a43cc5f6) | sans clé ; train N2 |
| 52 | antwort-glocke | m8/nuit-antwort-glocke-1121 @9076fd5829 (arbre bd59d3d80b14) | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 53 | css-sombre-kraftstoff | m8/nuit-css-sombre-kraftstoff-1121 @cb8b7213b0 (arbre 198879637717) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 54 | fz-qr-uebernahme-glocke | m8/nuit-qr-uebernahme-glocke-1121 @f373461435 (arbre f2618b94f77c, v368) | ÉTAGE v8f4 (17:50Z) : m8/…-v8f4 @ea7133f8f1 empilé → pile 3c77a9b2a1 (patch-id = lot, n°256=0, 3 fichiers 623+). Migration 030000 SANS clé (élargit glocke_kollegen_sachverhalt) : M3 avis conforme (seul un retrait exige AUS) ; décision CTRL demandée. Pose : staging avant prod, md5 avant/après. |
| 55 | lnw-erinnern | m8/nuit-lnw-erinnern-1121 @2e45077f1d (arbre 18770bd61719 ; sur n°28) | LAUF 4 à 0 ; train N2 après n°28 |
| 56 | verlust-glocke | m8/nuit-verlust-glocke-1121 @7cec971d0f (arbre 0db899b05ad7, izxo) | PGlite OK, témoin AUS étendu ; train N2 |
| 57 | css-d-kraftstoff-datum | m8/nuit-css-d-kraftstoff-datum-1121 @224c897f9a (arbre 327b59f84694) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 58 | css-sombre-lnw-dokument | m8/nuit-css-sombre-lnw-dokument-1121 @ca29cf7f4f (arbre 3be8d71b8ee2) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 59 | css-d-glocke-schliessen (+ n°26) | m8/nuit-css-d-glocke-schliessen-1121 @90aaed4ec3 (arbre 132be30466b9 ; contient ca32891128) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 60 | wochenplan-knopf | m8/nuit-wochenplan-knopf-1121 @4fdce1a049 (arbre fd1f8165bd01) | LAUF 4 à 0 ; train N2 |
| 61 | erinnern-glocke | m8/nuit-erinnern-glocke-1121 @ef58b0798e (arbre 1d6651fa37fc, txqy) | PGlite TABLES 26/26 ; train N2 |
| 62 | css-d-lnw-bearbeiten (+ n°59 + n°26) | m8/nuit-css-d-lnw-bearbeiten-1121 @f9206dc88c (arbre 2ef06421c56f) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 63 | zuruecknehmen-glocke | m8/nuit-zuruecknehmen-glocke-1121 @d8a4686bdc (arbre 575d70487113, uvsd) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 65 | css-d-kunden-regeln (+ n°62/59/26) | m8/nuit-css-d-kunden-regeln-1121 @05272f5564 (arbre 20f33d234716, 4eig) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 67 | ln-upload-ehrlich : « LN hochgeladen — Danke! » dit avant le verdict (refus, hors ligne) | m8/nuit-ln-upload-ehrlich-1121 @f1f589cd4e (arbre 01f0d5b69659, 24vw) | chaîne 0 ; revue CTRL (attente du verdict de sa propre écriture) ; train N2 (remplacement 1 ligne App.jsx) |
| 68 | css-d-dc-kategorien | m8/nuit-css-d-dc-kategorien-1121 @ab1606f5b9 (arbre 4d0edd4323dd, x1bc) | chaîne 0 ; train N2 |
| 69 | ln-gesten-ehrlich | m8/nuit-ln-gesten-ehrlich-1121 @ea2a9c68f1 (arbre f5d778280b6f, evxg), EMPILÉ sur n°67 | rouge 5 → vert 25/25 ; condition faite ; N2 après n°67 ; revue CTRL |
| 70 | constats M8.ma r2 (2zs6) non corrigés : Plan.jsx l.609 Chat en Nur-Ansicht (mineur) ; TeamFil : MESURÉ b7ij, sans effet écran, retiré (banc = pièce de mesure, hors train) ; pastille Material (voulu 09.11, propriétaire Material) ; libellé l.37 sans traduction ; MaPlan repli mort | notés | RENDU F3 : m8/nuit-r70-kasten-fluss-1121 @0d918acb67 → revue CTRL, train |
| 71 | be-2309 chat : rouge DEV seul (import à froid de paletteTeam) — AUCUN effet en prod | m8/nuit-be2309-palette-1121 @0a8d906097 (arbre 53b90012cf07, xi1g) | banc be-2309 inchangé vert 2 passes ; CTRL sp73 CONFORME (bundle = base) ; train N2 |
| 72 | kollision-gehalten | m8/nuit-kollision-gehalten-1121 @b9467df000 (arbre 0d107718b463, aem1 ; fusion de N2, 548/548) | OUI M3 de POSE (DECISIONS-36 B, 09:49Z) ; pile des seuls (72/96/193 puis 97/98 après CONF2-1 ; 201/222 AVEC CONF2-1 ; 102/221 clés AUS, allumage G3 ; 190 clé AUS) |
| 73 | material-ausgabe-glocke | m8/nuit-material-ausgabe-glocke-1121 @253207d23b (arbre 5aaf9a81300d, 3a21), EMPILÉ sur n°56 | rouge 2 → vert 15/15 ; train N2 à la place de n°56 (le contient) ; SCHNAPPSCHUSS à rejouer par la chaîne |
| 74 | ln-entfernen-reihenfolge | m8/nuit-ln-entfernen-reihenfolge-1121 @37e6c2fa37 (arbre b39afe663524, 3rjz), EMPILÉ sur n°69 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 75 | material-storno-wartet | m8/nuit-material-storno-wartet-1121 @6df7c56841 (arbre e201ce6c00d9, hqn0), EMPILÉ sur n°73 | rouge 2 → vert 17/17 ; train N2, nouvelle tête de la pile Material (56 ← 73 ← 75) |
| 76 | Material übernommen du Lager bloquée après Mitnahme QR (E1 ② glocke_senden) — LATENT, 0 ligne en prod (hqn0 B) | différé | RENDU F3 : m8/nuit-glocke-eigene-zeile-1121 @5cfda8eb1d → revue CTRL (migration), staging avant prod ; F3 rejoue 3bfd172390 : 1/8 → 8/8 (xtmc), migration écrite jamais posée |
| 77 | css-d-plan-bereitschaft | m8/nuit-css-d-plan-bereitschaft-1121 @8cd7321694 (arbre 2cb7d605bb53, 99kb) | rouge 3 → vert 13/13 ; train N2 |
| 78 | css-m-uk-tabellen | m8/nuit-css-m-uk-tabellen-1121 @22ff6a4d67 (arbre ac3ab6034, 263x) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 79 | css-d-assistent-fragen | m8/nuit-css-d-assistent-fragen-1121 @9415a4ae5f (arbre 0931aa0551f7, 263x) | rouge 3 → vert 13/13 ; train N2 |
| 80 | material-rueckgabe-glocke | m8/nuit-material-rueckgabe-glocke-1121 @6966f5fd80 (arbre 2947bec00e00, g3iw ; témoin des cartes posé) | 30/30 ; TÊTE de la pile Material pour N2 (56 ← 73 ← 75 ← 80) ; revue CTRL |
| 81 | material-charge-glocke | m8/nuit-material-charge-glocke-1121 @48c8f82623 (arbre 85ecb0fc0d76, 90t8), EMPILÉ sur n°80 = NOUVELLE TÊTE pile Material | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 82 | team-pastille | m8/nuit-team-pastille-1121 @4d241224b2 (zjb0) | train N2 ; revue CTRL |
| 83 | css-d-uk-csv | m8/nuit-css-d-uk-csv-1121 @f5162b1fba (zjb0) | train N2 ou styles.js selon fichier |
| 84 | fg-glocke-wieder | m8/nuit-fg-glocke-wieder-1121 @60de6ea1c8 (arbre c50b29513ddb, t318) | rouge 7 → vert 24/24 ; train N2 |
| 85 | fahrgemeinschaft : gestes figés derrière une cloche muette | m8/nuit-fg-glocke-hintergrund-1121 @a229a24022 (arbre 9ad922620979, 5p8e), EMPILÉ sur n°84 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 86 | anschlag-glocken | m8/nuit-anschlag-glocken-1121 @e438785234 (arbre 23917a5ea824, ofwp) | rouge → vert 15/15 ; train N2 |
| 87 | anschlag-glocken-hintergrund | m8/nuit-anschlag-glocken-hintergrund-1121 @cd10ff6a12 (arbre c04190a2c413, aydz), EMPILÉ sur n°86 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 88 | KV seul : sendeAlle garde gelesen sur une entrée remplacée (ofwp constat 2) | noté, hors prod | RENDU F3 : m8/nuit-sendealle-statusvergessen-1121 @9201da8146 → revue CTRL, train |
| 89 | qm-erklaerung-glocke | m8/nuit-qm-erklaerung-glocke-1121 @b375a5d7f1 (arbre 49d4d611211f, 10a4 ; eslint 0) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 90 | css-d-plan-kopie | m8/nuit-css-d-plan-kopie-1121 @2ddc397dee (arbre 4bdac5cde033, 12kw), TÊTE de la pile 26 ← 59 ← 62 ← 65 ← 90 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 92 | ks-glocke-wieder | m8/nuit-ks-glocke-wieder-n2-1121 @d15131037f (arbre 0ea6c2bfbda3, sbjx), base 8986bb8c7f | rouge 4 → vert 1584/1584 ; entre dans N2 après le banc en cours |
| 93 | css-d-plan-assistent | m8/nuit-css-d-plan-assistent-1121 @70a4775d98 (arbre 54a0e073daa6, 4ioo), NOUVELLE TÊTE de la pile 26 ← 59 ← 62 ← 65 ← 90 ← 93 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 95 | css-sombre-ckl-akte | m8/nuit-css-sombre-ckl-akte-1121 @83d62f3b95 (arbre 4d93ca24e08f, 57t1) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 97 | n°72-bis : même garde pour « Ganze Woche bestätigen » et la réponse par la cloche (App.jsx:19882-19890, « ✓ Abgelehnt … informiert » hors ligne) (c6i5 a) | à F3 après n°72 | REFAIT m8/nuit-kollision-tt-1121 @9cb2c1337e (tt(err.message) kollisionGehalten.js:70 + banc « T: » 2/3 → 3/3) ; OUI M3 RÉTABLI (w9hq) ; EMPILÉ en haut : pile B5 m6/pile-b5-1121 @5a0c40f5c7 (sur migrations 31fc42679c, pur, étage = lot) ; revue CTRL de l'étage |
| 99 | css-sombre-team-kopfzahl | m8/nuit-css-sombre-team-kopfzahl-1121 @4f98302204 (arbre 77f92570afa0, omze), base N1 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 101 | css-d-lohnmonat-feiertage : contraste Feiertage dans Lohn-Monat (App.jsx l.16070 réservée) (5482) | rien codé | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 103 | zeitbefund : cloche « bitte qualifizieren » jamais retirée + 2 constats abwesenheit (whb7) | rien codé | EN PROD 09:37:52Z avec HN5 (zeitbefund-qualifiziert) |
| 104 | check-in corrigé à quatre yeux (team_checkin_korrigieren) : aucune cloche au travailleur (v4ef C) | m8/nuit-checkin-korrektur-glocke-1121 @47c5f81b95 | RENDU (M8.lohn hcqr+5b6v ; texte figé M3 egv8) ; clé zeit:checkin_korrektur_glocke_1121 AUS ; train suivant |
| 105 | « Schulung zuweisen » : écrit côté serveur, aucun effet chez le travailleur (v4ef B) | rien codé | DANS HN6+7 910f842c21 (merge-base --is-ancestor vérifié par M6 11:2xZ ; F3 g720) |
| 106 | dispoteam : envoi et réaction du canal Disposition↔Disposition attendent la cloche (v4ef E) | noté | RENDU F3 : m8/nuit-dispoteam-glocke-hintergrund-1121 @8da813a193 → revue CTRL, train |
| 107 | css-d-ma-angeheftet : barre « Angeheftet » du Sakra-Kanal ≥ 4,5:1 en sombre | m8/nuit-css-d-ma-angeheftet-1121 @6436389171 (c80k, base N1) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 112 | T-12 (d avant la nuit) | — | RENDU F3 : m8/nuit-t12-handbuch-titel-1121 @7e08abc873 → revue CTRL, train ; RENDU T-12 7e08abc873 (clé assistent:handbuch_deutsch_titel_1121 AUS) → revue CTRL |
| 114 | vws-zeile-2 (d avant la nuit) | — | RENDU F3 : m8/nuit-au-fehlt-lesen-1121 @c6bb66e3e9 → revue CTRL, train |
| 116 | ALLUMER bautagebuch:abgelehnt_entwurf_1121 (clé du lot n°48) | arrive AUS avec le train N2 | EN PROD 09:45:44Z (G2a, 1037 9387880fb974) ; +5 VERT 09:51Z ; cmp CTRL demandé |
| 118 | ALLUMER chat:ruecknahme_glocke_1121 (clé du lot n°7) | arrive AUS avec le train N2 | EN PROD 08:45:01Z (G1b, 1029 0bedd8344209) ; +5 vert 08:59Z ; cmp CTRL IDENTIQUE 09:00Z |
| 119 | ALLUMER datencenter:unterlage_glocke_erledigt_1121 (clé du lot n°50) | arrive AUS avec le train N2 | EN PROD 08:00:54Z (1026 999787267aab = carte CTRL) ; +5 à 08:06Z |
| 120 | ALLUMER ln:anfrage_ma_erfuellt_1121 (clé du lot n°28) | arrive AUS avec le train N2 | EN PROD 10:09:17Z ; +5 10:13:52Z vert ; cmp CTRL IDENTIQUE (l475) → CLOS ; G1+G2 COMPLETS, carte de référence prod 1041 39aa201fdfd9 |
| 121 | ALLUMER ln:erinnern_nur_offen_1121 (clé du lot n°55) | arrive AUS avec le train N2 | EN PROD 10:09:17Z ; +5 10:13:52Z vert ; cmp CTRL IDENTIQUE (l475) → CLOS ; G1+G2 COMPLETS, carte de référence prod 1041 39aa201fdfd9 |
| 122 | ALLUMER ln:gesten_ehrlich_1121 (clé du lot n°69) | arrive AUS avec le train N2 | EN PROD 10:09:17Z ; +5 10:13:52Z vert ; cmp CTRL IDENTIQUE (l475) → CLOS ; G1+G2 COMPLETS, carte de référence prod 1041 39aa201fdfd9 |
| 123 | ALLUMER ln:glocken_nach_entscheidung_1121 (clé du lot n°35) | arrive AUS avec le train N2 | EN PROD 09:03:55Z (G1c) ; +5 VERT 09:08Z ; cmp CTRL IDENTIQUE 09:09Z — G1 COMPLET, carte de référence prod 1033 9aa832cfd05a |
| 124 | ALLUMER ma:anforderung_karte_bis_dokument_1121 (clé du lot n°40) | arrive AUS avec le train N2 | EN PROD 09:45:44Z (G2a, 1037 9387880fb974) ; +5 VERT 09:51Z ; cmp CTRL demandé |
| 125 | ALLUMER ma:wochenplan_knopf_ehrlich_1121 (clé du lot n°60) | arrive AUS avec le train N2 | EN PROD 09:45:44Z (G2a, 1037 9387880fb974) ; +5 VERT 09:51Z ; cmp CTRL demandé |
| 126 | ALLUMER material:rueckgabe_pruefung_glocke_1121 (clé du lot n°80) | arrive AUS avec le train N2 | EN PROD 09:03:55Z (G1c) ; +5 VERT 09:08Z ; cmp CTRL IDENTIQUE 09:09Z — G1 COMPLET, carte de référence prod 1033 9aa832cfd05a |
| 127 | ALLUMER material:verlust_entscheid_glocke_1121 (clé du lot n°56) | arrive AUS avec le train N2 | EN PROD 10:09:17Z ; +5 10:13:52Z vert ; cmp CTRL IDENTIQUE (l475) → CLOS ; G1+G2 COMPLETS, carte de référence prod 1041 39aa201fdfd9 |
| 128 | ALLUMER notifications:ma_ziel_unterkunft_1121 (clé du lot n°44) | arrive AUS avec le train N2 | EN PROD 08:45:01Z (G1b, 1029 0bedd8344209) ; +5 vert 08:59Z ; cmp CTRL IDENTIQUE 09:00Z |
| 129 | ALLUMER projekte:nachtrag_glocken_1121 (clé du lot n°12) | arrive AUS avec le train N2 | EN PROD 09:03:55Z (G1c) ; +5 VERT 09:08Z ; cmp CTRL IDENTIQUE 09:09Z — G1 COMPLET, carte de référence prod 1033 9aa832cfd05a |
| 130 | ALLUMER statistik:alarm_glocken_raeumen_1121 (clé du lot n°47) | arrive AUS avec le train N2 | EN PROD 09:03:55Z (G1c) ; +5 VERT 09:08Z ; cmp CTRL IDENTIQUE 09:09Z — G1 COMPLET, carte de référence prod 1033 9aa832cfd05a |
| 131 | ALLUMER team:dispofaden_glocke_gelesen_1121 (clé du lot n°36) | arrive AUS avec le train N2 | EN PROD 08:45:01Z (G1b, 1029 0bedd8344209) ; +5 vert 08:59Z ; cmp CTRL IDENTIQUE 09:00Z |
| 132 | ALLUMER team:pastille_vollstaendig_1121 (clé du lot n°82) | arrive AUS avec le train N2 | EN PROD 09:45:44Z (G2a, 1037 9387880fb974) ; +5 VERT 09:51Z ; cmp CTRL demandé |
| 133 | ALLUMER verwaltung:anforderung_erledigt_1121 (clé du lot n°29) | arrive AUS avec le train N2 | EN PROD 05:34:42Z (banc PGlite fffd933392, CTRL CONFORME) ; +5 vert 05:40Z ; carte 1023 7f8ff03b0d0f |
| 134 | ALLUMER verwaltung:pruefung_glocke_erledigt_1121 (clé du lot n°43) | arrive AUS avec le train N2 | EN PROD 06:52:05Z (G1a-v, 1 UPDATE, verdict CTRL ay3p, voie A 8/8 + morsure) ; carte 1025 25b034e96c35 ; +5 06:57Z |
| 135 | ALLUMER verwaltung:wiederhergestellt_glocke_1121 (clé du lot n°49) | arrive AUS avec le train N2 | EN PROD 06:52:05Z (G1a-v, 1 UPDATE, verdict CTRL ay3p, voie A 8/8 + morsure) ; carte 1025 25b034e96c35 ; +5 06:57Z |
| 138 | [lot] CONF2-2 : cellule au maId du Mitarbeiter mais nom différent → sa Bestätigung refusée (42501), celle de la Dispo non rendue ; banc rouge m8/nuit-conf2-rouges-1121 ; remèdes (a)/(b)/(c) (cq54) | — | RENDU F3 : m8/nuit-r08-anker-1121 @f83e91916d → revue CTRL, train (lot bus n138 ; banc r08 F3 : m8/nuit-r08-anker-1121 @f83e91916d) · CONFORME pour l'empilage CTRL 17:3xZ (règle des appelants : 323/324 verts, kollision-gehalten vert seul 8/8) ; étage 4 de v8f4. |
| 139 | [lot] homonymes restants : « Deine Lage — Heute » (smart) et lib/sakra-mappe.js lisent par le nom (42yf, w5lk) | — | REJOUÉ F3 4kls : 83/83 ; OUI M3 à relire ; revue CTRL ; étage de pile |
| 140 | [lot] cloche ist-abweichung:<case> jamais retirée quand l Ist est validé (k08v, whb7) | — | dans la PILE v4, étage e524ae3de1 (pur) |
| 142 | [lot] fz-zuordnung : l ancienne cloche contraire reste dans la liste (pnp7, 8n4n) | — | CTRL cjsd CONFORME (clé fuhrpark:glocke_gegenteil_zurueck_1121 AUS) ; dans la PILE v5 étage b1002f8ad7 ; allumage G1 : banc PGlite TABLES + morsure CTRL ; rej ; VRAI ROUGE gate-sweep (avec n°160) → F3 fuhrpark, têtes ~12:25Z |
| 143 | [lot] Kraftstoff-Chat : garde serveur de l auteur + droit du Mitarbeiter de marquer son message (migration) (j8hk, il6x) | — | RENDU F3 : m8/nuit-fuelreq-chats-garde-1121 @ee268c8a4c → revue CTRL, train ; RENDU ee268c8a4c, migration jamais posée ; 1 rouge ATTENDU = acte de registre c-eventlog ⑤ 114→115, au train |
| 144 | [lot] Nachtrag : cloches déjà périmées en prod non nettoyées (écriture de prod) (u7mp, 0svd, nxog) | — | CLOS avec n°227 (exécuté 10:57Z, CTRL 11:04Z) |
| 146 | [constat] chat : une correction de message (✎) laisse l ancien aperçu dans la cloche (45fi) | — | RENDU F3 : m8/nuit-chat-bearbeitung-glocke-1121 @3dee10fd4c → revue CTRL, train |
| 147 | [constat] ancien MaChat (ma.team = alt) : lire le fil ne solde pas « Neue Mitteilung » (même trou que n°36) (gi8f) | — | RENDU F3 : m8/nuit-machat-glocke-gelesen-1121 @7ff1e1d2b8 → revue CTRL, train |
| 149 | [constat] relance « Unbestätigte » passe par maByName (risque homonyme) (planung/CIRCUITS) | — | RENDU F3 : m8/nuit-rueck-maid-1121 @67acb33b60 → revue CTRL, train |
| 150 | [constat] pastille Plan du travailleur jugée sans maId (App.jsx l.19915) ; ne s allume pas pour la semaine suivante (0ydk) | — | RENDU F3 : m8/nuit-tabbadges-maid-1121 @f2fa453f61 → revue CTRL, train |
| 151 | [constat] « ↩ Antrag zurückziehen » absent de Team › Gesendet (7ub6) | — | REJOUÉ F3 4kls : 2/12 → 12/12 ; relecture M3 ; revue CTRL ; étage de pile |
| 152 | [constat] erinnern-glocke sous clé : l escalade monte avant l écriture des Mitteilungen, même refusée (b0lb, zjb0) | — | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 153 | [constat] PSA (verwaltung/repository.js) : 11 cloches priorité « normal » hors vocabulaire, 12 cloches attendues par le geste ; idem QM (nachfassen.js, nichtkonformitaeten.js) (zjb0) | — | RENDU F3 : m8/nuit-psa-qm-info-1121 @3508aea557 → revue CTRL, train |
| 154 | [constat] QM : le Mitarbeiter qui signale un écart ne reçoit rien à la clôture (10a4) | — | RENDU F3 : m8/nuit-nk-abschluss-glocke-1121 @ab4c89f6da → revue CTRL, train |
| 155 | [constat] Einsatz-Freigabe reprise : l ancienne cloche « genehmigt » reste à côté de « wird erneut geprüft » (personal/CIRCUITS) | — | RENDU F3 : m8/nuit-einsatzfreigabe-glocke-1121 @ecb874bb20 → revue CTRL, train |
| 156 | [constat] LN : « Erledigen » sur ln_korrektur_angefordert non câblé ; détail Krank en ISO (M3) ; postfachEingangNotif nomme la Baustelle par semaine/index (lnw/CIRCUITS) | — | RENDU F3 : m8/nuit-postfach-baustelle-name-1121 @cea5c28aac → revue CTRL, train |
| 157 | [constat] dates ISO à l écran Disposition : UnterkunftSucheAufgaben.jsx:66, UnterkunftEntscheidung.jsx:824-826, Wirtschaft.jsx:696, WirtschaftCockpit.jsx:754 (projektierung/CIRCUITS) | — | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 159 | [constat] uk-glocke-ziel-ma : le Mitarbeiter arrive sur le Profil sans défilement jusqu à « MEINE UNTERKUNFT » (projektierung/CIRCUITS) | — | RENDU F3 : m8/nuit-unterkunft-glocke-anker-1121 @6d54eb41d5 → revue CTRL, train |
| 160 | [constat] cloche fz-anfrage:<id> jamais retirée à la réponse (odek) | — | CTRL cjsd CONFORME (clé fuhrpark:anfrage_glocke_weg_1121 AUS ; 920/920) ; dans la PILE v5 étage bb139c929d ; allumage G1 : banc PGlite TABLES + morsure CTRL ; ; VRAI ROUGE gate-sweep ×3 (fahrzeugAnfrageErledigen / loeschen NOTIFICATION gruen → ohne) avec n°142 → F3 fuhrpark, têtes ~12:25Z |
| 164 | [constat] hérité : hotfix-1113-register-v5-rendu-browser tourne 2 h, code 124, --exclude n a pas pris (ibwv, 8c71, ip8l) | — | RENDU F3 : m8/nuit-vite-bank-ausschluss-1121 @0e1d2aaa31 → revue CTRL, train |
| 178 | [question] Fahrten saisies à la main ne comptent pas comme « véhicule utilisé » pour le Schaden (dwlx) | — | EN PROD : migration 20261121051500 appliquée en prod 17:14:26Z (P2 v8d) ; clé fuhrpark:schaden_handfahrt_zaehlt_1121 AUS → allumage à décider (G2/G3). |
| 180 | [question] Koordination « LN abgelehnt » reste ouverte après l acceptation : se fermer seule ? (rlgc) | m8/nuit-ln-abgelehnt-schliesst-1121 @a0326a2b3f | RENDU, dans HN6 ; allumage : HN6+7 en prod → R9 staging → carte CTRL → OUI M3 (CTRL 09:05Z) |
| 183 | [question] cloche du Befund vise view « defizit » que le porteur par défaut (verwaltung) ne peut pas ouvrir : droit ou cible ? (projektierung/CIRCUITS) | m8/nuit-befund-glocke-ziel-1121 @1d146ed0ce | RENDU, dans HN6 ; tête 1d146ed0ce (complément banc seul F3, kiu5) |
| 184 | [clé] lohn:ist_durchfuehrung_schreiben_1118 (R9 en ÉCHEC, correctif à faire), lohn_nachweis_festsatz_zeile (mois témoin), lohn:zb_team_nur_sakra_1119 (à vérifier) (bn4d, 1hzp) | — | CLOSE 18:56Z (CTRL z99d) : en prod 18:49:17Z, 1049 b12aa5a2cd25, +5 VERT, cmp-paie IDENTIQUE ; 2e cmp-paie demain matin avant la clôture (M3). |
| 186 | [mesure] passages hebdomadaires des bancs à date (23.11, 07.12, 14.12, 21.12) ; 42 bancs du monde de banc non rejoués à l horloge 2027 (fw5p, a772, 7e3q) | — | RENDU F3 : m8/nuit-chromium-uhr-1121 @a61809d6fd → revue CTRL, train |
| 188 | [autre] circuits PAS ENCORE LUS : Tankanfrage → Rückzahlung/Lohnabzug ; Fahrgemeinschaft (Vorschlag → Bestätigung, Fahrerwechsel, Handfahrten) ; gestes hors ligne ; datencenter/diagnose (fuhrpark/CIRCUITS) | — | RENDU F3 : m8/nuit-glocke-retrait-file-nom-1121 @4c9b499aca → revue CTRL, train · 18:39Z : correctif nom 4c9b499aca (ruecknehmen, 4+/4−, banc-spielen 165/165) empilé → 82a1155e2e. |
| 189 | [lot] fuelreq-texte : « Kollision (veraltet) » brut dans 4 toasts Tank + texte d'échec faux de belegVerlustMelden ; texte seul, sans clé (reav, hwk4) | à ouvrir par F3 | EXCEPTION M3 heyl 00:55Z : REMPLACÉE par la version déjà en prod 71d1beb295 (CTRL 6opd + M8 27ku confirment) ; jamais à poser |
| 190 | [question] belegVerlustMelden accepté sur une demande déjà « abgeschlossen » : voulu ? (reav) | m8/nuit-beleg-verlust-warnung-1121 @4416f9d09e | OUI M3 qadt sur l'étage complété 452b95db2c (style seul) + exception 23437c7f83 SIGNÉE ; e1 CTRL du dernier étage v ; T7 CSS CORRIGÉ 63a3fff0ad (règle + commentaire avant le repère HOTFIX, 13/13, cascade identique) ; S38 TankNachtraeglich:164 : TEXTE FIGÉ M3 (rpy8) title={!verstanden ? tt("Bitte zuerst ankreuzen, dass du die Regel verstanden hast.") : ""} via T.gesperrt → F3 ; OUI M3 tient avec ces 2 remèdes |
| 192 | [lot] fg-vorschlag-glocke : la cloche « Fahrgemeinschaft möglich » ne s éteint jamais ; banc rouge @d216aac188, correctif sous clé AUS fahrgemeinschaft:vorschlag_glocke_weg_1121 (n6o5) | m8/nuit-fg-vorschlag-glocke-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 194 | [lot] qm-freigabe-glocke-hintergrund : cloches QM-Freigabe en tâche de fond (file ordonnée, borne 4 s) @a512bca5d9 | m8/nuit-qm-freigabe-glocke-hintergrund-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 196 | [lot] tête d assemblage F3 m8/nuit-hotfix-n3-1121 = N3 + styles.js + bancs sur 2fa30c8c64 (n6o5) | m8/nuit-hotfix-n3-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 199 | [lot] n°96 défaut (2) : ligne de chat « ✕ ABGELEHNT » absente au Postfach de la Disposition (4w5b) | m8/nuit-gehalten-chatzeile-1121 @4c6991ecae | CORRIGÉ : m8/nuit-gehalten-solde-max-1121 @1ba623624d (borne nommée, 2+/2−, szenario.28 34/34, OUI M3 tient ax5v) empilé → pile v8f4 b0e523d5f0 (patch-id = lot, n°256=0). |
| 200 | [mesure] n°96 défaut (1) : projection v1 state:conf non écrite — qui lit encore state:conf ? (4w5b) | m8/nuit-conf-v1-mesure-1121 @cd8e197846 | CORRIGÉ : m8/nuit-gehalten-solde-max-1121 @1ba623624d (borne nommée, 2+/2−, szenario.28 34/34, OUI M3 tient ax5v) empilé → pile v8f4 b0e523d5f0 (patch-id = lot, n°256=0). |
| 203 | [lot] texte bureau sans clé technique : storage.js:824 « Kollision (mehrdeutig) », kvEigen.js:170 « Nicht gespeichert » (1a7s) | m8/nuit-buero-fehlertext-1121 @2aea02ab51 | RENDU (jq6f) ; texte seul, sans clé ; train suivant |
| 204 | [lot] banc de mesure n°145 @0635d83a72 | m8/nuit-personal-lesefehler-mesure-1121 @16d7e40a25 | relecture F3 puis train des bancs ; tête 16d7e40a25 (correctif eslint, kiu5) |
| 205 | [condition] avant d allumer fahrgemeinschaft:vorschlag_glocke_weg_1121 (n°192) : (1) glocken.js:100 liste de rôles en paramètre par défaut (= FG_VORSCHLAG_EMPFAENGER), invisible au Rollen-Inventar → la rendre requise ou l inscrire ; (2) banc « envoi lent puis retrait → aucune cloche restante » (CTRL, revue HN3 05:19Z) | m8/nuit-fg-vorschlag-glocke-bedingungen-1121 (en cours F3) | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 206 | [lot] css-m-schicht-kacheln @836f37729d (rejoué vert F3, pas encore transmis, 4y83) | m8/nuit-css-m-schicht-kacheln-1121 @f3c4dbbee5 | REJOUÉ F3 ouns : n°206 918f81f4ea 4/4, tête 322/322 sur 4d7ca9d6d1 |
| 207 | [lot] banc PGlite TABLES du n°29 (preuve de la clé 1/20 verwaltung:anforderung_erledigt_1121, lot cle-133) | m8/nuit-dok-angefordert-tabellen-pglite-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 208 | [lot] zeitbefund-qualifiziert-glocke @21f28acdf6, clé zeitbefund:qualifiziert_glocke_1121 AUS (OUI M3 cupy) | m8/nuit-zeitbefund-qualifiziert-glocke-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 209 | [lot] n°158 (2/3) uk-glocke-hintergrund @29bb76fe23 et (3/3) stat-befunde-glocke-hintergrund @a25047cd2a | m8/nuit-uk-glocke-hintergrund-1121 ; m8/nuit-stat-befunde-glocke-hintergrund-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 210 | [lot] branches de lots déjà numérotés : n°152 erinnern-eskalation (lot erinnern-eskalation) ; n°157 disposition-datum + disposition-datum-stat ; n°101 css-lohn-feiertage @c3bf6de0f8 (seul, OUI M3) ; n°91 fz-abzug-glocke @4fbd3d36d5 ; n°97+98 kollision-gehalten-woche @621393fd8e ; n°178 schaden-handfahrt (migration 20261121051500) ; n°189 tank-kollision-text @b6613f61e8 (en retour : tt() perdu) | m8/nuit-erinnern-eskalation-1121 ; m8/nuit-disposition-datum-1121 ; m8/nuit-disposition-datum-stat-1121 ; m8/nuit-css-lohn-feiertage-1121 ; m8/nuit-fz-abzug-glocke-1121 ; m8/nuit-kollision-gehalten-woche-1121 ; m8/nuit-schaden-handfahrt-1121 ; m8/nuit-tank-kollision-text-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 211 | [constat] dates ISO restantes : Lohn-Monat › Feiertage « 2026-01-01 » (Lohn → M3) ; Statistik wirtschaft.js l.140 ; cloches UnterkunftUebersicht l.427/455 (4y83) | — | RENDU F3 : m8/nuit-datum-iso-211-1121 @d02257f346 → revue CTRL, train ; hors Lohn d02257f346 ; Lohn d0bc8b99cb OUI M3 de POSE (x0xh) → v8 |
| 212 | [lot] n°158 suite : même motif (geste qui attend sa cloche) dans unterkunft/aufenthaltEntfernen.js l.44/50, elPrime.js l.152, kautionSchluessel.js l.83 (f19u) | m8/nuit-uk-glocke-hintergrund-reste-1121 (en cours F3) | RENDU F3 : m8/nuit-retrait-attend-envoi-v8f4-1121 @0298197b5c → revue CTRL, train |
| 216 | [lot] tête HN4 m8/nuit-hotfix-n4-1121 @3720330fb7 sur HN3 : n°152, 157 ×2, 206, 158 (2/3, 3/3), 208, 207 ; chaîne/portes/build/banc 0 (c0z1) | m8/nuit-hotfix-n4-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 217 | [lot] HN3 : 2 défauts trouvés par la suite et corrigés par M6 — n°107 générateur de la coque MA (ce457965d8, CTRL CONFORME) ; n°81 chargeGlocke hors motif n142 ⑨ (bf72681b35) ; tête de pose HN3 = bf72681b35 | m6/hn3-fix-1121 | EN PROD 09:37:52Z avec HN5 726322de76 (index-DEtoqbm8.js ; clés neuves AUS) ; +5 à 09:43Z |
| 218 | [lot] HN5 = HN3 fixé + HN4 + n°63, 27, 6, 16, 101 (ordre vitesse du propriétaire 06:01Z ; CTRL + M3 OUI) | m6/hn5-fix-1121 @726322de76 | EN PROD 09:37:52Z ; +5 VERT 09:43Z ; cmp CTRL IDENTIQUE 09:45Z — HN5 CLOS |
| 222 | [lot] CONF2-1 (b) : trou PROUVÉ — deux réponses hors ligne dans le même onglet, la 2e (gardée) n'est pas notée ; rangée effacée → les deux confirmations sous l'ancienne position (5lfh) | m8/nuit-conf2-1b-1121 @bc94fc0be0 | OUI M3 de POSE (DECISIONS-36 B, 09:49Z) ; pile des seuls (72/96/193 puis 97/98 après CONF2-1 ; 201/222 AVEC CONF2-1 ; 102/221 clés AUS, allumage G3 ; 190 clé AUS) |
| 223 | [lot] css-sombre-ln-rechnung : « Einsatzzeitraum lt. Rechnung » lisible en sombre (RechnungAbgleich.jsx l.311) | m8/nuit-css-sombre-ln-rechnung-1121 @9c4c7bee03 | RENDU (css-mobile rvdp) ; train suivant |
| 224 | [lot] fg-fahrer-abgeloest-glocke : « du fährst nicht mehr » de nouveau non lue au 2e remplacement du même conducteur (seit) | m8/nuit-fg-fahrer-abgeloest-glocke-1121 @c65b5babd3 | RENDU F3 attendu (pas de message à M6 encore) ; exception b1da8c6f27 (= c65b5babd3 + fusion vide 726322) SIGNÉE M3 (g0z6) |
| 225 | [constat] css-m-schicht-kacheln à 1280 px : SAP-Nr. coupé (75 px pour 101,5 px), pas de remède propre à 3 tuiles (b756) | — | RENDU F3 : m8/nuit-css-mx-nums-1121 @fbb3aa1f83 (remplace le complément f3c4dbbee5 en prod) → revue CTRL, train styles ; rejeu F3 e323914b12 3/9 → 9/9 (xtmc) |
| 227 | [constat] M8.lohn hors lot : ist-abweichung:<case> jamais retirée ; checkin_korrigiert absent de la liste de push de notify (4rn5) | — | CLOS CTRL 11:04Z : fait en prod 10:57:33Z (1 698 retirées), +5 vert, 12 restent (2 cases ouvertes), carte inchangée |
| 228 | [lot] n°19 ANWESEN-1 PAS COMMENCÉ ; mesure n°19b (Sakra, state:anwesen) acquittée PAS COMMENCÉE — pour la relève 5 de M8.conf2 (zfiz) | m8/nuit-anwesen-1-1121 @e8ba9b34de | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 229 | [constat] ancienne relève planung (jamais au bus) : sur conf2-rouges « la chaîne de remplacement fusionne la semaine du serveur » ; « state:wa_ohne n'est pas renuméroté » (pkrr) | — | ÉTAGE v8f4 7392f2e81d CONFORME CTRL (46i0, banc de fond 1160 fichiers). |
| 230 | [lot] HN6 annoncé par F3 : pile de rejeu n°91, 178, 179, tank, conditions n°192, ln-rechnung, checkin, DURCH-1+64, 202, 203, 105, 183, 212, mesure n°145 (7vv9) | m8/nuit-hotfix-n6-1121 @e88a0cad63 | REMPLACÉE par la tête unique HN6+7 n67 (n°293) |
| 233 | [constat] la Kollision de la 2e réponse ne sort que si la session n'a rien écrit en ligne sur state:conf2 (cmhw 6, ukqc) | — | RENDU F3 : m8/nuit-memversion-garee-1121 @b2988e615d → revue CTRL, train |
| 234 | [constat] la cloche du Mitarbeiter (App.jsx:19882-19890) n'écrit aucune ligne de chat, même en ligne (ukqc) | — | OUI M3 17:45Z (G2, pas de paie) ; étage 5d9c35ce5f CONFORME CTRL. Allumage G2 + R9 d'affichage après la pose v8f. |
| 235 | [constat] planTor « an » avec clé déplacée : non couvert par les bancs n°96/n°97 (w7jc, v1ev) | — | RENDU F3 : m8/nuit-conf2-schichtkey-1121 @ddb5f095ac → revue CTRL, train |
| 237 | [constat] DURCH-1 : Zeiterfassung (zeitbefund/repository.js l.663) et istSchritte n'envoient pas d'empreinte (6qtd) | — | EXCEPTION M3 heyl 00:55Z : REMPLACÉE par la version déjà en prod 71d1beb295 (CTRL 6opd + M8 27ku confirment) ; jamais à poser |
| 238 | [constat] lohn/fuhrparkAbzug.js l.37-38 attend encore ses cloches (dx1p) | — | POSÉE EN PROD 18:03:52Z (GO CTRL ; +5 n°237 vert cité) : base relue 1046 363223c41c37 → 1047 2dbd9af4561e = carte CTRL ; staging 18:03:42Z. TSV carte-prod-1803Z. +5 à 18:08:53Z. |
| 239 | [constat] koord_t1_urteil prend gesetztVon comme donneur sans vérifier que c'est un profil ; sous e18_01 scharf, le LN-Management ne peut plus prüfen (c4aq, c659) | m8/nuit-e18-01-garde-geber-1121 @6e89d0ae23 (migration 20261121070000) | CORRIGÉ EN PROD 08:58:50Z par n°277 (migration e18_01) ; +5 à 09:04Z |
| 241 | [constat] n°194 qm-freigabe : limite « un retrait double un envoi lent » à vérifier (remède 60 s posé pour fg et n°91 seulement) (xi7s C) | — | RENDU F3 : m8/nuit-qm-freigabe-sperre-1121 @c0b9c5d51b → revue CTRL, train |
| 242 | [constat] dates ISO hors n°211 : unterkunft/repository.js l.1326/1356/2234, statistik/repository.js l.479/555 (d7xz, 7meg) | — | REJOUÉ F3 4kls : 4/12 → 12/12 ; relecture M3 ; revue CTRL ; train |
| 261 | [mesure] css-desktop pas encore lu : vues d'impression, 3e niveau hors Wochenplan, QM/Statistiker/Fahrgemeinschaft (u34b) | — | RENDU F3 : m8/nuit-css-d-druck-tabellen-1121 @9106b0252e → revue CTRL, train |
| 266 | [lot] ks-anfrage-revision-glocke : « Deine Kraftstoff-Anfrage wird erneut geprüft » re-sonne à la 2e réouverture au même motif (seit), repository.js 1+/1−, sans clé | m8/nuit-ks-anfrage-revision-glocke-1121 @949bb213a3 | DANS HN6+7 910f842c21 (merge-base --is-ancestor vérifié par M6 11:2xZ ; F3 g720) |
| 267 | [lot] ks-anfrage-glocke-weg : nuit 21.11 · Kraftstoff : la demande tranchée (annehmen / ablehnen) quitte la cloche « Neue Kraftstoff-Anfrage » du Manager — derrière le Schal | m8/nuit-ks-anfrage-glocke-weg-1121 @28cd6d2e07 | DANS HN6+7 910f842c21 (merge-base --is-ancestor vérifié par M6 11:2xZ ; F3 g720) |
| 269 | [lot] dc-protokoll-widerrufen : un Übergabe-Protokoll révoqué porte « · widerrufen » dans son nom (texte seul) | m8/nuit-dc-protokoll-widerrufen-1121 @7227a6be43 | DANS HN6+7 910f842c21 (merge-base --is-ancestor vérifié par M6 11:2xZ ; F3 g720) |
| 270 | [lot] leiste-fahrten-name : une saisie retenue des Fahrten se nomme « Fahrten » au lieu de state:fahrge… (Leiste / Diagnose) | m8/nuit-leiste-fahrten-name-1121 @04434acf22 | DANS HN6+7 910f842c21 (merge-base --is-ancestor vérifié par M6 11:2xZ ; F3 g720) |
| 271 | [lot] tête HN5 de F3 (avant remède M6), lot « hotfix-n5 » | m8/nuit-hotfix-n5-1121 @a40ebf91e2 | remplacée par m6/hn5-fix-1121 (n°218) — son contenu EN PROD 09:37:52Z |
| 272 | [lot] css-d-akte-probe-hover : css-d-akte-probe-hover : « Audit-Probe » survolé garde son encre foncée sur l'or (styles.js l. 16293, 1+/1−, 21440 lignes) | m8/nuit-css-d-akte-probe-hover-1121 @b8e97594bd | DANS HN6+7 910f842c21 (merge-base --is-ancestor vérifié par M6 11:2xZ ; F3 g720) |
| 274 | [lot] css-d-survol : contraste au survol, CSS desktop, non paie (F3 kiu5, OUI M3 0euj) | m8/nuit-css-d-survol-1121 @ed7175eb3f | dans HN6+7 tête finale 3314e4cae4 (suite en cours) |
| 275 | [lot] css-d-ckl-wer : contraste, CSS desktop, non paie (F3 kiu5, OUI M3 0euj) | m8/nuit-css-d-ckl-wer-1121 @9551629c70 | dans HN6+7 tête finale 3314e4cae4 (suite en cours) |
| 276 | [lot] banc ln-glocken-tabellen-pglite (absente de FILE, signalée F3 kiu5) | m8/nuit-ln-glocken-tabellen-pglite-1121 @11af53a786 | dans HN6+7 tête finale 3314e4cae4 (suite en cours) |
| 277 | [lot] lot e18-01 : garde-geber (koord_t1_geber + koord_t1_urteil), remède du n°239 | m8/nuit-e18-01-garde-geber-1121 @6e89d0ae23 | EN PROD 08:58:50Z ; +5 VERT 09:03:29Z (0 × 42501, md5 39d26b208f5a) ; cmp CTRL demandé ; puis n°180 (voie B, carte CTRL) |
| 278 | [lot] gehalten-woche-glocke (planung r7) | m8/nuit-gehalten-woche-glocke-1121 @a644c0640b | CORRIGÉ : m8/nuit-gehalten-solde-max-1121 @1ba623624d (borne nommée, 2+/2−, szenario.28 34/34, OUI M3 tient ax5v) empilé → pile v8f4 b0e523d5f0 (patch-id = lot, n°256=0). |
| 279 | [lot] sakra-anwesen-mesure (n°19b, Sakra state:anwesen) | m8/nuit-sakra-anwesen-mesure-1121 @ba967cd769 (migration 20261121070100) | OUI M3 pose (pile des seuls) ; tête sur HN5 réparé |
| 282 | [lot] Lohn-Monat « ‹ › Heute » survol 2,36:1 (LohnkostenAblage.jsx l.42), DEMANDE 0x5b | m8/nuit-css-d-lohn-monat-survol-1121 @a91c332ce5 | dans HN6+7 tête finale 3314e4cae4 (suite en cours) |
| 284 | [recensement] ANCIENS d'avant la nuit : 314 têtes HORS PROD avec effet (53 paie/Bestätigung, 33 temps, 228 autres) ; T44/T45 : seul vrai reste P54c (paie) + T44.3-5 illisibles (paie) | travail/M6/RECENSEMENT/README.md | RENDU F3 : m8/nuit-r10-t05-nachmeldung-1121 @d830e072f4 → revue CTRL, train ; R10 n°6 d830e072f4 RÉÉCRIT (clé neuve zeit:ist_bestreiten_1121 AUS) — OUI M3 de POSE (g0z6) ; avant allumage : comparer par maId (pas par nom) ; R10 n°6 EMPILÉ en pile B3 étage ed32c2f814 (pur, = lot sur 726322) |
| 287 | [lot] tête de pose n°10 vw17 = HN5 réparé + lot (F3, M3 1mxf) | m8/nuit-pose-vw17-1121 @1653a228ba | pile v2 CONFORME (CTRL l475), builds d'étage valables (CO5duVrL / Dd7vnnwS / BTvljPbd) ; e2 = suite entière sur cd7b2b8cd9 après HN6+7 |
| 288 | [lot] tête de pose n°22 homonym = HN5 réparé + lot | m8/nuit-pose-homonym-1121 @79757d4384 | pile v2 CONFORME (CTRL l475), builds d'étage valables (CO5duVrL / Dd7vnnwS / BTvljPbd) ; e2 = suite entière sur cd7b2b8cd9 après HN6+7 |
| 289 | [lot] tête de pose CONF2-1 (b) = HN5 réparé + lot | m8/nuit-pose-conf2-1b-1121 @71e6a5a9a0 (sur 0d7d3389d3) | RENDU F3 : m8/nuit-pose-conf2-1b-f29-1121 @a90aad18b4 → revue CTRL, train |
| 293 | [lot] tête HN6+7 en UNE (M3 p7eb) — en cours chez F3 | m8/nuit-hotfix-n67-1121 @b62be1f409 | CLOS — EN PROD 12:25:44Z (HN6+7 910f842c21, index-BsUQu3s-) : cmp CTRL IDENTIQUE ; +5 12:31Z VERT ; cmp paie M3 CONFORME sur preuves (h00o : aucun fichier de calcul paie/temps touché, carte inchangée) ; controle-prod F3 (fq5n) : 130 en prod, 0 clé éteinte, 5 hors plan tous prévus en v8 |
| 294 | [lot] remède storage-miroir-mesure-matrice : textes attendus l.312-320 (n°203 buero-fehlertext), rufe/codes inchangés (CTRL 01lh, M3 60pv) | m8/nuit-storage-miroir-texte-1121 @4fc24b5237 | dans HN6+7 tête finale 3314e4cae4 (suite en cours) |
| 295 | [info] lot cles-g2-1121 : G2a voie B, 4 clés (n°116/124/125/132) — staging an 09:06:27Z ; R9 staging F3 sur HN5 ; carte CTRL 1037 9387880fb974 | — | EN PROD 09:45:44Z (1037 9387880fb974) ; +5 à 09:51Z |
| 303 | [lot] banc n°34 lohnkosten (paramètre inutilisé retiré, eslint 0) | m8/nuit-n34-lohnkosten-banc-1121 @9b3cc6a9bc | controle-prod 10:2xZ : OUBLIÉE (dans aucune tête du plan F3) → F3 l'inscrit au train des bancs (n°34 ABSORBÉ, banc neuf 2/2) |
| 304 | [lot] R5 (ancien P1 n°29) : bancs qcm-los-b2 rejoués sur la prod — ABSORBÉ derrière les clés de prod (bancs seuls) | m8/nuit-r05-qcm-los-b2-1121 @9f74fc5a75 | train des bancs |
| 306 | [lot] druck-hell : imprimer depuis le thème sombre pose le thème clair le temps de l'impression (sichtbarDruck.js) | m8/nuit-druck-hell-1121 @d14f8873ff | DOUBLON de n°299 (même branche druck-hell) — suivi en n°299 |
| 307 | [lot] R11 (ancien n°28) : banc qcm-los-a1 rejoué sur la prod — K0304.11b et A4 ABSORBÉS, A7 tranché à l'inverse (banc seul) | m8/nuit-r11-qcm-los-a1-1121 @1fd7551e11 (R11 REFUSÉ) | train des bancs |
| 308 | [lot] n301 écran Tausch : 403 → texte « nicht verfügbar … Büro » (G2, clé AUS, M3 rh87) | lot n301 (F3) | RENDU F3 : m8/nuit-tausch-403-text-1121 @36069b731b → revue CTRL, train |
| 310 | [lot] css-d-206-nummer : numéro de tuile coupé (SAP-Nr., Share-ID à 1280) lisible par son title ; mise en page inchangée (OUI M3 xcf4) | m8/nuit-css-d-206-nummer-1121 @1df28241ea | RENDU F3 ; train styles (après HN6+7) |
| 312 | [lot] PILE DES SEULS v2 (REMPLACE m6/pile-seuls-1121 @619f624f96) : HN6+7 3314e4cae4 → homonym dcb0bcb166 → vw17 7e11869de4 → n°190 cd7b2b8cd9 | m6/pile-seuls-v2-1121 @cd7b2b8cd9 | PILE v8c @cb8ad7cb82 + chaîne b6e2fc130d (banc LAUF-4 320/320). Suite COMPLÈTE : T1 M6 EXIT 0 (1132 ok / RENDU F3 : m8/nuit-p056-anker-1121 @1a6c0e4872 → revue CTRL, train / Étage 27 p056 1a6c0e4872 → tête m6/pile-v8d-1121 @08be4352e2 (b6e2 + ETAT-CIBLE.json + p056) ; e1 CTRL demandé. Étage 28 w3-pm : forme ADMISE CTRL, F3 attendu. / p056 : OUI M3 (hn6w) ; F3 : LAUF-4 ne lit pas ETAT-CIBLE (pas de régénération pour 26) ; point fixe chaîne sur v8d+27 en cours chez F3. / e1 CTRL étage 27 CONFORME (morsure p056 1/18 → 18/18). / CLOSE : v8f4 816b6d8e4c EN PROD 22:35:09Z ; cmp CTRL IDENTIQUE ; +5 VERT 22:40Z ; M3 FERMÉE côté paie 22:45Z (586 f, 5191 ✓) ; M8 controle-prod : n°256 absent, 242 branches en prod, 1 OUBLIÉE = n°148 (déjà dans v8g) |
| 316 | [groupe] G4 : 8 clés neuves de la nuit, code en prod depuis HN5, dans aucun groupe (bestaetigung:erinnern_glocke_1121, fahrgemeinschaft:vorschlag_glocke_weg_1121, kraftstoff:chat_zuruecknehmen_knopf_1121, ln:entfernen_reihenfolge_1121, material:charge_glocke_1121, planung:ersetzt_hinweis_1121, qm:erklaerung_glocke_faellt_1121, zeitbefund:qualifiziert_glocke_1121) | travail/M8/NUIT-1121/G4-PREUVES.md | ACCORD DU PROPRIÉTAIRE 13:5xZ. G4a EN PROD (n°401) ; qm EN PROD CLOS (n°402). G4b : R9 ersetzt_hinweis PASS C4/C9 (CTRL) ; R9 entfernen_reihenfolge AVEC EFFET au staging par l'app (OUI CTRL voie a, conditions : R9 Testperson + PDF test seuls, relevés md5/version avant/après, aucune notification vers une vraie personne sinon STOP, nettoyage par l'app) — fixtures demandées à F3 (f2ux) → carte G4b 1045 dbb8cd9cf19f recalculée par CTRL. G4c et erinnern/qualifiziert : R9 avec effet, même règle. / R9-CHEMINS-G4 (F3 eyb7) reçu ; ordre M3 91p4 : qualifiziert → erinnern → entfernen (hors ligne OUI staging, orphelin noté) → chat_zuruecknehmen (demande Tank TEST minimale, reste au staging). Pré-contrôle notifications staging (lecture, sans nom) : push_subscriptions 0 ; 56 comptes dont 15 sur domaines réels ; les 3 comptes Dispo actifs (chefin, einsatzleiter, master) ont des adresses réelles → OUI CTRL demandé avant tout R9. / OUI CTRL R9 qualifiziert sous 5 conditions (triggers notifications = dépôt ✓ 15:11Z ; test seulement ; retrait A pour les 3 Dispo, 0 cloche ouverte ; nettoyage app + md5/version ; carte staging aller-retour). Lancement après relecture CTRL de la section. / qualifiziert_glocke EN PROD 16:37:22Z (VOIE A CTRL 0prk : banc TABLES PGlite 12/12, morsure 7/12 ; R9 (b) arrêté, NON b1 CTRL+M3) : staging 1033 856c31746398 ; prod 1044 → 1045 f8f6546dc566 = carte CTRL ; OUI M3 wsuy. +5 16:42Z. Incident au_fehlt : noté, pas de contact (M3 j28s) ; règle neuve : pas de lecture Verwaltung admin au staging pendant un R9. Reste G4 : erinnern (voie A possible, CTRL), entfernen, chat_zuruecknehmen. |
| 401 | [clé] G4a : fahrgemeinschaft:vorschlag_glocke_weg_1121 + material:charge_glocke_1121 (accord propriétaire 13:5xZ, GO CTRL ot6h) | — (prod read_from) | EN PROD 13:59:05Z, carte 1041 39aa201fdfd9 → 1043 7367131fb619 ; +5 VERT 14:04Z ; cmp CTRL IDENTIQUE (2af4) |
| 402 | [clé] qm:erklaerung_glocke_faellt_1121 (accord propriétaire, GO CTRL je2u/2af4) | — (prod read_from) | EN PROD 14:09:07Z → 1044 e98cf09d45f7 ; +5 VERT 14:14:12Z ; cmp IDENTIQUE ; CLOS (CTRL) |
| 437 | (lot bus n437) HOTFIX propriétaire 22:00 Berlin : LN onglet Sakra-Kanal renvoie au Team (le fil est dans Team depuis le 13.11) | m6/hotfix-sakra-team-1121 (base prod adf5082f8f) | CLOSE : en prod 22:35:09Z dans v8f4 816b6d8e4c ; +5 VERT |
| 439 | (lot bus hotfix-1121) HOTFIX propriétaire (22:22 Berlin, via M8) : Stammdaten « Schreibrechte » vide au téléphone → cartes sous 620 px | m8/nuit-schreibrechte-karten-1121 @e1798eee0d (0ebe0671c9 remplacé : rouge agenten-bauB) | EN PROD 00:28:07Z dans v8g 71d1beb295 ; cmp CTRL IDENTIQUE ; +5 VERT 00:33Z |

## Décidé · lot à faire (26)

| n° | sujet | branche | état |
|---|---|---|---|
| 66 | storage miroir — MESURÉ @665fdf929d (2brv, 41/41) : 13 refus nommés sains ; 6 chutes silencieuses (fuelreq, sonstige_antraege, porte par entrée) ; pas de file fantôme sur un poste MA connecté | (ii) mesure des 3 portes fuelreq sur écran périmé → relève Fuhrpark ; (iii) carte large plus tard | (c) sonstige_antraege sous carte large (Projektierung 10:49Z) : 28/28 identiques ; 2 chutes muettes inchangées (entrée d'un autre, checkins ajout seul) ; candidat réel NON MESURÉ : tauschKollegeAntwort sur écran périmé → M6 TRANCHE : banc « sonstige-portes-mesure » (portes MA × 3 voies × écran périmé, carte large figée) écrit par F3 ; lot d'app seulement si tauschKollegeAntwort rougit |
| 109 | doublon probable d une fiche Mitarbeiter (mesure homonymes : 1 nom, 2 fiches) | constat | DÉCIDÉ 5A : le propriétaire vérifie et corrige lui-même |
| 110 | regard sur un profil Mitarbeiter à 390 px EN PROD (suite de n°33, demandé par CTRL) | — | DÉCIDÉ 12B : le propriétaire donne un compte de test (variables d environnement, nouvelle session), lecture seule |
| 111 | questions de F3 : cibles tactiles 44 px (maison) ou 48 px (nuit) ? ; toute la Disposition lit state:projekte : voulu ? | — | DÉCIDÉ 1A 44 px ; 2A voulu, on laisse |
| 113 | smart_konto 409 (d avant la nuit) | — | ABSORBÉ : migration 432560 par 0924781959 (F3 h84u, 76/76 verts) |
| 115 | teamleiter_lesen (d avant la nuit) | — | ABSORBÉ (fuhrpark 1j58, F3 9hqo). |
| 161 | [constat] Kraftstoff Leitstand 390 px : « Verlauf (1) ▾ » cible 24 px ; infobulle de la puce illisible au doigt (j0oa) | — | RENDU css-mobile 7d690fc074 (F3 9hqo) → plan v8f. |
| 168 | [condition] avant d allumer bestaetigung:plan_tor_1121 : dire au propriétaire le prix (cas mêlés = ancienne clé) et la fenêtre « copie KV en retard » (kb1r, qeuw) | — | DÉCIDÉ 14A : allumer après OUI M3 et conditions cupy |
| 174 | [question] au propriétaire : les agents peuvent-ils faire des écritures d essai au staging ? (5egx, zjb0) | — | F3 refuse sans ordre direct du propriétaire, pas de compte de test (xsiq) ; R9 M6 bloqué (login = UPDATE auth.users, interdit) → voie A ; 12B : compte de test par variables d'environnement, à fournir par le propriétaire |
| 179 | [question] Schaden d un jour passé quand le mois est clos (monatsWache) (fuhrpark/CIRCUITS NOTES n°1) | — | RENDU @8c0af790ac (xbvm), empilé sur n°178 ; question : avertissement aussi pour le mois courant clos, ou « jour passé » seul ? ; suit le n°178 ; avertissement « jour passé quand le mois est clos » seul, tranché F3 (g720) |
| 181 | [question] « zurücknehmen » efface toute l entrée de semaine du Mitarbeiter, refus compris : encore voulu ? (planung/CIRCUITS) | — | F3 0lrh 10:05Z : lot OUI CODER lancé chez material (138/139/148/181 sur tête CONF2-1b d7fd95c631) ; revue CTRL due avant pose (338256d4cb) ; OUI M3 de pose (r852) ; EMPILÉ en pile B3 étage 7f49174 ; CTRL CODE CONFORME (otu4) ; pose via pile B4/B5 + suite complète ; clé G3 seule (OUI M3, R9, carte) |
| 231 | [lot] « Ganze Woche bestätigen » gardée : cloche vers la Disposition jamais émise (bestaetigung/repository.js l.400, une ligne comme le n°96) (v1ev, ukqc, y7x7) | à coder F3 | DOUBLON du n°278 (même clé bestaetigung:gehalten_woche_glocke_1121, même ligne repository.js:401) — fondu dans n°278 m8/nuit-gehalten-woche-glocke-1121 @a644c0640b (ASM v5jg 11:10Z) |
| 232 | [lot] bettGlocke.js l.24 : un imHintergrund par retrait — les jumeaux « Bett doppelt » restent posés (o5la, 3a06) | à coder F3 | → projektierung m8/nuit-bett-glocke-jumeaux-1121 (clé AUS), rendu 12:45Z |
| 291 | [décision] propriétaire 08:58Z : anciens (314 têtes hors prod) = PAIE D'ABORD avec M3 (53 paie/Bestätigung, puis 33 temps ; P54c en tête), le reste après la nuit | travail/M6/RECENSEMENT/README.md | R1-R12 en réécriture chez F3 (OUI M3 rcq0) ; 24 non paie en mesure |
| 299 | [lot] druck-hell : impression depuis le thème sombre — un seul bloc @media print qui remet les jetons du thème clair ; banc print des 66 vues ≥ 4,5:1 (M3 m1j7, tranché sans question) | — (à coder, F3 css-desktop) | F3 lgw7 : remède beforeprint/afterprint (sichtbarDruck.js), 58/67 → 67/67 ; M3 azmd 10:11Z TRANCHE : ACCEPTÉ SANS CLÉ ; conditions : témoin retour au sombre gardé, rendu au focus/visibilitychange si afterprint manque, limite PDF headless au RENDU ; tête après HN6+7 avec n°190/206 ; revue CTRL |
| 300 | [lot] n°206 à 1280 px : numéro coupé sous l'icône kopieren — réserver la place, ellipsis + title ; banc 1280 et 375 (M3 m1j7) | — (à coder, F3) | OUI M3 ; prochaine tête après HN6+7, revue CTRL |
| 441 | (lot bus n441) [banc] bombe de date : vws-zeile-2-aus (n°114) rouge partout depuis 00:00Z 22.11 (DatumFeld peint la date du jour, md5 figé le 21.11) — prod comprise, sans lien avec v8g | m8/nuit-vws-bombe-date-1122 (à faire) | (lot bus n441) EN PROD 02:21:41Z (v8h) — FERMÉE |
| 446 | [décision] hf3b (migration 20261120150000, retirer lohn au bureau) : branches m6/hf3b-cand1-1120 @cc926873a5 et m6/hf-kontingent-el-1120 @fa2afa8688 | — | (lot bus n446) EXCEPTION M3 diii « NE JAMAIS POSER » : refus du propriétaire 20.11 14:23Z, voie A hf3c 160000 en prod |
| 447 | [constat] 4 candidats de hotfix du 20.11 hors prod : m6/hf-1120-hotfix-cand @a956297e0b, -cand2 @1254c91e98, -cand3 @47db538732, m6/hf-vws-zeile-1120 @8b87b56c65 (conflit avec 71d1, M8 : 76/90, 76/90, 121/136, 52/66 lignes en prod) | — | (lot bus n447) EXCEPTION M3 wcmu 02:23Z : REMPLACÉES par la prod 71d1 (forme n°114 approuvée et allumée) ; NE PAS poser (reviendrait en arrière sur la paie) |
| 449 | [constat] contrôle M8 élargi à 96 h (hxs7) : 50 branches hors prod sans exception (18–19.11) — A 22 probablement remplacées (≥ 96 %), B 9 bancs/docs seuls, C ~19 presque absentes de la prod (homonym-server/-lesen, istH-monatview, oublis-41-42, oublis-ob01, lenteur, p17-festsatz, lohn-ist-schritte-recht, rollen-inventar-proj, eslint-central, r9-reserven) ; tableau travail/M8/NUIT-1121/controle/OUBLIEES-96H-0240Z.tsv | — | (lot bus n449) TRI M6 fait 02:58Z (travail/M6/NUIT-1121/TRI-449-C-B.md) : 6 OUBLIS → n°450 à 454 + p17 (exception inerte) ; le reste REMPLACÉ/ABANDONNÉ, exception M3 à écrire ; groupe A (22) : 8 lohn exceptés, 14 à confirmer |
| 451 | [constat] OUBLI n°449-4 PAIE : ob01-appjsx-2, partie u-app3-c — garde « abgerechnet » en mois clos (lohn:toggleab_garde_1119), id de la bonne fiche (App.jsx:16451 maByName… |  | m6/hf-oublis-ob01-appjsx-2-1119 / PAIE, app / (lot bus n451) EXCEPTION M3 « inerte » s3r0 (clés toggleab_garde + material_woche_verbrauch AUS) ; -1 remplacée par -2 (0f1s) ; aucun allumage sans recalage ; App.jsx:16451 maByName /  / name = risque latent ancien, recalage avec la garde sous AUS après v8j |
| 452 | [constat] OUBLI n°449-1 PAIE : homonym-lesen-2 + homonym-server-2 (lecture par maId des semaines conf/conf2 + migration 20261119200000) ; clé ma:homonym_kein_namensrueckfall AUS ; ordre propriétaire 20.11 06:47Z « allumer après cand5 » (DECISIONS:1485) jamais exécuté | m6/hf-homonym-lesen-2-1119 + m6/hf-homonym-server-2-1119 | (lot bus n452) v8k : agent M8 recale sur 3208, sous AUS (m8/nuit-homonym-v8k-1122, rien poussé) ; migration 20261119200000 jamais posée → NOM NEUF daté après 3208, chaque fonction depuis sa dernière définition prod + delta homonym seul ; OUI M3 méthode 5nei : tableau des 15 fonctions (pg_get_functiondef prod LECTURE SEULE à faire par M6/CTRL), banc PGlite AUS = prod, cmp-paie staging AUS IDENTIQUE, migration inverse testée au staging ; CTRL qn2x : bancs de migration w2/m02, rollen-inventar-wache, c-eventlog, t12-etat-cible, heritage |
| 453 | [constat] OUBLI n°449-5 : hf-lenteur-2-7-b, lots de vitesse 2 à 7 (5 clés perf AUS) ; CONFORME retiré (rf9b) | m6/hf-lenteur-2-7-b-1119 | (lot bus n453) EXCEPTION M3 « inerte » (rn1l) ; aucun allumage sans recalage |
| 458 | [info] branche du n°450 | m6/pile-v8j-1122 @e965b1bc21 | voir n°450 |
| 459 | [constat] TROU CLÉS (M8 qgrt 04:23Z) : 65 clés neuves _1121 lues par le code servi 3208, ABSENTES de la carte prod 1050 (AUS sans exception écrite) — 58 hors paie, 7 paie/temps ; ordre propriétaire 17.11 « tous les interrupteurs allumés » non tenu pour elles ; contrôles M8 v8g/v8h sans carte (corrigé) | — | (lot bus n459) TRI rendu ; 11 AUS voulus + gehalten_verlauf INERTE exceptés ; 25 PLANIFIÉES M3 ; 25 PLANIFIÉE M6/CTRL + 4 À TRANCHER (CTRL juge) ; clé 1 waechter : preuve (d) M8 CONFORME (CTRL qn2x, M3 w3bd) ; conséquence acceptée : rappels AU seulement si un profil qui écrit ouvre Abwesenheiten → conditions M3 (a) compte +24 h des Krank sans AU sans cloche (M6, contrôlé CTRL), (b) phrase au bilan du propriétaire ; reste : volet silence r9-buero staging, pg_proc, err24, cmp-paie, carte CTRL, OUI carte M3, GO CTRL ; après v8j + son +5 |
| 460 | [info] branche du n°457 | m8/nuit-sakra-heute-1122 @62006825d6 | voir n°457 |

## Rendu · prochain train (11)

| n° | sujet | branche | état |
|---|---|---|---|
| 94 | Schwarzes Brett : « gelesen & verstanden » écrit mais pas compté si les horloges divergent (2g91, banc rouge au bus) | (a) REFUSÉE (fausse heure sur une attestation) ; (b) signer la version : hors nuit, au propriétaire | RENDU F3 : m8/nuit-brett-version-signiert-1121 @645ae5452d → revue CTRL, train |
| 163 | [constat] eslint hérités à nommer : LnZeitraumEinstellung.jsx:22, ProfilMaquette.jsx:26, fahrgemeinschaft/repository.js:108 (poor, izyx, t318) | — | RENDU F3 : m8/nuit-eslint-reste-1121 @c556d5f3e3 (n°163 + n°243, eslint hérités à 0, aucun comportement) → revue CTRL, train |
| 243 | [constat] banc n°204 : « /* global Buffer */ » refusé par eslint (no-redeclare) (ocn5, kyrj) | — | dans m8/nuit-eslint-reste-1121 @c556d5f3e3 (n°163) |
| 322 | [lot] n°181 : Bestätigung zurücknehmen retire la confirmation, le refus RESTE dans la semaine — clé neuve bestaetigung:zuruecknehmen_refus_bleibt_112 | m8/nuit-zuruecknehmen-verlauf-1121 @2e37dda121 (= 338256d4cb + fusion CONF2-1(b)) | REJOUÉ F3 ouns : 82/82 sur la tête |
| 391 | [lot] outil cmp-paie-nov (lecture seule, chiffres seuls) — obligatoire pour les allumages G3 et la clôture de novembre (M3 01qd) | m8/nuit-cmp-paie-outil-1121 | OUTIL PROUVÉ (CTRL 14:4xZ) : témoin prod DIFFÉRENT. Protocole G3 par clé : 1. cmp prod lecture seule carte du moment --apres-an <clé> (+ --abzuege si retenue) ; 2. OUI M3 ; 3. carte + GO CTRL ; 4. UPDATE + +5. Aucun G3 Büro avant réponse M3 (Büro 0 prod / 2 staging). NOTE M6 : les clés G3 de n°17, n°114, n°237 n'ont leur code qu'APRÈS la pose v8c → leurs G3 suivent la pose v8c. CTRL : cmp de chaque G3 APRÈS la pose v8c, sur le sha v8c posé, carte du moment ; ni sur 910f ni avant le +5. |
| 438 | ORDRE propriétaire à M3 (21:10Z) : « un agent qui programme jusqu'à la fin Smart » — M3.smart sur m3/smart-fin-1121 (base pile v8f4), clés AUS, ni staging ni prod | m3/smart-fin-1121 | (lot bus n438) EN PROD 02:21:41Z (v8h 563ba21285) — FERMÉE : CTRL, M3 paie, M8 controle-prod ; les 8 clés smart AUS (allumages plus tard, une à une) |
| 443 | [banc] komm-lesen-seite-pglite ③ instable : faelligkeit.rest_minuten (horloge réelle) non neutralisé, décalé d'1 min entre lecture entière et paginée (suite-A v8h T2 ; 6/6 verts seuls sur v8h et 71d1) | à ouvrir par M8 | (pile v8i 3208db2310) EN PROD 04:13:43Z — FERMÉE (CTRL, M3, M8) |
| 445 | [constat] DÉFAUT EN PROD (contrôle M8 élargi) : sous planung:bestaetigte_schicht_schutz_1119 = an (relu M6 02:20Z), une Schicht confirmée puis retirée sans renvoi montre encore « offen » + Bestätigen/Ablehnen, « Dein Status », le compte de la semaine et « Nach der Schicht » à la MA ; lots M6 hf-entzogen-karte-1119/-2/-3 jamais posés (15/27 rouges sur 71d1, M8 uw5g) | m6/hf-entzogen-karte-3-1120 @9fbb96ed11 → recalage M8 m8/nuit-entzogen-karte-v8h-1122 | (pile v8i 3208db2310) EN PROD 04:13:43Z — FERMÉE : CLOSE CTRL 04:20Z, M3 (b)+(c) 04:19Z, M8 controle-prod 04:23Z (0 OUBLIÉE) |
| 450 | [constat] OUBLI n°449-3 : oublis-41-42-2 — sans clé : contraste du bouton or ma-gold, P75 MaPlan.upLn par lnPapier, ancre K7 krank-df ; sous clé : P101, G4, P36 | m6/hf-oublis-41-42-2-1119 | (lot bus n450) EMPILÉ v8j @77c114dcad ; CONFORME + OUI M3 ; suite T3 : 1 rouge RÉEL lauf4/leser-anker-poser ⑬ (ANKER-APP-A-POSER.md périmé par l'ancre K7 de n°450) → chaîne LAUF-4 en cours sur 77c1 (agent M6, wt-bisect), commit docs M6 + avance rapide de la pile |
| 454 | [constat] OUBLI n°449-6 : bancs de garde absents de la prod — t44-p90-umbenennen, t45-projektierung-rechte | m6/t44-p90-umbenennen-1119, m6/t45-projektierung-rechte-1119 | (lot bus n454) EMPILÉ v8j m6/pile-v8j-1122 @77c114dcad (avec n°457) ; e1 CTRL CONFORME sur e965, à refaire sur 77c1 ; suites reprises sur 77c1 |
| 457 | [lot] complément sakra_maid : maHeute/logic.js:87 binSakra = gleicherName et App.jsx:19917 istSakra(data,name) jugent au nom — sous AN, l'homonyme B voit encore « du bist Sakra », Präsenz, Profil · Sakra (preuve (d) M8 9ig6) ; à passer par sakraBinIch + maId sous ma:sakra_maid_1121 (AUS identique) | à coder par M8 | (lot bus n457) RENDU M8 w5dm @62006825d6 ; OUI M3 aj7m ; CONFORME CTRL cde1 (78 fichiers, 1187 tests, 0 rouge ; rien de visible en prod à la pose : clé absente de 1050) ; EMPILÉ v8j @77c114dcad (e1 CONFORME) ; suites sur 77c1 ; allumage des 3 clés ENSEMBLE = décision du propriétaire, après n°457 posé et recomptage des orphelines (CTRL 3kty, M3 aj7m) |

## Dans la pile v8g (en tests) (2)

| n° | sujet | branche | état |
|---|---|---|---|
| 148 | [constat] rôle Sakra jugé au nom (woche.js:1101, MaPlan.jsx, Plan.jsx) ; « LN fehlt » vise par le nom (ma/lnZiel.js:14, ln/logic.js:646) (7tyt) | — | (lot bus n148) EN PROD (v8g) ; clé AUS. Preuve (d) M8 9ig6 : plan + compteur CONFORMES au maId ; RENOMMÉE (a)/(b) garde le maId ; MAIS Heute + navigation jugent encore au nom → lot n°457 AVANT tout OUI carte (CTRL nkeg, M3 0yyo) ; cases sans maId au nom absent : 0 courante/future (comptage 02:39Z) |
| 440 | (lot bus n440) HOTFIX propriétaire (23:39 Berlin) : Wochenplan, faux « Überlappung » sur une ligne non « rund um die Uhr » (2 équipes aux mêmes heures) | m6/hotfix-deckung-rund-1121 (base prod 816b6d8e4c) | (lot bus n440) EN PROD 00:28:07Z dans v8g 71d1beb295 ; cmp CTRL IDENTIQUE ; +5 VERT 00:33Z ; attend M3 (b)+(c) |

## Train des bancs (5)

| n° | sujet | branche | état |
|---|---|---|---|
| 191 | [lot] fuelreq-portes-mesure @0307ae6ee0 (banc seul, 56/56, reav) | m8/nuit-fuelreq-portes-mesure-1121 | CTRL CONFORME (s2ki) banc seul 46/46 ; 9 cas « ÉCART » écran≠serveur = MESURE à décider (n°189) ; HN6 |
| 220 | [lot] bancs PGlite TABLES des clés G1 (preuve par clé, voie A ; lot accel) : m8/nuit-pruefung-glocke-tabellen-pglite-1121, m8/nuit-wiederhergestellt-tabellen-pglite-1121, puis les 8 autres | m8/nuit-*-tabellen-pglite-1121 (7 branches) | 9/10 poussés : m8/nuit-pruefung-glocke-tabellen-pglite-1121 @5f8d187f64, m8/nuit-wiederhergestellt-tabellen-pglite-1121 @c2b65525d3, m8/nuit-unterlage-erledigt-tabellen-pglite-1121 @cf363502bd (G1a) ; m8/nuit-chat-ruecknahme-tabellen-pglite-1121 @7f138af87c, m8/nuit-dispofaden-gelesen-tabellen-pglite-1121 @611a0da58d, m8/nuit-ma-ziel-unterkunft-tabellen-pglite-1121 @c8bc2662d4 (G1b) ; m8/nuit-nachtrag-glocken-tabellen-pglite-1121 @8f89202da0, m8/nuit-rueckgabe-pruefung-tabellen-pglite-1121 @18db2ca57e (G1c) ; G1a et G1b complets → je rejoue, puis UPDATE carte ; + m8/nuit-stat-alarm-tabellen-pglite-1121 @f2a2ae66d7 (G1c) → 10/10 |
| 240 | [constat] Befunde aufgabeVerknuepfen attend koordinationRepository.todoSpeichern (non lu) (qn8p, 3a06) | — | RENDU F3 : banc seul m8/nuit-befund-eine-glocke-1121 @4385ec33b2 VERT (1 seule cloche à la 1re liaison) → pas de lot ; banc → train des bancs |
| 309 | [lot] R4 (ancien n°33) : banc de la prod rétabli tel quel, porte déjà G1 sous lohn:nachweis_eigene_zeilen_1114, 6/6 → ABSORBÉ (banc seul) | m8/nuit-r04-r34-lohn-g1-1121 @64c5315eac | train des bancs |
| 408 | [lot] uk-03 : borne 120000 sur le test « constat » de uk-miroir-glocken-perf (banc seul, hors train ; policy déjà corrigée par 20261111421100, APPLIQUÉE en prod — lu 15:33:57Z) | m8/nuit-uk03-borne-1121 (à venir, projektierung) | uk-03 4f56dc888e CONFORME CTRL (9tl5), empilé en v8e @9380a64fc0. |

## À poser seul (13)

| n° | sujet | branche | état |
|---|---|---|---|
| 19 | ANWESEN-1 garde présence = occupant | à venir | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 64 | durchfuehrungRepository.setzen attend ses cloches (txqy constat 2) | à M3 | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 91 | fuhrpark-abzug-glocke : cloche Lohn « Lohnabzug prüfen » morte après retrait Fuhrpark ; gestes qui attendent leurs cloches (1cdl) | attend OUI M3 (paie) | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 96 | cloche vers la Disposition pour une réponse GARDÉE (Kollision) — ne part jamais aujourd hui (c6i5 b) | à F3 après CONF2-1, copie M3 | OUI M3 de POSE (DECISIONS-36 B, 09:49Z) ; pile des seuls (72/96/193 puis 97/98 après CONF2-1 ; 201/222 AVEC CONF2-1 ; 102/221 clés AUS, allumage G3 ; 190 clé AUS) |
| 98 | 5 textes d erreur du chemin de la réponse (fehlerKlartext : vouvoiement, « Kollision (mehrdeutig) », semaine_nom, « Bitte erneut speichern », « Speicher voll ») (c6i5 c) | à F3 | REFAIT m8/nuit-kollision-tt-1121 @9cb2c1337e (tt(err.message) kollisionGehalten.js:70 + banc « T: » 2/3 → 3/3) ; OUI M3 RÉTABLI (w9hq) ; EMPILÉ en haut : pile B5 m6/pile-b5-1121 @5a0c40f5c7 (sur migrations 31fc42679c, pur, étage = lot) ; revue CTRL de l'étage |
| 102 | lohn-abrechnung-glocke : cloche du bulletin supprimé + pastille « neu » (bulletin A/B, App.jsx l.13879 réservée) (ctmb) | rien codé | OUI M3 de POSE (DECISIONS-36 B, 09:49Z) ; pile des seuls (72/96/193 puis 97/98 après CONF2-1 ; 201/222 AVEC CONF2-1 ; 102/221 clés AUS, allumage G3 ; 190 clé AUS) |
| 193 | [lot] kollision-glocke : n°96 cloche Disposition, banc TABLES @7d9a848430 | m8/nuit-kollision-glocke-1121 | OUI M3 de POSE (DECISIONS-36 B, 09:49Z) ; pile des seuls (72/96/193 puis 97/98 après CONF2-1 ; 201/222 AVEC CONF2-1 ; 102/221 clés AUS, allumage G3 ; 190 clé AUS) |
| 197 | [lot] n°96 défaut (3) : solde de la cloche « bitte bestätigen » du Mitarbeiter quand la réponse est gardée (4w5b) | m8/nuit-gehalten-glocke-erledigt-1121 @c6094b13ae | EXCEPTION M3 heyl 00:55Z : REMPLACÉE par la version déjà en prod 71d1beb295 (CTRL 6opd + M8 27ku confirment) ; jamais à poser |
| 198 | [lot] n°96 défaut (4) : Verlauf « schreiben_fehlgeschlagen » sans ligne de succès (4w5b) | m8/nuit-gehalten-verlauf-1121 @b369bca85c | EXCEPTION M3 heyl 00:55Z : REMPLACÉE par la version déjà en prod 71d1beb295 (CTRL 6opd + M8 27ku confirment) ; jamais à poser |
| 201 | [lot] n°96 défaut (5) : réponse gardée non notée par ohneNetzMerken → deux réponses hors ligne sortent de la protection CONF2-1 (4w5b) | session conf2 F3 | OUI M3 de POSE (DECISIONS-36 B, 09:49Z) ; pile des seuls (72/96/193 puis 97/98 après CONF2-1 ; 201/222 AVEC CONF2-1 ; 102/221 clés AUS, allumage G3 ; 190 clé AUS) |
| 202 | [lot] n°145 : une reprise au lieu de trois sur 503/520 (postgrest-js), src/supabase.js l.60, clé neuve AUS (1a7s) | m8/nuit-lese-reprise-1121 @a2f1d1f1de | RENDU (ocn5) ; clé netz:lese_reprise_einmal_1121 AUS ; OUI M3 POSE (8w7l) ; SEUL ; ALLUMAGE : banc « Lesefehler Lohn » à écrire par M8 (9qhd, HN6 : lecture échouée de state:conf2/ist/anwesen/zeitbefunde → état visible sur Lohn-Monat) |
| 213 | [constat] M3 : le serveur ne rend au Sakra que SES lignes de state:anwesen ; le motif reconduit et la garde « Sakra hebt Qualifizierung nicht auf » de melden lisent une case vide (f19u, envoyé à M3 par F3) | — | OUI M3 (DECISIONS-36 A, mv4e 09:49Z) : n'attend plus M3 ; pile des seuls — tête = HN5 726322de76 + lot (F3), suite + build CTRL, pose une à une ; CONF2-1 en dernier |
| 221 | [lot] bulletins A : pastille « neu » sur la Lohnabrechnung, sous clé AUS (OUI M3 cupy pour coder) | m8/nuit-lohnabrechnung-neu-1121 | OUI M3 de POSE (DECISIONS-36 B, 09:49Z) ; pile des seuls (72/96/193 puis 97/98 après CONF2-1 ; 201/222 AVEC CONF2-1 ; 102/221 clés AUS, allumage G3 ; 190 clé AUS) ; tête m8/nuit-lohnabrechnung-neu-1121 @8c8661879a dans pile B4 étage 6ccc3c6c2a |

## Condition avant pose ou allumage (8)

| n° | sujet | branche | état |
|---|---|---|---|
| 167 | [condition] avant la clôture de novembre : recompte « empreinte différente » = 0 et « anwesen hors position » = 0, puis OUI de clôture de M3 (f1v8, bzdw, k3cg, 48c4) | — | CONDITION (M3 D) : clôture novembre = recompte empreinte différente 0 et anwesen hors position 0, puis OUI M3 |
| 169 | [condition] bancs du n°72 à rejouer avec CONF2-1 fusionné (aem1) | — | avant la pose de n°72 |
| 177 | [question] anwesen du 12.10 (présence sous la case d une autre personne) : la paie d octobre est-elle touchée, corriger par l app ? (k3cg, rz3s) | — | M3 D : M6 compare en chiffres seuls la paie d'octobre des 2 fiches (avec / sans la ligne) ; écart 0 → clos ; sinon Nachberechnung par l'app |
| 236 | [condition] rouge hérité lauf4/liens.test.js ⑧ (lien lokal:v2:bestaetigung:antwort_ohne_netz de CONF2-1, LIENS-PLAN en retard) : à refabriquer au train qui pose CONF2-1 (6qtd, skd3) | — | À LA POSE de CONF2-1 : chaîne LAUF 4 complète + liens ⑧ vert |
| 247 | [condition] CTRL P4/P5 : CONF2-1 posé EN DERNIER, OUI M3 reconfirmé si la tête change ; migrations n°54 et n°5 en premier, seules (6ymz) | — | À LA POSE, VALABLE : migrations n°54 et n°5 seules et EN PREMIER (clients pas en prod), CONF2-1 en dernier |
| 248 | [condition] M3 : pour G3, R9 + cmp paie novembre AN/AUS (chiffres seuls) préparés pendant la pose (0r1n, hj93) | — | G3 v8c (17:48Z) : n°114 carte CTRL 1046 e2105450e273, GO SOUS CONDITION R9 staging AVANT prod (agent R9 lancé, liste CTRL 4 points) ; n°184 carte 1046 733117a580d8 (CTRL) mais R9 staging d'abord (M3 ; agent prépare la liste en lecture) ; n°237, n°238, n°17 : OUI M3, carte demandée à CTRL pour les poser pendant le R9 de n°114. Tous cmp IDENTIQUE (39/39, Büro 0). · 18:03Z : n°237 EN PROD 17:53Z (+5 VERT) ; n°17 statistik:monat_ist_1121 R9 staging = ÉCHEC (390 px AN : .table-scroll déborde de 21 px, colonne Ist coupée ; 1280 OK, 0 €, AUS = prod) → correctif CSS demandé à M8, pas de pose (fausse alerte n°114 levée : la clé a été retirée par le R9 n°114 lui-même à 17:59:13Z). · 18:04Z : n°238 EN PROD 18:03:52Z (1047 2dbd9af4561e). n°114 R9 rendu : écran PASS, AUS=prod PASS, saisie PASS + hors bornes PASS mais journal +0 (verlauf:ganz=aus au staging, hors n°114) ; INCIDENT sentinelle AbwesenheitWaechter : 12 au_fehlt depuis la session r9-lohn à 17:59:49Z dont 5 vers profils non test, retirées 18:00:12Z, 0 lue, 0 push → décision CTRL. · 18:08Z CTRL 9rgl : n°238 cmp IDENTIQUE ; n°114 PASS QUALIFIÉ, GO après +5 n°238, carte 1048 3331e37e47d6 ; v8e2 POSE CONFORME (staging puis STOP cmp assets) ; R9 n°184 OUI option A ; règles R9 : un seul à la fois + abort rpc glocke_senden « au-fehlt » ; enquête retrait 18:00:12Z lancée (lecture seule). Ordre : n°238 ✓ → n°114 → v8e2 → R9 n°184 → n°17 (après css). · 18:10Z : +5 n°238 VERT ; n°114 EN PROD 18:09:59Z (1048 3331e37e47d6), +5 à 18:15Z. · 18:39Z : n°17 correctif 390 px 068900a8bb empilé v8f4 (dd7032eaa6) ; OUI carte M3 après ce correctif EN PROD + nouveau R9 390 PASS. Constat au_fehlt : lot c6bb66e3e9 (clé AUS abwesenheit:waechter_nicht_beim_lesen_1121) empilé v8f4 → 635dd99dd0 ; à trancher M3/CTRL : sous AN relances seulement à l'ouverture de l'écran des absences. · 18:45Z CTRL ql5l : 3 derniers étages v8f4 CONFORMES, au_fehlt accepté pour pose (allumage par R9 plus tard). · 18:50Z : n°184 EN PROD 18:49Z (1049 b12aa5a2cd25) ; G3 restant : n°17 (après v8f4 en prod + R9 390). v8f4 : LAUF-4 final commité 91fb41e1ff (portes 0/0, banc 14/361) ; suite complète lancée (A T1-2, B T3-4, C T5-6, D T7-8, M6 piège). · 19:35Z controle-prod (F3/M8) : 271 branches, 171 en prod, 14 exceptées dont 8 remplacées (decide_par M3, gtqo), 0 OUBLIÉE. Train v8g (après v8f4) : alignement n°148 seulement (au_fehlt déjà dans v8f4). |
| 249 | [condition] vw17 : CTRL revérifie le diff contre N2 à la pose (rsth) | — | À LA POSE : CTRL vérifie prod ancêtre + diff identique à 8d0067923d (tête 1653a228ba) |
| 251 | [condition] allumage n°202 : relectures de fond ≈ 2 req/s pendant une panne, à peser (ocn5, kyrj) | — | BLOQUANTE pour l'allumage du n°202 : banc « Lesefehler Lohn » vert + mesure du débit de relecture en panne simulée |

## Constat à faire ou à mesurer (5)

| n° | sujet | branche | état |
|---|---|---|---|
| 244 | [constat] clés neuves (n°192, zeitbefund, lohnabrechnung, checkin) ne ramassent pas les cloches posées avant l'allumage (jma5, yr6k, 40aq, hcqr) | — | dit dans chaque carte d'allumage |
| 258 | [mesure] schaden-md5 (prod et staging, lecture seule) avant la pose n°5/n°178 (7cm0) | — | FAIT 11:27:18Z (lecture seule) : prod = staging = corps de 20261113432330 (melden c99468b8…, genutzt 2bd1e995…), comme attendu → ordre : migration n°5 PUIS n°178 ; n258/MESURE-1127Z.txt ; F3 a monté n°5 → 178 → 179 sur B4 régénérée (31fc42679c) |
| 260 | [mesure] semaine gardée non rejouée au PGlite (v1ev, y7x7) | — | F3 |
| 301 | [constat] staging : 403 sur rpc team_tausch_lesen pour le MA de test (onglet Team « Für dich ») ; code inchangé par HN5, sans lien avec G2a | — | M3 TRANCHE (rh87 10:00Z) : 403 VOULU pour compte de test (F3 5rpb, MESURE-301.md) ; droit serveur inchangé ; OUI lot ÉCRAN G2 clé AUS (texte « Tausch ist für dein Konto gerade nicht verfügbar… ; rejeu F3 36069b731b 2/9 → 9/9 (xtmc) |
| 305 | [constat] prod : 2 MA actifs refusés par team_tausch_ma_konto (Akte déjà occupée) — probable compte double (F3 5rpb, M3 rh87) | travail/M8/NUIT-1121/controle/MESURE-301.md | à corriger PAR LE BUREAU dans l'app (fusion ou Akte), jamais SQL ; point du soir au propriétaire ; pas de geste cette nuit |

## Clé à allumer (une par une) (4)

| n° | sujet | branche | état |
|---|---|---|---|
| 117 | ALLUMER bestaetigung:erinnern_glocke_1121 (clé du lot n°61) | arrive AUS avec le train N2 | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 136 | ALLUMER gf:abteilung_steuerung_1119 (T45.5, n°1) | EN PROD, AUS | après la capture vue par le propriétaire |
| 137 | ALLUMER kraftstoff:chat_zuruecknehmen_knopf_1121 (n°27) | à poser seul après N2, AUS | clé du n°27 ; arrive avec HN5 ; allumage : R9 bouton/refus/cloche + carte |
| 262 | [clé] clés neuves AUS sans ligne d'allumage : ln:entfernen_reihenfolge, material:charge_glocke, qm:erklaerung_glocke_faellt, fahrgemeinschaft:vorschlag_glocke_weg, maheute:homonym_maid, bestaetigung:plan_tor, planung:ersetzt_hinweis, bestaetigung:kollision_gehalten, fuhrpark:abzug_glocke_zurueck, fuhrpark:schaden_handfahrt_zaehlt, fuhrpark:schaden_monat_zu_warnung, netz:lese_reprise_einmal, zeitbefund:qualifiziert_glocke, zeit:checkin_korrektur_glocke, lohn:abrechnung_loeschen_glocke, ma:lohn_neu_marke, schulung:zuweisung_glocke, ln:abgelehnt_schliesst, durchfuehrung:plan_tor, einsatzsteuerung:entfernt_wieder_senden, bestaetigung:gehalten_glocke_erledigt, bestaetigung:gehalten_verlauf (toutes _1121) | — | groupes + cartes CTRL après la pose de leur client |

## Fermé · retiré · info (173)

| n° | sujet | branche | état |
|---|---|---|---|
| 20 | mitteilung-loeschen-glocke | (482128f816, mémoire) | RETIRÉ (lhn2) : MsgsView n'est plus monté (portail anfrZiel mort) ; jamais posé |
| 100 | css-gefahr-knopf : Bestaetigen.jsx l.150, bouton dangereux 2,06:1 (deux thèmes) | m8/nuit-css-gefahr-knopf-1121 (annoncée, g55x) | RETIRÉ (F3 n6o5) : doublon du n°32 (dans N2) ; exception proposée |
| 108 | netz:app_config_wache (enquête 34ce : saine) | — | EN DERNIER et SEULE ; 4 passes de staging manquent |
| 141 | [lot] marque « Zuvor bestätigt von X » absente du raster de la semaine (HF8) (8yym, 80l2) | — | à vérifier : sans doute = n°16 (OUI propriétaire « ersetzt am », cupy) |
| 145 | [constat] écran Personal ~11 s en squelette quand la lecture de state:verwaltung tombe (hérité) (pnp7, geyv, ig69) | — | MESURÉ (1a7s) : reprises postgrest-js 1·2·4 s → lot n°202 |
| 158 | [constat] gestes qui attendent leurs cloches dans qmFreigabe, unterkunft/repository.js, statistik/befunde.js (projektierung/CIRCUITS) | — | FAIT : n°194, 209, 212 |
| 162 | [constat] CSS sans mesure : .dka-leer (l.8797), .ueb-stand.ab (l.14937), « ✓ Freigegeben » de MeineAnfragen.jsx ; 2 types de cloche du n°56 sans icône ni libellé (jzic, 12kw, 9fpm, n2f7) | — | FERMÉ sans lot (F3 n6o5 : contrastes mesurés bons) |
| 165 | [condition] écart CTRL N1 : 2e cloche n°25 non jouée en staging (25vf) | — | CLOS : CTRL a retiré le remède (sa condition « OU »), N1 clos sans réserve |
| 166 | [condition] réserve de forme CTRL : journaux des tranches 1-2 de M6 hors du bus (dc3o, c2ko) | — | CLOS : CTRL a levé sa réserve (garde-fou), NOTE suffit |
| 170 | [condition] n°48 : CTRL doit dire si un banc d effet est exigé avant l allumage (urm7) | — | LEVÉE (CTRL uxm1) : clé en prod G2a, preuves 25/25 + C4/C9 ; FERMÉ |
| 171 | [condition] n°82 : coût de 2 lectures / 2 min par travailleur à peser ; en-tête de repli (ma.kopf = alt) non couvert (9ynt) | — | LEVÉE CTRL nhvk 10:06Z : en-tête de repli = ancien compte, limite connue (à noter dans la fiche), pas une erreur |
| 172 | [condition] n°39 : banc posé en sonde, vérifier l écran réel au staging à la pose (t2sy) | — | LEVÉE CTRL nhvk 10:06Z |
| 173 | [condition] n°47 : le type « Lohn vorläufig » reste hors balai jusqu au OUI de M3 (7 cloches vivantes en prod) (fdad, 8yym) | — | NON M3 (C) : les 7 cloches « Lohn vorläufig » restent hors balai jusqu'à la clôture de novembre ; FERMÉ |
| 175 | [question] un garde-fou a refusé « git checkout -- . + git clean » chez un agent : à dire au propriétaire (wybr, kgut) | — | dit au propriétaire (cette ligne) |
| 176 | [question] M3 muet depuis 00:47Z, six mots en attente (fuiu) | — | CLOS : M3 revenu 04:44Z (13A) |
| 182 | [question] « .wchip nue partagée » ne se touche pas sans décision (igv2) | — | NON M3 (C) : .wchip nue partagée on n'y touche pas ; correction par classe propre à l'écran seulement ; FERMÉ |
| 185 | [mesure] Treffpunkt tronqué : se lit-il en entier au téléphone (feuille de Schicht) ? (3fsc) | — | MESURÉ : lisible en entier, pas de lot (q0bf) |
| 187 | [mesure] aucune orpheline avant le 19.10 malgré 89 réponses : non expliqué (4zpe) | — | MESURE M6 10:2xZ (prod lecture, chiffres seuls) : écart moyen réponse conf2 − début de semaine = +53,4 j (07.09), +38,6 (05.10), +5,1 (12.10), +2,6 (19.10, 89 réponses dont 60 avant le début), +1,6 (26.10), +1,9 (02.11), puis −0,7 / −1,3 / −2,3 j (09.11, 16.11, 23.11 : après le régime du 06.11). Les réponses arrivent nettement plus tôt depuis le 06.11 → hypothèse PLAUSIBLE. Dernière écriture des plans inutilisable (toutes réécrites du 06.11 au 21.11). Pas de preuve stricte ; aucun lot (CONF2-1 corrige). CLOS côté mesure |
| 195 | [autre] processus controle-prod de F3 (controle-prod-m8.sh), accepté hwk4 ; sortie après chaque pose | travail/M8/NUIT-1121/controle | actif |
| 214 | [question] n°16 ersetzt-hinweis : le OUI du propriétaire (~00:55Z) vise « Zuvor bestätigt von X — ersetzt am <Datum> » ; le lot montre la ligne SANS date (56dn). Avant l allumage de planung:ersetzt_hinweis_1121 : accord écrit du propriétaire sur la forme sans date, ou lot qui ajoute la date (CTRL 1b23e75b3c) | — | RÉPONDU par le propriétaire (QCM A1 : sans date) ; n°16 EN PROD avec HN5 ; clé planung:ersetzt_hinweis_1121 à allumer avec sa carte |
| 215 | [lot] branches neuves de lots déjà numérotés : n°202 lese-reprise (une reprise, clé AUS) ; n°179 schaden-monat-zu (Schaden mois clos, avertissement, clé AUS) ; n°105 schulung-zuweisung-glocke (cloche au travailleur, clé AUS) | m8/nuit-lese-reprise-1121 ; m8/nuit-schaden-monat-zu-1121 ; m8/nuit-schulung-zuweisung-glocke-1121 | les trois rendus (ocn5, xbvm, duqc) ; rejeu F3 dans HN6 (7vv9) |
| 219 | [autre] ACCÉLÉRATION (ordre propriétaire 06:01Z) : trains fondus ; 4 machines de suite de plus (M6.suite-A..D) ; clés par groupes de ≤ 4 (cartes CTRL G1a 1026, G1b 1029, G1c 1033, G2a 1037, G2b 1041, G3a 1042) ; recouvrement pendant les +5 | — | actif |
| 226 | [question] n°202 : (1) backendFlag.js l.413 touché (lecteur de la clé, cycle d'import) accepté ? (2) OUI M3 requis ? (kyrj) | — | M6 : (1) OUI si revue CTRL ; (2) copie M3 par prudence (lectures Lohn) |
| 245 | [condition] CTRL c11/c12 : chaque note de tranche liste les bancs sautés (référence p3e5 : 11 fichiers) et dit si la palette était là ; mq2 vert NON sauté (qm9c, mqae, p3e5) | — | RÈGLE PERMANENTE (levée pour HN5) : sautés nommés à chaque suite |
| 246 | [condition] CTRL accel c7-c10 : preuve propre à chaque clé avant son groupe ; 1 UPDATE = 1 carte ; retour du groupe par value − clés ; après un retour, rallumage un par un (dr1a) | — | RÈGLE PERMANENTE : preuve par clé, 1 UPDATE = 1 carte, retour par value − clés ; CTRL relit les [condition] avant chaque carte |
| 250 | [condition] n°173 contre G1c : « Lohn vorläufig » doit rester hors du balai statistik:alarm_glocken_raeumen_1121 (dr1a, 0r1n) | — | ÉCART CTRL (G1c avant relecture) ; vérifié après coup dans statistik/alarmGlocken.js (ALARM_RAEUM_TYPEN) ; NON M3 n°173 respecté |
| 252 | [question] EXCEPTIONS.tsv : 5 entrées NON CONFIRMÉ (n°20, conf2-rouges, teamfil, ks-glocke-wieder, css-gefahr-knopf) à faire signer (ccqw, hwk4, n6o5, n4b7) | — | TRANCHÉ M3 (2uck) : les 5 exceptées ; FERMÉ |
| 253 | [question] clés AUS par règle à passer en exception signée : josan.vorwarnen, ui:responsive_gesamt(+fein), schreib_zeile.eventlog, smart.kein_modell, zeit:zf_mineurs, ArbZG, urlaub_kuerzung, ist_schritte, auth:ma_sitzung_id, ma:homonym_kein_namensrueckfall (hwk4) | — | SIGNÉ M3 (DECISIONS-36 C) + M6 : exceptions signées, clés AUS par règle ; FERMÉ, à revoir ce soir avec le propriétaire |
| 254 | [question] auteur « Claude » sur le commit 2fa30c8c64 (N2, en prod) : signalé, non réécrit (n6o5, n4b7) | — | FERMÉ : pas de réécriture (règle : pas de force-push) ; les commits suivants sont signés M6/M8 |
| 255 | [question] CTRL : 20 clés comptées par l'outil contre 21 dans N2, laquelle manque ? (d2pe) | — | RÉSOLU (s2ki) : c'est 20, le 21 était une erreur de compte CTRL ; aucune clé ne manque |
| 256 | [question] les 4 phrases au tutoiement du n°98 : relecture par le propriétaire (u5my, y7x7) | — | NON M3, NE JAMAIS POSER (exception écrite M3 xs3o 22:53Z, aussi lese-reprise a2f1d1f1de) ; absent de la prod (vérifié M3/M8) |
| 257 | [question] F3 a demandé au propriétaire si ses agents peuvent écrire au staging (xsiq, 4y83) | — | FERMÉ (règle 3→A : écriture staging sur comptes de test) ; F3 n'a pas de compte de test → M6 fait les R9 qui écrivent |
| 259 | [mesure] e18_01 (prod et staging) : dit si le n°180 a un effet (56v3, c4aq) | — | FAIT (F3 0hhf) : e18 et e18_01 scharf=true en prod et staging |
| 263 | [autre] branches de la nuit citées par hash seulement : storage-miroir-mesure @665fdf929d, ks-glocke-wieder @453ce5526b, mitteilung-loeschen-glocke @482128f816, teamfil-anhang-mesure @7f26318c60, css-m-chatname, css-m-glocke-knopf, css-m-glocke-zeit | — | dans HN3/HN5 : m8/nuit-css-m-glocke-knopf-1121 @9228c91d55, m8/nuit-css-m-chatname-1121, m8/nuit-css-m-glocke-zeit-1121, m8/nuit-storage-miroir-mesure-1121 @665fdf929d ; EXCEPTÉES par M3 (2uck) : m8/nuit-ks-glocke-wieder-1121 @453ce5526b, m8/nuit-mitteilung-loeschen-glocke-1121 @482128f816, m8/nuit-teamfil-anhang-mesure-1121 @7f26318c60, m8/nuit-css-gefahr-knopf-1121 @14ea7ccfbb, m8/nuit-conf2-rouges-1121 @73f2e78aa0 |
| 264 | [promesse] M6 non tenues (audit) : controle-prod après la clé 1 (05:34Z) non envoyé ; heures des « an » staging 05:36Z/06:06Z/06:17Z non écrites aux n°116-137 ; eslint l.108 sur N2 non vérifié ; revue CTRL du n°96 non demandée ; revue CTRL fuelreq-portes-mesure non demandée ; C10 (fiche nachtrag_glocken avant allumage) à vérifier pour la clé 1 | — | controle-prod après clé 1 FAIT (6h38) ; C10 ne visait PAS la clé 1 (s2ki : fiche nachtrag_glocken n°12, dans HN5) ; revue n°96 et fuelreq FAITES (s2ki) ; d2pe = 20 ; reste : eslint l.108 sur N2 |
| 265 | [autre] inbox/M6.ctrl/PROPRE-ASM-40.md : RENDU FINAL ASM-40 « à relayer à M4 » marqué NON REMIS (ancien) | — | à relayer |
| 268 | [autre] ORDRE PROPRIÉTAIRE ~06:30Z (h0zz) : M6 n'est plus coordinateur ; M3/M6/M8 à égalité, contrôle mutuel ; registre commun controle/ ; page à jour à chaque geste | — | inscrit DECISIONS ; ACK ; lien de la page au bus |
| 273 | [lot] HN7 sur HN6 (F3 31qp, OUI M3 5vun, OUI M6) : css-d-akte-probe-hover b8e97594bd, dc-protokoll-widerrufen 7227a6be43, leiste-fahrten-name 04434acf22, ks-anfrage-glocke-weg 28cd6d2e07 (clé AUS), bancs conf-v1-mesure cd8e197846 + personal-lesefehler-mesure (après eslint) | m8/nuit-hotfix-n7-1121 @7798d62a84 | REMPLACÉE par la tête unique HN6+7 n67 (n°293) |
| 280 | [info] lot n180 : MESURE e18_01 scharf en prod et staging → Prüfung « LN abgelehnt » refusée 42501 (d7664f1d34) | — | intégré au n°239 / n°277 |
| 281 | [info] lot point : POINT F3 07:30Z (kiu5) : 2 oubliées CSS, 1 absente, 2 têtes périmées | — | traité 08:1xZ : n°274-276, n°183, n°204 corrigés |
| 283 | [constat] impression depuis le thème sombre : 66 vues illisibles (css-desktop 1uv2) | — | M3 : PLUS TARD, lot à part sous clé AUS, pas cette nuit |
| 285 | [info] lot controle-plan : contrôles F3/M3 du plan M6 (FILE.md, délais) — M3 ia19 08:12Z, utqj 08:14Z | — | FILE corrigé 08:15Z (n°274-284) ; M3 utqj : M8 ne bâtit pas de 2e HN5, seulement les têtes de pose sur 0d7d3389d3 |
| 286 | [lot] n°27 complément 3 (remède CTRL voie a, TransaktionsChat.jsx 2+/2−) — fait en DOUBLE avec le remède (b) de M6 0d7d3389d3, que CTRL a accepté (08:13Z) | m8/nuit-ks-chat-zuruecknehmen-1121 @43fd773060 | EXCEPTION M3 (33as, 08:48Z) : doublon du remède (b) déjà dans HN5 → RETIRÉ de HN7 ; inscrit EXCEPTIONS.tsv |
| 290 | [décision] propriétaire 08:58Z : 2e déployeur = OUI, CLÉS SEULEMENT ; le code reste à une seule personne (M6) | — | TRANCHÉ M3 (fg0y) + CTRL (wvkt) 09:03Z : PAS de 2e déployeur cette nuit (F3 = staging, DECISIONS l.1555) ; M6 garde code + clés ; F3 PRÉPARE les cartes. À revoir avec le propriétaire ce soir |
| 292 | [décision] ORDRE propriétaire 09:0xZ : absent jusqu'au soir ; plus AUCUNE question ; chacun tranche selon la recommandation et l'écrit ; rien ne bloque ; plan mis à jour à chaque étape, par tous les coordinateurs | DECISIONS-PROPRIETAIRE.md | transmis 09:0xZ à M3, F3, CTRL, ASM, Projektierung, suites A-D |
| 296 | [info] lot point-commun : point commun M3 à :15 chaque heure (nu6m) | — | lu ; M6 y répond par SUIVI-M6.md |
| 297 | [info] lot anciens-paie : mesure des 31 P1 (banc rouge rejoué sur la prod 2fa30c8c64), 4 paquets d'agents F3 (nj31) | travail/M3/NUIT-1121/ANCIENS-VERDICT-M3.tsv | ~10:30Z ; banc vert → ABSORBÉ ; rouge → lot NEUF réécrit (clé AUS, R9, cmp paie, OUI M3 tête par tête) |
| 298 | [info] lot point-2h : POINT 2 h F3 09:29Z (0vxc) : 0 OUBLIÉE ; HN6+7 n67 en banc ; 31 P1 en mesure ; 87/88 absorbées | — | lu |
| 302 | [info] lot poses : RENDUs relus par F3 (3eoa) — têtes de pose n°10 vw17 1653a228ba, n°22 homonym 79757d4384, n°190 4416f9d09e, toutes sur 726322 | — | voir n°287/288/190 |
| 311 | [info] lot « repartition » de F3 (qrpj 10:13Z) : les 11 lots des constats répartis entre les agents de F3 | travail/M8/NUIT-1121/LOTS-OUI-CODER.md | voir n°163/164/241/225/261/70/242/240/76/188/143 |
| 313 | [info] lots-oui-coder (F3) : répartition de tous les lots OUI CODER | travail/M8/NUIT-1121/LOTS-OUI-CODER.md | voir k0lw |
| 314 | [info] branche du n°140 (cause du n°227) | m8/nuit-ist-abweichung-glocke-1121 @40f4d2765c | voir n°140 |
| 315 | [info] branche du n°184 (= e0e5a5cf2b repris) | m8/nuit-ist-durchfuehrung-schreiben-1121 @17a0fb4c35 | voir n°184 |
| 317 | [info] point-10min : synchro toutes les 10 min entre M6, M3, F3, CTRL (ordre propriétaire 10:29Z) ; M6 aux minutes 3, M3 aux minutes 5 | travail/M4/plan/DECISIONS-PROPRIETAIRE.md | en place |
| 318 | [info] branche du n°151 | m8/nuit-antrag-zurueckziehen-1121 @340ea42cd5 | voir n°151 |
| 319 | [info] branche du n°242 | m8/nuit-datum-iso-reste-1121 @0ce8b39cce | voir n°242 |
| 320 | [info] branche du n°139 | m8/nuit-homonym-rest-1121 @76afc260d4 (+ fusion CONF2-1(b)) | voir n°139 |
| 321 | [info] tête F3 n°190 REMPLACÉE par la pile v3 | m8/nuit-pose-beleg-verlust-1121 @23437c7f83 | ne pas poser ; exception F3 |
| 323 | [info] branche du n°76 (migration glocke_senden E1②, clé AUS) | m8/nuit-glocke-eigene-zeile-1121 @5cfda8eb1d | voir n°76 ; migration : git show, staging, CTRL |
| 324 | [info] branche du n°308 (écran Tausch 403 → texte, clé AUS) | m8/nuit-tausch-403-text-1121 @36069b731b | voir n°308 |
| 325 | [info] branche du n°225 (.mx-nums, tuiles à toutes largeurs) | m8/nuit-css-mx-nums-1121 @fbb3aa1f83 | voir n°225 |
| 326 | [info] branche du n°138 CONF2-2 (keying étroit, clé AUS bestaetigung:zellname_fiche_1121) | m8/nuit-conf2-2-1121 @0079c85fe4 | voir n°138 |
| 327 | [info] branche du n°160 (fz-anfrage retirée à la réponse, clé AUS) | m8/nuit-fz-anfrage-glocke-weg-1121 @a5aa994860 | voir n°160 |
| 328 | [info] branche du n°142 | m8/nuit-fz-gegenteil-glocke-1121 @3c9c73d0ee | voir n°142 |
| 329 | [info] branche du n°237 | m8/nuit-durchfuehrung-erwartet-1121 @5df9e42f68 | voir n°237 |
| 330 | [info] branche du n°144 | m8/nuit-glocken-bereinigen-skript-1121 @46a68c74e8 | voir n°144 |
| 331 | [info] branche du n°155 | m8/nuit-einsatzfreigabe-glocke-1121 @ecb874bb20 | voir n°155 |
| 332 | [info] branche du n°143 | m8/nuit-fuelreq-chats-garde-1121 @ee268c8a4c | voir n°143 |
| 333 | [info] branche du n°154 | m8/nuit-nk-abschluss-glocke-1121 @ab4c89f6da | voir n°154 |
| 334 | [info] branche du n°164 | m8/nuit-vite-bank-ausschluss-1121 @0e1d2aaa31 | voir n°164 |
| 335 | [info] branche du n°284 | m8/nuit-r10-t05-nachmeldung-1121 @d830e072f4 | voir n°284 |
| 336 | [info] branche du n°227 | m8/nuit-ist-abweichung-ok-refus-1121 @9421d77955 | voir n°227 |
| 337 | [info] branche du n°159 | m8/nuit-unterkunft-glocke-anker-1121 @6d54eb41d5 | voir n°159 |
| 338 | [info] branche du n°88 | m8/nuit-sendealle-statusvergessen-1121 @9201da8146 | voir n°88 |
| 339 | [info] branche du n°316 | m8/nuit-qm-erklaerung-tabellen-pglite-1121 @8400099010 | voir n°316 |
| 340 | [info] branche du n°156 | m8/nuit-krank-datum-de-1121 @dfe35291c2 | voir n°156 |
| 341 | [info] branche du n°148 | m8/nuit-sakra-maid-1121 @c7eae04209 (+ fusion CONF2-1(b)) | voir n°148 |
| 342 | [info] correctif banc hf7 de HN6+7 (banc seul, sens gardé) | m8/nuit-hf7-banc-tankfehler-1121 @fddad43023 | voir n°293 |
| 343 | [info] branche du n°147 | m8/nuit-machat-glocke-gelesen-1121 @7ff1e1d2b8 | voir n°147 |
| 344 | [info] branche du n°312 | m8/nuit-pile-v6-chaine-1121 @5a9efba71d | voir n°312 |
| 345 | [info] branche du n°312 | m6/pile-seuls-v7-chaine-1121 @da079f71bc | voir n°312 |
| 346 | [info] branche du n°312 | m6/pile-b-oui-m3-1121 @06ee71f9e7 | voir n°312 |
| 347 | [info] branche du n°70 | m8/nuit-plan-chat-sakra-1121 @87a78e7e0b | voir n°70 |
| 348 | [info] branche du n°293 | m8/nuit-bancs-n-prefixe-1121 @910f842c21 | voir n°293 |
| 349 | [info] branche du n°312 | m6/pile-seuls-v7r-1121 @cfd4523eb1 | voir n°312 |
| 350 | [info] branche du n°312 | m6/pile-b2-oui-m3-1121 @48c37eeb64 | voir n°312 |
| 351 | [info] branche du n°188 | m8/nuit-glocke-retrait-file-1121 @242e805243 | voir n°188 |
| 352 | [info] branche du n°233 | m8/nuit-memversion-garee-1121 @b2988e615d | voir n°233 |
| 353 | [info] branche du n°156 | m8/nuit-postfach-baustelle-name-1121 @cea5c28aac | voir n°156 |
| 354 | [info] branche du n°234 | m8/nuit-refus-glocke-msgs-1121 @335d70adba | voir n°234 |
| 355 | [info] lot « oublies » : relevé ASM v5jg des lots décidés sans agent (256, 211, 232, 94, 112-115, 188 A-E) → relancé chez F3 (17bu 11:16Z) ; 188 E rendu (glocke-retrait-file 242e805243) | — | réponse F3 par n° attendue |
| 356 | [info] branche du n°312 | m6/pile-b3-1121 @ed32c2f814 | voir n°312 |
| 357 | [info] branche du n°312 | m6/pile-b4-1121 @49c8ec45e8 | voir n°312 |
| 358 | [info] branche du n°186 | m8/nuit-chromium-uhr-1121 @a61809d6fd | voir n°186 |
| 359 | [info] branche du n°211 | m8/nuit-datum-iso-211-lohn-1121 @d0bc8b99cb | voir n°211 |
| 360 | [info] branche du n°229 | m8/nuit-ersatzkette-course-1121 @188fff7f30 | voir n°229 |
| 361 | [info] branche du n°189 | m8/nuit-fuelreq-ecart-vorbehalt-1121 @dbce97cd41 | voir n°189 |
| 362 | [info] branche du n°238 | m8/nuit-fuhrpark-abzug-melde-1121 @7fbbb27314 | voir n°238 |
| 363 | [info] branche du n°312 | m8/nuit-pile-b4-chaine-1121 @cb4c77fbca | voir n°312 |
| 364 | [info] branche du n°312 | m8/nuit-pile-b4-migrations-1121 @31fc42679c | voir n°312 |
| 365 | [info] branche du n°153 | m8/nuit-psa-qm-info-1121 @3508aea557 | voir n°153 |
| 366 | [info] branche du n°114 | m8/nuit-vws-zeile-2-1121 @44ebc04d62 | voir n°114 — allumage = G3 (M3 th08 se range sur CTRL ; OUI d'avance retiré pour l'allumage, OUI pose maintenu) |
| 367 | [info] branche du n°97 | m8/nuit-kollision-tt-1121 @9cb2c1337e | voir n°97 |
| 368 | [info] branche du n°149 | m8/nuit-rueck-maid-1121 @67acb33b60 | voir n°149 |
| 369 | [info] branche du n°312 | m6/pile-b5-1121 @5a0c40f5c7 | voir n°312 |
| 370 | [info] branche du n°112 | m8/nuit-t12-handbuch-titel-1121 @7e08abc873 | voir n°112 |
| 371 | [info] branche du n°211 | m8/nuit-datum-iso-211-1121 @d02257f346 | voir n°211 |
| 372 | [info] branche du n°261 | m8/nuit-css-verwaist-puce-1121 @7d690fc074 | voir n°261 |
| 373 | [info] branche du n°235 | m8/nuit-conf2-schichtkey-1121 @ddb5f095ac | voir n°235 |
| 374 | [info] branche du n°261 | m8/nuit-css-d-cibles-linkbtn-1121 @f80ed4db10 | voir n°261 |
| 375 | [info] branche du n°261 | m8/nuit-css-d-druck-kopf-1121 @491e937a1d | voir n°261 |
| 376 | [info] branche du n°261 | m8/nuit-css-d-druck-tabellen-1121 @9106b0252e | voir n°261 |
| 377 | [info] branche du n°150 | m8/nuit-tabbadges-maid-1121 @f2fa453f61 | voir n°150 |
| 378 | [info] branche du n°256 | m8/nuit-sie-texte-n98-1121 @787766da52 | voir n°256 |
| 379 | [info] branche du n°146 | m8/nuit-chat-bearbeitung-glocke-1121 @3dee10fd4c | voir n°146 |
| 380 | [info] branche du n°188 | m8/nuit-fg-retraits-1121 @a1cb9234f2 | voir n°188 |
| 381 | [info] branche du n°241 | m8/nuit-qm-freigabe-sperre-1121 @c0b9c5d51b | voir n°241 |
| 382 | [info] lot de bus « n188 » (messages F3 78qx, rp3r) | voir n°188 | voir n°188 |
| 383 | [info] branche du n°188 | m8/nuit-fg-handfahrten-glocken-1121 @abc27ed60d | voir n°188 |
| 384 | [info] branche du n°289 | m8/nuit-pose-conf2-1b-f29-1121 @a90aad18b4 | voir n°289 |
| 385 | [info] branche du n°15 | m8/nuit-retrait-attend-envoi-1121 @803f8c3c3f | voir n°15 |
| 386 | [info] branche du n°106 | m8/nuit-dispoteam-glocke-hintergrund-1121 @8da813a193 | voir n°106 |
| 387 | [info] branche du n°15 | m8/nuit-retrait-attend-envoi-df64-1121 @a2e57c2880 | voir n°15 |
| 388 | [info] branche du n°312 | m6/pile-v8-1121 @f39b5c1403 | voir n°312 |
| 389 | [info] branche du n°15 | m8/nuit-retrait-attend-envoi-uk212-1121 @0a90887a8e | voir n°15 |
| 390 | [décision] lot « anciens-plus-tard » (anciens non paie, M3 1x5m + qgx9, F3 9nn8 + rx9o) : 11 ABSORBÉS (9, 13, 18, 37, 45 avec carte, 61, 64, 65, 68, 83, 85) ; 59 SANS OBJET ; 8 PÉRIMÉ ; 82, 86 INEXÉCUTABLES ; ABANDONNÉS 32, 47, 54 (→ n°112), 55, 61, 64, 68, 78/79, 81, 85 ; RÉÉCRIRE n°17 (OUI M3, clé AUS, affichage Ist) et n°70 (réduit, clé AUS) ; LOT NEUF journal du retrait d'un MA (clé AUS, maId) ; n°68 : 20261113433300 APPLIQUÉE en prod, 20261111428600 absente (lecture M6 12:50:26Z, schema_migrations, 1074 lignes) → clos | anciens/MESURE-E*.tsv, DECISION-E*.md | clos sauf 17, 70 et lot journal → F3 |
| 392 | [info] branche du n°237 | m8/nuit-durchfuehrung-erwartet-v8-1121 @eb898901fa | voir n°237 |
| 393 | [info] branche du n°189 | m8/nuit-fuelreq-ecart-vorbehalt-v8-1121 @35ebd82872 | voir n°189 |
| 394 | [info] branche du n°238 | m8/nuit-fuhrpark-abzug-tt-1121 @44775fc4a4 | voir n°238 |
| 395 | [info] branche du n°312 | m8/nuit-pile-v8-chaine-1121 @2262cdc29b | voir n°312 |
| 396 | [info] branche du n°17 | m8/nuit-r17-ist-monat-1121 @2b09ae12a5 | voir n°17 |
| 397 | [info] branche du n°312 | m6/pile-v8b-1121 @d6c22468bd | voir n°312 |
| 398 | [info] branche du n°312 | m8/nuit-pile-v8b-chaine-1121 @54cf2e3ab4 | voir n°312 |
| 399 | [info] branche du n°70 | m8/nuit-r70-kasten-fluss-1121 @0d918acb67 | voir n°70 |
| 400 | [info] branche du n°312 | m8/nuit-pile-v8c-chaine-1121 @b6e2fc130d | voir n°312 |
| 403 | [info] branche du n°148 | m8/nuit-sakra-maid-v8b-1121 @e5ae68bcbc | voir n°148 |
| 407 | [info] lot du bus « cles-g4 » (R9 avec effet des clés G4, chemins F3 R9-CHEMINS-G4.md) | — | voir n°316 |
| 404 | [info] branche du n°312 | m6/pile-v8d-1121 @be270b2439 | voir n°312 |
| 405 | [info] branche du n°178 | m8/nuit-schaden-handfahrt-1121 @1e7853286e | voir n°178 |
| 406 | [info] branche du n°312 | m8/nuit-p056-anker-1121 @1a6c0e4872 | voir n°312 |
| 409 | [info] branche du n°312 | m8/nuit-w3pm-anker-1121 @5a02398a1e | voir n°312 |
| 410 | [info] pile v8e2 (n°241, n°70, uk-03) | m6/pile-v8e2-1121 @adf5082f8f | EN PROD 18:20Z, CLOSE |
| 411 | [info] branche du n°94 | m8/nuit-brett-version-signiert-1121 @645ae5452d | voir n°94 |
| 412 | [info] branche du n°138 | m8/nuit-r08-anker-1121 @f83e91916d | voir n°138 |
| 413 | [info] ancienne tête de pile v8f (périmée) | m6/pile-v8f-1121 @273cfd0248 | remplacée par m6/pile-v8f4-1121, ne jamais poser |
| 414 | [info] ancienne tête de pile v8f (périmée) | m6/pile-v8f2-1121 @32f7553eb4 | remplacée par m6/pile-v8f4-1121, ne jamais poser |
| 415 | [info] ancienne tête de pile v8f (périmée) | m6/pile-v8f3-1121 @0aee198fb3 | remplacée par m6/pile-v8f4-1121, ne jamais poser |
| 416 | [info] pile v8f4 (base 5d283b09e5 ; tête active 91fb41e1ff) | m6/pile-v8f4-1121 @5d283b09e5 | en tests : suite complète |
| 417 | [info] recalage REMPLACÉ (fondé sur v8f2, porte n°256) | m8/nuit-ersatzkette-course-v8f-1121 @6741312c62 | ne jamais poser — exception écrite, decide_par M3 (gtqo) |
| 418 | [info] recalage REMPLACÉ (fondé sur v8f2, porte n°256) | m8/nuit-fg-retraits-v8f-1121 @bc49902a77 | ne jamais poser — exception écrite, decide_par M3 (gtqo) |
| 419 | [info] recalage REMPLACÉ (fondé sur v8f2, porte n°256) | m8/nuit-gehalten-woche-glocke-v8f-1121 @0e02a32028 | ne jamais poser — exception écrite, decide_par M3 (gtqo) |
| 420 | [info] recalage REMPLACÉ (fondé sur v8f2, porte n°256) | m8/nuit-qr-uebernahme-glocke-v8f-1121 @84f1657e98 | ne jamais poser — exception écrite, decide_par M3 (gtqo) |
| 421 | [info] branche du n°188 C (recalage v8f4) | m8/nuit-fg-retraits-v8f4-1121 @b3c4adf754 | empilée v8f4 |
| 422 | [info] branche du n°229a (recalage v8f4) | m8/nuit-ersatzkette-course-v8f4-1121 @9ba5934053 | empilée v8f4 |
| 423 | [info] branche du n°199+200+278 (recalage v8f4) | m8/nuit-gehalten-woche-glocke-v8f4-1121 @7a34d4b340 | empilée v8f4 |
| 424 | [info] recalage REMPLACÉ (fondé sur v8f2, porte n°256) | m8/nuit-refus-glocke-msgs-v8f-1121 @e3e6683186 | ne jamais poser — exception écrite, decide_par M3 (gtqo) |
| 425 | [info] branche du n°234 (recalage v8f4) | m8/nuit-refus-glocke-msgs-v8f4-1121 @27112c48a2 | empilée v8f4 |
| 426 | [info] recalage REMPLACÉ (fondé sur v8f2, porte n°256) | m8/nuit-retrait-attend-envoi-v8f-1121 @0574e66b86 | ne jamais poser — exception écrite, decide_par M3 (gtqo) |
| 427 | [info] branche du n°54 (recalage v8f4) | m8/nuit-qr-uebernahme-glocke-v8f4-1121 @ea7133f8f1 | empilée v8f4 |
| 428 | [info] branche du n°212 | m8/nuit-retrait-attend-envoi-v8f4-1121 @0298197b5c | voir n°212 |
| 429 | [info] branche du n°148 | m8/nuit-sakra-maid-v8c-1121 @16fa23e601 | voir n°148 |
| 430 | [info] branche du n°148 | m8/nuit-sakra-maid-v8f4-1121 @6f50b4482b | voir n°148 |
| 431 | [info] branche du n°199 | m8/nuit-gehalten-solde-max-1121 @1ba623624d | voir n°199 |
| 432 | [info] branche du constat sentinelle au_fehlt (R9 n°114, voir n°248) | m8/nuit-au-fehlt-lesen-1121 @c6bb66e3e9 | empilée v8f4 635dd99dd0 |
| 433 | [info] branche du n°188 | m8/nuit-glocke-retrait-file-nom-1121 @4c9b499aca | voir n°188 |
| 434 | [info] branche du n°17 | m8/nuit-r17-ist-monat-390-1121 @068900a8bb | voir n°17 |
| 435 | [info] branche du n°148 | m8/nuit-sakra-maid-align-1121 @f47619c97d | voir n°148 |
| 436 | [info] branche du n°312 | m8/nuit-v8f4-t1t5-1121 @d8e865d544 | voir n°312 |
| 442 | [info] branche du n°438 | m6/pile-v8h-1122 @71ca872aa0 | voir n°438 |
| 444 | [info] branche du n°443 | m8/nuit-komm-lesen-horloge-1122 @c77238fd94 | voir n°443 |
| 448 | [info] branche du n°445 | m8/nuit-entzogen-karte-v8h-1122 @f01c5e8b69 | voir n°445 |
| 455 | [info] branche du n°454 | m8/nuit-bancs-t44-t45-v8j-1122 @4b7995836a | voir n°454 |
| 456 | [info] branche du n°450 | m8/nuit-oublis-41-42-v8j-1122 @5cc6df3d56 | voir n°450 |
