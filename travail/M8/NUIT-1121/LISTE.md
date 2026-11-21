# Nuit 20→21.11 — F3 (M8) — module → agent → état
Mise à jour : 2026-11-20T23:56Z. Base : 5e218490a6 jusqu'à 00:29Z ; lots neufs sur 3858760959 (T45.5 en prod). Missions : travail/M8/NUIT-1121/prompts/PROMPT-<nom>.md.

| agent | modules (src/modules/) | état |
|---|---|---|
| M8.conf2 | hotfix CONF2-1 seul (bestaetigung : chemin de la réponse) | lancé 00:21Z |
| M8.planung | bestaetigung, einsatzsteuerung, dispoteam, ketten, durchfuehrung, phasec, maHeute, ma, maB3, maTeamB1, maTeamB2, maTabbar, maTabbarB2 (+ Wochenplan dans legacy/App.jsx) | en place, au travail |
| M8.lnw | ln, dokumentation, bautagebuch, abschluss, dateien, ma-einreichen, anforderungen, verlauf, papierkorb, rueckgaengig | en place, au travail |
| M8.fuhrpark | fuhrpark, kraftstoff, fahrgemeinschaft, geraet, pwa, datencenter, diagnose | en place, au travail |
| M8.projektierung | projektierung, projekte, unterkunft, cockpitMetier, kennzahlenSchirm, statistik, demo (+ vues GF) | en place, au travail |
| M8.material | material (PSA, Miete), anschlaege, arbeitsunfall, pflichten, audit (QM), erfahrung, notation, navigation, schale, gemeinsam, tutorial, tutorial-integriert | en place, au travail |
| M8.personal | abwesenheit, antraege, lohn (lecture), zeitbefund, zeitMeldung, konto, rechte, stammdaten, verwaltung, ma-profil, ma-suche, koordination, chat, notifications, mitteilungen, postfachDomaenen, todo, suche, smart, assistent | en place, au travail |
| M8.css-desktop | tous les écrans, 1280 px, clair + sombre | en place, au travail |
| M8.css-mobile | tous les écrans, 390 px, cibles 48 px, clair + sombre (+ ma-design, maDesign2) | en place, au travail |
| M8 (F3) | lot p084-05 (banc à date fixe) | rendu |

71 répertoires de src/modules/ à la base, 71 attribués.

## Lots
| lot | branche | agent | état |
|---|---|---|---|
| p084-05 | m8/nuit-p084-05-1121 @eec4a46546 | M8 | RENDU à M6 00:02Z (banc seul) |
| chat-ruecknahme-glocke | m8/nuit-chat-ruecknahme-glocke-1121 @4bd82a5c31 | M8.personal | RENDU à M6 00:16Z (lot d'app ; complément hors ligne demandé) |
| material-nichterhalten | m8/nuit-material-nichterhalten-1121 @cfdd8b6eb4 (2e tête) | M8.material | RENDU à M6 00:18Z, 2e tête 00:29Z (lot d'app, App.jsx 2+/2−) |
| uk-glocke-datum | m8/nuit-uk-glocke-datum-1121 @b7d5f36118 | M8.projektierung | RENDU à M6 00:18Z (lot d'app) |
| schaden-fg-fahrer | m8/nuit-schaden-fg-fahrer-1121 @0cc6512497 (2e tête) | M8.fuhrpark | RENDU à M6 00:24Z, complément 00:38Z (client + migration 20261121000100 en fichier ; passe à part) |
| verbandbuch-tag | m8/nuit-verbandbuch-tag-1121 @b4a4e47f60 | M8.material | RENDU à M6 00:24Z (lot d'app, jour UTC → Berlin) |
| css-m-treffpunkt | m8/nuit-css-m-treffpunkt-1121 @c9d58db8eb | M8.css-mobile | RENDU à M6 00:28Z (CSS, 1 ligne) |
| nachtrag-glocken | m8/nuit-nachtrag-glocken-1121 @5c52a5b983 | M8.projektierung | RENDU à M6 00:28Z (lot d'app ; complément hors ligne demandé) |
| conf2-1 (hotfix, remède 2) | m8/nuit-conf2-1-1121 | M8.conf2 | lancé 00:21Z ; M6 le pose en premier |
| vw17-lesefehler-inert | m8/nuit-vw17-lesefehler-inert-1121 | M8.personal | banc rouge ; correctif en attente de la décision de M6 |
| uk-datum-reste | m8/nuit-uk-datum-reste-1121 @6ac87f8270 | M8.projektierung | RENDU à M6 00:38Z (App.jsx l. 20167, chaîne LAUF 4 jouée) |
| css-d-plan-ist-gold | m8/nuit-css-d-plan-ist-gold-1121 @33c3c5467d | M8.css-desktop | RENDU à M6 00:38Z (App.jsx l. 11774) |
| css-d-lohn-kontrast | m8/nuit-css-d-lohn-kontrast-1121 | M8.css-desktop | en cours (OUI de M3 ; styles.js 4483 et 7366) |
| verlust-glocke | m8/nuit-verlust-glocke-1121 | M8.material | demandé (décision OUI de M6) |
| welt-semaines (banc) | — | M8.material | priorité basse, avant mi-décembre |

## Fichiers uniques pris
| fichier | lignes | agent | lot |
|---|---|---|---|
| src/legacy/App.jsx | 19638–19639 (2+/2−) | M8.material | m8/nuit-material-nichterhalten-1121 |
| src/legacy/App.jsx | 20167 (1+/1−) | M8.projektierung | m8/nuit-uk-datum-reste-1121 |
| src/legacy/App.jsx | 11774 (1+/1−) | M8.css-desktop | m8/nuit-css-d-plan-ist-gold-1121 |
| src/styles.js | 4483 et 7366 (2 lignes remplacées) | M8.css-desktop | m8/nuit-css-d-lohn-kontrast-1121 |

## Demandes de M6 en cours (00:11Z)
| demande | agent | état |
|---|---|---|
| R9 local kraftstoff:konto_verwaist_1119 | M8.fuhrpark | PASS (mesure prod : 0 puce), transmis à M6 |
| R9 local material:miete_ende_projekt_abschluss | M8.material | PASS, réserve de droits levée (00:31Z), transmis à M6 |
| R9 local verwaltung:lesefehler_nicht_planbar | M8.personal | ÉCHEC provisoire : clé inerte, valeur « ein » ; transmis à M6 |
| enquête abwesenheit:zurueck_frisch | M8.personal | rendue : oubli (lot P102 de M3) ; OUI de M3 reçu ; R9 local demandé |
| enquête netz:app_config_wache | M8.fuhrpark | demandé |

## Défauts trouvés non corrigés
| défaut | agent | preuve | attente |
|---|---|---|---|
| CONF2-1 : Bestätigung écrite après une renumérotation → perdue ou sur la Schicht voisine | M8.planung | m8/nuit-conf2-rouges-1121 @af08cb77d2 (banc rouge, rejoué par F3) | M6 a décidé le remède (2) → lot conf2-1 (00:13Z) |

| CONF2-2 : cellule au nom ≠ fiche (même maId) → Bestätigung du MA refusée 42501 | M8.planung | m8/nuit-conf2-rouges-1121 @dbc9b203c3 (banc PGlite rouge) | mesure prod : 0 cas sur 8 semaines ; remède à décider par M6 |
| Chat : une correction ✎ laisse l'ancien aperçu dans la cloche ; un push déjà parti ne se rappelle pas | M8.personal | constat | hors lot (M6) |
| Fuhrpark : les Fahrten saisies à la main ne comptent pas comme « véhicule utilisé » | M8.fuhrpark | constat | décision |

| Contraste < 4,5:1 sur Lohn › Abzüge (sombre, 2,44:1) et Lohn › Klärung (clair, 2,30:1) | M8.css-desktop | mesures | OUI de M3 reçu (00:28Z) → lot m8/nuit-css-d-lohn-kontrast-1121 en cours |

| Banc uk11-austritt-monat-geschlossen rouge à partir du 01.12 (banc ou app ?) | M8.projektierung | mesure horloge décalée (M8.material) | à trancher |
| Monde des bancs navigateur (welt.mjs) : semaines semées jusqu'au 03.01.2027 seulement | M8.material | hypothèse, non mesurée | signalé à M6 |

| Material « Verlust melden » : la décision du bureau ne sonne pas chez le Mitarbeiter | M8.material | lecture (repository.js l. 3672–3693) | décision (champ maId à ajouter) : M6 / propriétaire |
| Le serveur donne state:projekte à tout compte Disposition, alors que la vue Projekte n'est au menu que de quelques profils | M8.material | banc PGlite | constat ; décision du propriétaire |
| DURCH-1 : constat « durchgeführt » posé après une renumérotation → perdu ou sur la Schicht voisine (clé de position, sans empreinte) | M8.planung | m8/nuit-conf2-rouges-1121 @d3ebb8649e (banc rouge rejoué) ; mesure prod : 5 constats, 0 hors position | décision M6 + OUI M3 (paie) ; proposé : après CONF2-1 |

## Questions au propriétaire
- Cible tactile mobile : 44 px (loi 185, banc css-cibles-app-1111) ou 48 px (ordre de la nuit) ? En attendant : sous 44 = cassé.
- Écriture de test en staging pour les agents M8 : non tant qu'il ne l'a pas dit à F3.
- « Verlust melden » : faut-il une cloche chez le Mitarbeiter quand le bureau tranche sa déclaration de perte ?
- Lecture des projets : tout compte Disposition peut lire la liste des projets côté serveur ; est-ce voulu ?

## Ajouts 00:50Z
- LOT RENDU n°11 : `m8/nuit-css-m-chatname-1121` @b26c4f3315 (komm12-ma-premium.css 1+/1−) — M8.css-mobile, rejoué rouge/vert par F3, transmis à M6 (6j6d).
- DÉFAUT NON CORRIGÉ — CONF2-3 : retiré après confirmation puis remis dans la même case → « bestätigt » sans nouvel envoi. Banc rouge `m8/nuit-conf2-rouges-1121` @73f2e78aa0, rejoué par F3 (EXIT=1). Remède : décision M6 + OUI M3. Transmis (e7l0, 4ff5).
- SIGNAL MANQUANT (pas un défaut de données) : remplacement d'un confirmé X par Y — rien sur la case ne dit « X hatte bestätigt ». Lot d'affichage proposé, EN ATTENTE de l'ordre de M6 (e7l0).
- DURCH-1 : décision M6 + M3 = lot séparé après CONF2-1, seul, OUI M3. Mesure rendue (egyd, 8iw1) : anwesen / ist / psaq = 0 hors position en novembre ; 1 cas anwesen semaine 12.10.
- ENQUÊTE netz:app_config_wache : rendue à M6 (34ce) — saine, à poser en dernier et seule, 4 passes de staging manquent.
- Reste pour M8.css-desktop : nom d'expéditeur 1,62:1 au-dessus de 599 px (komm12-ma-premium.css:150).
- LOT RENDU n°12 : `m8/nuit-mitteilung-loeschen-glocke-1121` @2b7f61735d (MsgsView.jsx 2+/2−, loeschenGlocke.js) — M8.personal, rejoué rouge/vert par F3, transmis à M6 ; interrupteur à trancher par M6.
- FICHIER PRIS : src/styles.js ligne 2482 (1+/1−) — M8.css-mobile, lot `m8/nuit-css-m-glocke-zeit-1121`, base 3858760959, en cours.
- NON CORRIGÉS (Mitteilungen) : ✎ « bearbeiten » laisse l'ancien aperçu dans la cloche ; lire le fil Disposition ne solde pas la cloche « Neue Mitteilung » (demandé à M8.planung).
- Mesuré sain : Treffpunkt lisible en entier dans la feuille de la Schicht ; « Verlauf (1) ▾ » Kraftstoff = 77 × 44 px (liste des 44–47).

## Décisions 00:55Z (M6 vhqm, M3 3t0k)
- Lot d'affichage « ersetzt » : OUI de M6, sous clé neuve AUS `planung:ersetzt_hinweis_1121` ; `m8/nuit-ersetzt-hinweis-1121` → M8.planung, en cours. M3 pose la question au propriétaire ; la clé reste AUS.
- CONF2-3 : lot à part APRÈS CONF2-1, seul, OUI M3 ; M6 préfère le remède (a). Mesure de fréquence par le Verlauf : requête demandée à M8.planung.
- ANWESEN-1 (M3) : la paie lit le miroir positionnel de la présence, sans garde « personne = occupant » → lot après CONF2-1, OUI M3. Condition de clôture de novembre : recompte anwesen hors position = 0 (aujourd'hui 0). Cas du 12.10 : détail sans nom rendu à M3.
- netz:app_config_wache : pas cette nuit ; en dernier, seule, après 4 passes de staging (M6).
- css-m-chatname : n°17, train CSS ; liens --plan --controle = 0 et refus-motif-leer = 0 joués par F3. Cas > 599 px : `m8/nuit-css-d-chatname-1121` sur b26c4f3315 → M8.css-desktop.

## Ajouts 00:57Z
- LOT RENDU n°13 : `m8/nuit-fz-zuordnung-glocke-1121` @57fb7dd474 (fuhrpark/repository.js 3+/3−, base 3858760959) — M8.fuhrpark, rejoué rouge/vert, transmis à M6 (8n4n). Réserve : chemin tables non prouvé par banc PGlite.
- LOT n°2 `m8/nuit-chat-ruecknahme-glocke-1121` : NOUVELLE tête @10391eacb7 (purge des cloches en tâche de fond, banc hors ligne vitest) — rejoué, transmis à M6 (gop8), remplace 4bd82a5c31.
- LOT n°12 mitteilung-loeschen-glocke : verdict M6 = interrupteur `mitteilungen:loeschen_glocke_1121` AUS + banc hors ligne navigateur + LAUF 4 entière → renvoyé à M8.personal (2gdh). File M6 n°20.
- vw17 lesefehler : R9 ÉCHEC à la base confirmé en navigateur ; correctif codé en fail-closed total ≠ règle de M6 → renvoyé à M8.personal pour la règle du miroir. Passera SEUL, OUI M3.
- Bancs à date fixe : agenten-axe-r07-a13 (30.11), r33-planfolger (30.11–20.12), uk11 (dès 01.12) → lot de bancs seuls `m8/nuit-bancs-date-1121` → M8.material, en cours. Transmis à M6 (INFO).
- Clés ob01 (konto_verwaist, miete_ende_projekt) : allumées en prod par M6 à 00:49:00Z (carte 1021).
- ANWESEN-1 = n°19 chez M6 (après CONF2-1, seul, OUI M3). Train App.jsx accepté par CTRL pour n°13 + n°14.

## Ajouts 01:02Z
- LOT RENDU n°14 : `m8/nuit-maheute-homonym-1121` @b036188f1f (maHeute/logic.js, MaHeute.jsx, LageMitarbeiter.jsx ; base 3858760959) — M8.planung, rejoué, transmis à M6 (c9gy) ; interrupteur à trancher.
- LOT n°8 `m8/nuit-nachtrag-glocken-1121` : NOUVELLE tête @ce2bd3c01a (retrait en tâche de fond) — rejoué, transmis (0svd), remplace 5c52a5b983.
- LOT RENDU n°15 : `m8/nuit-css-d-lohn-kontrast-1121` @e0677115b1 (styles.js l. 4483, 7366 ; OUI M3 ; passe SEUL) — M8.css-desktop, rejoué, transmis à M6 (yr48), copie M3 (vm8u).
- LOT RENDU n°16 : `m8/nuit-ks-chat-glocke-1121` @ed1a805f02 (kraftstoff/repository.js 2+/2−) — M8.fuhrpark, rejoué, transmis (a4tv).
- LOT RENDU n°17 : `m8/nuit-css-m-glocke-zeit-1121` @00b0610178 (styles.js l. 2482 1+/1−) — M8.css-mobile, rejoué, transmis (cfil) ; liens --plan --controle = 0, refus-motif-leer = 0 (F3).
- EN COURS : `m8/nuit-css-d-chatname-1121` (sur b26c4f3315) et `m8/nuit-css-d-glocke-zeit-1121` (sur 00b0610178, styles.js l. 2482) → M8.css-desktop ; `m8/nuit-css-m-glocke-knopf-1121` (styles.js l. 2542) → M8.css-mobile.
- FICHIERS PRIS styles.js : 2482 (css-m puis css-d glocke-zeit), 2542 (css-m-glocke-knopf), 4483 et 7366 (css-d-lohn-kontrast, rendu).

## Agents à 01:05Z
| groupe | agent | état |
|---|---|---|
| Planung / Bestätigung (Disposition) | M8.planung relève 3 (session_016ocQJa5NNBzJzoaKq2zWvx) | lancée : homonym sous clé `maheute:homonym_maid_1121` + R9, puis lot « ersetzt » (attend M6), puis dispoteam / phasec / erinnern |
| Écrans du travailleur (ma*) | M8.ma (session_016ocQJYVEVatnutZ1Rgs4bH) | lancé : DispoFaden, lecteurs par le nom seul, MaPlan / Team / onglets |
| CONF2-1 hotfix | M8.conf2 | en cours |
| Leistungsnachweis | M8.lnw | en cours (lnw-anfrage) |
| Fuhrpark / Kraftstoff | M8.fuhrpark relève 2 (session_016ocQJbSkkxNgXTPRY977PB) | lancée : banc PGlite tables (condition M6 n°21), puis circuits non lus |
| Projektierung / Unterkunft | M8.projektierung | en cours (uk11) |
| Material / PSA / QM | M8.material | en cours (verlust-glocke, bancs-date) |
| Personal / Chat / Notifications | M8.personal | en cours (vw17 règle du miroir, mitteilung-loeschen sous clé, R9 zurueck_frisch) |
| CSS 1280 | M8.css-desktop | en cours (css-d-glocke-zeit) ; rendus : plan-ist-gold, lohn-kontrast, chatname |
| CSS 390 | M8.css-mobile | en cours (css-m-glocke-knopf) ; rendus : treffpunkt, chatname, glocke-zeit |
- LOT RENDU n°18 : `m8/nuit-css-d-chatname-1121` @f21e2a5ec5 (contient css-m-chatname) — transmis à M6 (a8qv).
- Décisions demandées à M6 (ui8d) : source du lot « ersetzt » ; bouton Zurücknehmen du Kraftstoff-Chat.
- M6 : fz-zuordnung-glocke n°21 (banc PGlite demandé) ; maheute-homonym n°22 (clé neuve + R9) ; bancs-date OUI ; mitteilung-loeschen n°20.

## Ajouts 01:20Z
- CONF2-1 `m8/nuit-conf2-1-1121` @1b19f6b458 : rejoué (rouge 4/5, vert 8/8), transmis M6 + M3 (nfuv, otow). VERDICT M6 (2z9g) : R1 banc PGlite compte MA / copie KV, R2 lecture fraîche seulement, R3 borne 4 s, + interrupteur `bestaetigung:plan_tor_1121` AUS ; R4 (heure d'origine au rejeu) à M3. Relayé à M8.conf2 (b3tj). EN COURS. Non couverts : fenêtre enregistrement/renumérotation ; file d'un poste Disposition.
- LOTS RENDUS (rejoués, transmis à M6) : n°19 `m8/nuit-lnw-anfrage-1121` @78f3789d79 (ibwv) · n°20 `m8/nuit-dokument-angefordert-glocke-1121` @2a4b6e9469 (atoa) · n°21 `m8/nuit-css-m-glocke-knopf-1121` @9228c91d55 (d33t) · n°22 `m8/nuit-vw17-lesefehler-inert-1121` @abcf6c72cf, règle du miroir, SEUL, OUI M3 demandé (ig69, n068) · n°23 `m8/nuit-css-d-frage-gefahr-1121` @8d22a7709a (47pt) · n°24 `m8/nuit-css-m-nachweis-1121` @5f63b8bb95 · n°25 `m8/nuit-lnw-datum-1121` @e32ac5ae90.
- R9 local `abwesenheit:zurueck_frisch` : PASS, rendu à M6 + M3 (7ub6, iyad).
- MESURES rendues à M6 + M3 (ykhs, o8hc) : homonymes = 1 nom / 2 fiches, 0 présence à tort ; CONF2-3 = 1 cas en novembre (lundi 16.11) sur 33 retraits.
- Décisions M6 (56dn) : « ersetzt » = (b) conf2 seul sans date → M8.planung ; bouton Zurücknehmen du Kraftstoff-Chat à CODER sous `kraftstoff:chat_zuruecknehmen_knopf_1121` AUS → M8.fuhrpark (après le banc PGlite exigé pour fz-zuordnung n°21 et ks-chat n°25).
- RELÈVES : M8.projektierung relève 2 = session_016ocQJbYyoUExDXGiHvvtap (uk11 d'abord).
- EN COURS chez les agents : css-d-glocke-zeit et css-d-glocke-knopf (têtes empilées, M8.css-desktop) ; css-m-antrag-zeile puis 2 lots « sombre » (M8.css-mobile, styles.js l. 2744, 2746, 2789, 2827, 3049) ; mitteilung-loeschen sous clé + banc navigateur (M8.personal) ; bancs-date, verlust-glocke (M8.material) ; unterlage-angefordert (M8.lnw).
- DÉFAUTS NON CORRIGÉS notés : squelette ~11 s de l'écran Personal sous lecture tombée ; ✎ « bearbeiten » laisse l'ancien aperçu dans la cloche ; « ↩ Antrag zurückziehen » absent de la coquille Team › Gesendet ; carton « Dokument angefordert » fermé par simple lecture de la cloche ; « Erneut erinnern » sur une box LN déjà servie ; ancienne cloche Fahrzeug contraire qui reste.

## Ajouts 01:36Z
- RETIRÉ de la file de M6 : n°20 mitteilung-loeschen-glocke (l'écran MsgsView n'est plus monté ; portail anfrZiel mort, App.jsx:5810). Rectification de M8.personal, vérifiée par F3.
- FAUTE corrigée : lnw-anfrage @78f3789d79 rougissait lauf4/kontrollen ① (lignes insérées) ; M6 prévenue, tête de remplacement f6c40f3f6a, tête finale (clé ln:anfrage_ma_erfuellt_1121 + PGlite) à venir. Depuis : kontrollen.test.js rejoué par F3 sur CHAQUE tête (19 têtes balayées, EXIT=0 partout ailleurs).
- RÈGLE D'INTERRUPTEUR de M6 (x54z) : RETIRE / CACHE / FERME chez le travailleur ou change une écriture → clé neuve AUS <module>:<sujet>_1121 ; texte, format, contraste, cloche qui re-sonne → pas de clé. Relayée à tous.
- CLÉS NEUVES AUS de la nuit : bestaetigung:plan_tor_1121 (CONF2-1) · planung:ersetzt_hinweis_1121 · maheute:homonym_maid_1121 · kraftstoff:chat_zuruecknehmen_knopf_1121 · ln:anfrage_ma_erfuellt_1121 · ln:glocken_nach_entscheidung_1121 · verwaltung:anforderung_erledigt_1121 · team:dispofaden_glocke_gelesen_1121 · notifications:ma_ziel_unterkunft_1121 · (proposée, attend M3) zeitbefund:qualifiziert_glocke_1121.
- LOTS RENDUS (rejoués, transmis) : bancs PGlite n°21 fz-zuordnung @90db33de18 et n°25 ks-chat @220c74677a · lnw-glocken @ec0f681f69 (clé à venir, n°35) · css-d-glocke-zeit @ca32891128 (tête unique n°26) · css-d-glocke-knopf @a03f710ace (tête unique n°30) · dispofaden-glocke @adf9f4015e (n°36) · css-m-plan-inhalt @fb52df66d0 (n°37) · banc-uk11 @90f75688be · dokument-angefordert @26cd800231 sous clé (n°29) · maheute-homonym @59776a94bc sous clé + R9 PASS (n°22) · css-m-antrag-zeile @94bf1a8362.
- EN COURS : css-d-uk-leerstand @31ae5bda96 (LAUF 4 entière attendue) · css-d-uk-csv · css-d-frage-gefahr (LAUF 4 entière attendue, n°32) · ersetzt-hinweis (App.jsx l. 73 et 10845, M8.planung) · ks-chat-zuruecknehmen (M8.fuhrpark) · CONF2-1 R1–R3 + clé (M8.conf2) · lnw-anfrage finale, lnw-glocken clé, unterlage-angefordert (M8.lnw) · uk-glocken-datum-dispo, uk-glocke-ziel-ma (M8.projektierung) · css sombre Kraftstoff / LNW (M8.css-mobile) · bancs-date, verlust-glocke (M8.material).
- DÉFAUTS NON CORRIGÉS portés à M3 : écran « Stunden » du travailleur filtré par le nom (heures additionnées et Urlaubskonto de l'homonyme ; 2 fiches en prod) — OUI demandé (g1ma) ; cloche « bitte qualifizieren » jamais retirée — OUI demandé (shq6), M6 favorable ; retrait d'un Antrag qui ignore deletedAt ; meineZeitMeldungen par nom ; Sakra jugé au nom.
- FICHIERS PRIS : App.jsx l. 73, 10845 (ersetzt-hinweis) ; styles.js l. 15124, 21054 (rendus), 2744, 2746, 2789, 2827, 3049 (sombre, à venir) ; UnterkunftUebersicht.jsx l. 18, 610 ; UnterkunftBuchhaltung.jsx l. 56, 65 ; notifications/maZiel.js (1 ligne, M8.projektierung).

## Ajouts 01:42Z
- POINT DES 2 HEURES envoyé à M6 (warn) : travail/M8/NUIT-1121/POINT-0140Z.md.
- LOTS RENDUS de plus (rejoués, transmis) : anforderung-karte-bleibt @9768f54608 (n°40, clé ma:anforderung_karte_bis_dokument_1121, après n°29) · team-direkt-klartext @580d0bae9c (n°41) · uk-glocken-datum-dispo @02499d69f9 (sans clé ; réémission uk-nachfass une fois).
- CLÉS exigées par CTRL sur des lots déjà rendus : n°7 chat:ruecknahme_glocke_1121 (M8.personal) · n°12 projekte:nachtrag_glocken_1121 (M8.projektierung).
- LOTS LANCÉS : team-pastille (M8.ma, clé team:pastille_vollstaendig_1121) · stat-alarm-glocken (M8.projektierung, clé statistik:alarm_glocken_raeumen_1121, type lohn_vorlaeufig exclu) · uk-glocke-ziel-ma (M8.projektierung, clé notifications:ma_ziel_unterkunft_1121).
- RELÈVE : M8.css-mobile relève 2 = session_016ocQJXttm7DEJd3UptX496 (contrastes sombres, fin du balayage 390 px).
- MESURE : « Stunden » par le nom = LATENT (les 2 fiches homonymes : 0 cellule sur tout le plan, 0 Ist ; doublon de fiche probable) → n°38 à froid.
- HÉRITÉ nommé : hotfix-1113-register-v5-rendu-browser (2 h de pilote navigateur, timeout 600 → 124 sur la base).

## Ajouts 01:55Z
- PRIS PAR M6 pour le train N2 : n°7 @871521c8b1 (clé chat:ruecknahme_glocke_1121) · n°28 @dcfd6412f6 · n°32 @8d22a7709a (chaîne LAUF 4 à 0) · n°35 @2e9d13e3ec (clé ln:glocken_nach_entscheidung_1121) · n°43 dok-pruefung-glocke @06feb43f83 (contient n°29) · n°44 uk-glocke-ziel-ma @357429b272 · n°45 css-d-uk-leerstand @31ae5bda96 · n°46 gruppe-senden-relecture @da5d53c67f (SANS clé, verdict M6) · n°47 stat-alarm-glocken @904ee4fb21.
- SEUL : n°16 ersetzt-hinweis @6fb7a1d582 (App.jsx 2+/2−, clé planung:ersetzt_hinweis_1121 ; captures au propriétaire par M6 ; raster de la semaine : pas cette nuit).
- RENDUS de plus (rejoués, transmis, en attente du numéro M6) : bautagebuch-entwurf @e1605ad49d (clé bautagebuch:abgelehnt_entwurf_1121) · dok-wiederhergestellt-glocke @a4b02be053 (empilé sur 06feb43f83, clé verwaltung:wiederhergestellt_glocke_1121) · unterlage-angefordert-glocke @853c71d0e5 (empilé sur n°29, clé datencenter:unterlage_glocke_erledigt_1121).
- ORDRE sur verwaltung/repository.js : n°29 → n°43 → dok-wiederhergestellt → vw17 SEUL (M8.personal fusionne la tête empilée dans vw17 ; question posée à M6 : 06feb43f83 ou a4b02be053).
- DEMANDE À M3 (ikrj) : bulletin supprimé → la cloche reste (B, clé lohn:abrechnung_loeschen_glocke_1121) ; pastille « neu » jamais allumée (A, clé ma:lohn_neu_marke_1121). M6 favorable à B cette nuit. Rien codé.
- AGENTS : M8.projektierung relève 2 = PÉRIMÈTRE CLOS (5 lots ; défauts non corrigés dans projektierung/CIRCUITS.md). M8.lnw : texte anforderungen, puis « Erneut erinnern » en branche neuve m8/nuit-lnw-erinnern-1121 empilée sur dcfd6412f6 (clé ln:erinnern_nur_offen_1121). M8.css-mobile relève 2 en place (styles.js 2744, 2746, 2789, 2827, 3049). M8.css-desktop : chaîne LAUF 4 sur n°13, puis css-d-uk-csv.
- CLÉS NEUVES de plus (toutes AUS) : bautagebuch:abgelehnt_entwurf_1121 · verwaltung:wiederhergestellt_glocke_1121 · ln:erinnern_nur_offen_1121 (à venir) · (attend M3) lohn:abrechnung_loeschen_glocke_1121, ma:lohn_neu_marke_1121.

## Ajouts 02:10Z
- NUMÉROS M6 : n°16 ersetzt-hinweis (SEUL) · n°27 ks-chat-zuruecknehmen @b38d57fcde (SEUL, sur n°25 ; complément (b) « la porte relit et refuse » ordonné) · n°43 dok-pruefung @06feb43f83 · n°44 uk-glocke-ziel-ma · n°45 css-d-uk-leerstand · n°46 gruppe-senden-relecture (sans clé) · n°47 stat-alarm-glocken · n°48 bautagebuch-entwurf @e1605ad49d · n°49 dok-wiederhergestellt @a4b02be053 (tête de la pile verwaltung) · n°50 unterlage-angefordert @853c71d0e5 · n°51 anforderungen-text @aa3f44388f · n°52 antwort-glocke @9076fd5829 (SEUL, après CONF2-1) · n°53 css-sombre-kraftstoff @cb8b7213b0 (train styles.js ; captures MA/LN demandées).
- RENDUS de plus (rejoués, transmis, numéro attendu) : team-pastille @4d241224b2 (clé team:pastille_vollstaendig_1121) · css-d-uk-csv @f5162b1fba · lnw-erinnern @2e45077f1d (empilé sur n°28, clé ln:erinnern_nur_offen_1121 ; artefacts à régénérer au train) · n°41 nouvelle tête a8acf79e8f · n°13 chaîne LAUF 4 à 0.
- vw17 (n°10) : a65e1c4359 rendu (fusion de 06feb43f83) — NON transmis ; j'attends la fusion de a4b02be053 (ordre M6).
- LOTS LANCÉS : erinnern-glocke (M8.planung r4, clé bestaetigung:erinnern_glocke_1121 ; copie M3 au RENDU) · QR-Übernahme migration serveur (M8.fuhrpark r3, LOT SEUL, fichier 20261121030000_m8_fz_qr_uebernahme_glocke.sql livré non posé) · fg-glocke-wieder, ks-glocke-wieder (M8.fuhrpark r3).
- RELÈVES : M8.fuhrpark r3 = session_016ocQJYmeE5ZtngVYhBpMHy · M8.planung r4 = session_016ocQJbzC7YJztg3kHSCfKq · M8.ma r2 = session_016ocQJcSFGmnGYczTjcv9A6 (gestes de confirmation côté travailleur d'abord).
- CLOS : M8.lnw (7 lots) · M8.projektierung (5 lots). RECYCLÉS : M8.planung r3, M8.fuhrpark r2, M8.ma r1.
- MESURES prod (lecture seule) : cloches de bulletin = 0 (B de M3 latent) · fz-protokoll-ma-vorher = 0 pour 11 reprises QR · fz-anfrage = 0.
- VERDICTS M6 (ekrj) : Schulung zuweisen sans effet chez le travailleur → porté au propriétaire, pas cette nuit · check-in corrigé sans cloche → M3 · dispoteam interne (gestes qui attendent la cloche) → plus tard.
- ATTEND M3 : OUI vw17 · OUI « bitte qualifizieren » · R4 de CONF2-1 · A/B bulletin (ikrj) · check-in (qihx).

## Ajouts 02:17Z
- CORRECTION des relèves : les sessions notées à 02:10Z (fuhrpark r3 …BpMHy, planung r4 …SCfKq, ma r2 …cv9A6) et css-desktop r2 (…K5Ni) n'ont PAS démarré (révision abrégée refusée). RELANCÉES 02:17Z : M8.fuhrpark r3 = session_016ocQJYstmcumazGZirCNTe · M8.planung r4 = session_016ocQJaC8typr9Yif7nX1VE · M8.ma r2 = session_016ocQJbrif5ecwrTcy633qk · M8.css-desktop r2 = session_016ocQJcV9eGYwqDJob1Ztyq.
- M8.conf2 (session_016ocQJc9bAWXRZFq5eQ5vYA) : à l'arrêt 01:05–02:10Z, réveillé (R1–R3 + clé bestaetigung:plan_tor_1121).
- CLOS : M8.personal (6 lots, 1 retiré). RECYCLÉ : M8.css-desktop r1 (9 lots).
- RENDUS de plus (rejoués, transmis) : n°10 vw17 @8d0067923d (empilé sur a4b02be053 ; SEUL après N2, OUI M3) · verlust-glocke @5c6a660abb (n°56 ; M6 exige clé material:verlust_entscheid_glocke_1121 + banc PGlite → M8.material) · bancs-date @a27f221ce9 (train des bancs) · css-d-kraftstoff-datum @224c897f9a (styles.js l.2787, 3064).
- Règle de lancement : source_revision = identifiant COMPLET (3858760959e708b3daa6d8761531cc833df0a49f), puis vérifier l'état de la session dans la minute.
- M8.conf2 r2 = session_016ocQJcJf7c5s1zHZZd6Wns (02:21Z, R1 PGlite sur c4988495e1). CONF2-1 @c4988495e1 : clé + R2 + R3 rejoués verts, état transmis à M6.

## Ajouts 02:40Z
- RELÈVES EN PLACE (toutes annoncées au bus) : conf2 r2 (R1 PGlite) · planung r4 · fuhrpark r3 · ma r2 · css-desktop r2 · css-mobile r2. M8.material continue (300 bancs du périmètre). Clos : lnw, projektierung, personal.
- NUMÉROS M6 de plus : n°56 verlust-glocke (nouvelle tête 3a246836e6 : clé material:verlust_entscheid_glocke_1121 + PGlite) · n°58 css-sombre-lnw-dokument @ca29cf7f4f (train styles.js + chaîne) · n°59 css-d-glocke-schliessen @90aaed4ec3 (remplace la tête de n°26) · bankwelt-woche @699f247004 et bancs-date @a27f221ce9 (train des bancs).
- RENDUS de plus (rejoués, transmis, numéro attendu) : wochenplan-knopf @120f20f988 (clé ma:wochenplan_knopf_ehrlich_1121 ; « Wochenplan bestätigen » armé pour un clic sans effet) · erinnern-glocke @68efd28e83 (clé bestaetigung:erinnern_glocke_1121 ; copie M3).
- n°53 : captures sombres MA/LN faites (condition M6 levée).
- GARDE-FOU signalé à M6 (wybr) : refus de « git checkout -- . + git clean » chez M8.ma r2 ; rien effacé, chaîne jouée dans un arbre à part.
- ATTEND M3 (relancé en URGENT par M6 à 02:37Z) : vw17 · R4 CONF2-1 · qualifizieren · bulletin A/B · check-in · Feiertage (App.jsx l.16070 réservée si OUI).
- LIGNES PRISES de plus : styles.js 2490, 2519, 11638, 11653.

## Ajouts 02:48Z
- CONF2-1 PRÊT @803156843f — transmis à M6 (kb1r) + copie M3 : LOT SEUL, clé bestaetigung:plan_tor_1121 AUS, R1 PGlite 11/11 rejoué par moi (32/32 avec les 3 autres bancs + kontrollen) ; R4 attend M3 ; puis n°52 antwort-glocke SEUL au-dessus.
- NOUVELLES TÊTES transmises : n°60 wochenplan-knopf @4fdce1a049 (clé en === true) · n°56 verlust-glocke @7cec971d0f (« hoch → wichtig » sous la clé) · n°61 erinnern-glocke @ef58b0798e (=== true + PGlite TABLES) · n°62 css-d-lnw-bearbeiten @f9206dc88c (tête de la pile n°26/59, train styles.js).
- CLOS : M8.planung r4 (2 constats à M6 : « Entscheidung zurücknehmen » ne repose pas la cloche « Bitte bestätigen » ; durchfuehrung.setzen attend ses cloches) · M8.conf2 r2 (lot rendu) · M8.material r1 (clos AVEC RÉSERVES : Ausgabe/Übergabe, Rückgabe, pflichten, anschlaege, QM seulement sondés).
- RELÈVE : M8.material r2 = lecture ligne à ligne des circuits sondés (session lancée 02:48Z, id dans le bus au « en place »).
- LIGNES PRISES de plus : App.jsx 1988 (M8.ma r2, lot ln-upload-ehrlich) ; styles.js 9097, 9102 (css-desktop r2).

## Ajouts 02:55Z
- CONF2-1 (n°4) @803156843f : revue CTRL = conforme sous AUS, MAIS réserve à lever avant pose (ausstandFuerTorNehmen ne doit retirer l'entrée de file state:conf2 que si les gestes notés couvrent tout l'écart) → M8.conf2 r2, priorité absolue, une tête de plus.
- n°27 ks-chat-zuruecknehmen : c583e1c334 NON posable ; borne de 4 s sur la relecture demandée à M8.fuhrpark r3 (M6 n'attend que cette tête).
- n°63 (ordre M6) : « Entscheidung zurücknehmen » repose la cloche « Bitte bestätigen » — M8.planung r4, branche m8/nuit-zuruecknehmen-glocke-1121, base 5e218490a6, sans clé.
- n°64 (durchfuehrung.setzen attend ses cloches) : chez M3.
- n°66 (miroir qui ressert une saisie refusée) : mesure prod faite (41 règles armées ; porte par entrée = fuelreq, antraege, sonstige_antraege) ; matrice PGlite accordée par M6 → M8.conf2 r2 APRÈS la réserve CONF2-1 (branche m8/nuit-storage-miroir-mesure-1121, bancs seuls).
- RENDUS de plus : css-d-kunden-regeln @05272f5564 (pile n°26 ← 59 ← 62, styles.js l.9097, 9102).
- RELÈVE lancée 02:48Z : M8.material r2 = session_016ocQJaYqMQkqbQ2xmryphf (circuits seulement sondés, ligne à ligne).

## Ajouts 03:25Z
- POINT DE 2 HEURES envoyé à M6 : travail/M8/NUIT-1121/POINT-0330Z.md.
- TÊTES NEUVES transmises : n°4 CONF2-1 @16cf0618bd (réserve CTRL levée : chaîne d'empreintes) · n°27 @dbe2bae231 (borne 4 s) · n°54 qr-uebernahme-glocke @695de66a77 (LOT SEUL, migration 20261121030000 en fichier, non posée ; md5 prod = staging = attendu) · n°63 zuruecknehmen-glocke @d8a4686bdc · n°69 ln-gesten-ehrlich @e8be5d4583 (condition M6 : part Verlauf sous clé AUS ln:gesten_ehrlich_1121, un commit de plus) · n°71 be-2309 @0a8d906097 (paletteLaden.js ; premier rouge = 233dc702bc ; aucun effet en prod) · n°73 material-ausgabe-glocke @253207d23b · n°75 material-storno-wartet @6df7c56841 · n°77 css-d-plan-bereitschaft @8cd7321694 · material-rueckgabe-glocke @a204143b01 (clé AUS material:rueckgabe_pruefung_glocke_1121 ; témoin des cartes commandé) · css-m-uk-tabellen @22ff6a4d67 · css-d-assistent-fragen @9415a4ae5f.
- PILE MATERIAL (material/repository.js) : 7cec971d0f (n°56) → 253207d23b (n°73) → 6df7c56841 (n°75) → a204143b01.
- COMMANDÉS : n°74 (M8.ma r2 : fichier LN supprimé seulement après l'écriture acceptée, clé AUS ln:entfernen_reihenfolge_1121, empilé sur n°69).
- DIFFÉRÉS / À TRANCHER par M6 : n°76 (cloche du Lager bloquée après une Mitnahme par QR : latent, 0 ligne en prod, voie serveur plus tard) · charge du Mitarbeiter changée sans cloche (Annahme korrigieren, reliquat de Transfer). TeamFil : mesure faite, constat retiré, banc hors train.
- SESSIONS : M8.conf2 r3 = session_016ocQJYLV9MbwqMh9K9ApLS (lancée 03:14Z, en place 03:22Z ; mesure n°66 + « Kollision ») · M8.conf2 r2 recyclé 03:05Z · M8.planung r4 à l'arrêt (n°63 rendu, 313 000 tokens) · M8.personal à l'arrêt (n°71 rendu) · au travail : ma r2, fuhrpark r3, material r2, css-desktop r2, css-mobile r2 (proche de sa borne).
- LIGNES PRISES de plus : styles.js 13443, 16365 ; src/styles/refonte/assistenz.js l.255 ; src/lib/bereitschaft.js l.155 ; durchfuehrung/abschluss.js l.50 ; material/repository.js l.32, 77, 144, 1815, 1922, 2025 ; bestaetigung/repository.js l.451, 803 (n°63) et l.41, 374, 401 (CONF2-1) ; maDesign2/plan/planGesten.js l.28, 119–120, 138, 141.

## Ajouts 03:34Z
- N1 EN PROD (03:26Z, arbre 8986bb8c7f) : n°8, 9, 11, 13, 14, 17, 21, 25, 33, 34, uk-datum-reste. Base de tout lot neuf : 8986bb8c7f (dit aux 6 agents au travail).
- NUMÉROS M6 : n°82 team-pastille · n°83 css-d-uk-csv · n°57 css-d-kraftstoff-datum · n°65 css-d-kunden-regeln · n°78 css-m-uk-tabellen · n°79 css-d-assistent-fragen · n°80 material-rueckgabe-glocke @6966f5fd80 (témoin des cartes) · n°81 charge-glocke (OUI, clé AUS material:charge_glocke_1121, à faire) · n°84 fg-glocke-wieder @60de6ea1c8 · n°85 fg « await melde » (mesure puis lot) · n°86 anschlag-glocken @e438785234 · n°87 anschlag void (OUI, à faire) · n°88 noté (KV seul) · n°89 qm-erklaerung-glocke @c561807847 (condition : sous AUS la promesse d'origine ; un commit de plus) · n°69 @ea2a9c68f1 (part Verlauf sous clé AUS ln:gesten_ehrlich_1121) · n°74 en cours (M8.ma r2).
- n°33 : demande de CTRL d'un regard à 390 px SUR LA PROD — refusée par moi (aucun compte, aucun secret), dite à M6 ; banc du lot rejoué sur 8986bb8c7f : vert.
- SESSIONS : M8.material r2 RECYCLÉ 03:31Z (5 lots) → r3 = session_016ocQJa1btqwRWUqtj1qHxg lancée 03:33Z sur 8986bb8c7f (ordre : n°89 condition → n°87 → lectures → n°81).

## Ajouts 03:49Z
- VERDICTS CTRL : n°4 CONF2-1 @16cf0618bd CONFORME (reste OUI M3 + R4 ; ne plus toucher la tête) · n°27 @dbe2bae231 CONFORME (pose seule après N2) · n°54 à reprendre → REPRIS @f373461435 (dernier conducteur seulement + entrée « ausstehend » au registre des écarts, posée par F3 ; md5 du 07.11 inchangé).
- TÊTES NEUVES : n°69 @ea2a9c68f1 (clé AUS ln:gesten_ehrlich_1121 ; dans N2) · n°74 @a11b03a860 (clé AUS ln:entfernen_reihenfolge_1121 ; choix 1–2 acceptés, 3 = un commit de plus commandé ; train N3) · n°89 qm-erklaerung-glocke @c561807847 (condition : sous AUS la promesse d'origine → relève 3 Material) · n°92 ks-glocke-wieder REFAIT PAR F3 sur 8986bb8c7f : m8/nuit-ks-glocke-wieder-n2-1121 @d15131037f · css-d-plan-kopie @2ddc397dee et css-d-plan-assistent @70a4775d98 (tête de la pile styles n°26←59←62←65←kopie←assistent ; styles.js l.352, 14922, 14929, 14934–14936).
- MESURES : n°66 rendue entière @665fdf929d (13 refus sains ; 6 chutes silencieuses par la porte « par entrée » ; pas de file fantôme sur un poste Mitarbeiter connecté ; « Kollision conf2 » en prod : texte interne brut, rien perdu) → n°72 (lot Kollision, OUI M6, SEUL après CONF2-1) ; n°85 (fg : le geste pend derrière une cloche muette, banc rouge @b0e178bcff) → VARIANTE B, train N3.
- ATTEND M3 de plus : n°91 Lohnabzug du Fuhrpark (cloche « Lohnabzug prüfen » morte après retrait ; (a) sous clé AUS fuhrpark:abzug_glocke_zurueck_1121, (b) cloches en tâche de fond).
- SESSIONS : RECYCLÉS : M8.conf2 r3 (03:40Z), M8.fuhrpark r3 (03:44Z), M8.material r2 (03:31Z). LANCÉS : M8.material r3 = session_016ocQJa1btqwRWUqtj1qHxg (en place 03:42Z : n°89 → n°87 → lectures → n°81) · M8.fuhrpark r4 = session_016ocQJaywTEMjd89jyk37mY (03:48Z : n°85 B → mesure des 3 portes fuelreq → circuits non lus) · M8.planung r5 = session_016ocQJbmV8NtXbGBU6sZ3m5 (lancée 03:49Z : n°72). Au travail : M8.ma r2 (n°74, commit de plus), M8.css-desktop r2, M8.css-mobile r2.

## Ajouts 04:31Z
- TRAIN N2 : tête 7bb39136536e (m6/train-n2-1121, 30 lots + n°92, CTRL tous conformes). N3 en collecte.
- TÊTES NEUVES transmises à M6 depuis 03:50Z : n°72 Kollision gehalten @b9467df000 (fusion de N2 ; clé AUS bestaetigung:kollision_gehalten_1121 ; SE POSE AVEC le n°96) · n°74 @37e6c2fa37 · n°81 material-charge-glocke @48c8f82623 (clé AUS material:charge_glocke_1121 ; tête de la pile Material) · n°84 fg-glocke-wieder @60de6ea1c8 · n°85 fg-glocke-hintergrund variante B @a229a24022 (file ordonnée, borne 4 s ; 2 écarts à valider par M6 : 3 × la borne, 54 tests adaptés) · n°86 @e438785234 · n°87 @cd10ff6a12 · n°89 @b375a5d7f1 (remplace 7edf29b48b ; clé AUS qm:erklaerung_glocke_faellt_1121) · n°92 ks-glocke-wieder @d15131037f (dans N2) · n°54 @f373461435 (CTRL conforme, seul après N2) · css-d-plan-kopie @2ddc397dee ← css-d-plan-assistent @70a4775d98 · n°95 css-sombre-ckl-akte @83d62f3b95 (capture réelle « après » au bus 04:26Z) · css-sombre-team-kopfzahl @4f98302204 · css-d-ma-angeheftet @6436389171 · fiche docs/schalter du n°12 @e9b67ac693.
- COMMANDÉS : n°96 cloche vers la Disposition pour une réponse gardée (m8/nuit-kollision-glocke-1121, depuis b9467df000 + fusion de 16cf0618bd) → n°98 cinq textes fehlerKlartext (m8/nuit-antwort-fehlertexte-1121, base 7bb3913653) → n°97 semaine + cloche (App.jsx 19882–19890, remplacer sans insérer) : M8.planung r6. Mesure (b) des 3 portes fuelreq : M8.fuhrpark r4. css-gefahr-knopf (Bestaetigen.jsx l.150) : M8.css-mobile r2.
- DÉFAUTS NON CORRIGÉS de plus : n°94 (Brett « gelesen & verstanden » non compté quand les horloges divergent : (a) refusé, (b) au propriétaire) · n°76 différé · n°85 : une cloche LENTE (> 4 s) laisse partir la suivante, l'ordre n'est plus garanti dans ce seul cas.
- MA FAUTE corrigée (04:13Z) : je ne jouais pas eslint à la relecture ; deux têtes du n°89 sont parties avec une erreur. Depuis : eslint tête contre base sur chaque fichier d'app touché.
- SESSIONS : M8.planung r5 = session_016ocQJbmV8NtXbGBU6sZ3m5 RECYCLÉ (n°72 rendu) → r6 = session_016ocQJbZ3mqcZQmveRyCNDC lancée 04:23Z · M8.material r3 PÉRIMÈTRE CLOS 04:12Z · M8.fuhrpark r4 = session_016ocQJaywTEMjd89jyk37mY au travail · M8.css-mobile r2 = session_016ocQJXttm7DEJd3UptX496 au travail (proche de sa borne) · M8.css-desktop r2 = session_016ocQJcV9eGYwqDJob1Ztyq au travail · M8.ma r2 à l'arrêt (n°69, n°74 rendus) · M8.personal : rappels de 30 min arrêtés par moi (04:31Z, contexte > 300 000) ; relève neuve si un OUI de M3 arrive.
- LIGNES PRISES de plus : styles.js 352, 14922, 14929, 14934–14936 ; src/styles/ma-app.js l.533 ; kommRahmen.css l.274 ; components/Bestaetigen.jsx l.150 ; fahrgemeinschaft/repository.js (n°84 → n°85, pile) ; bestaetigung/kollisionGehalten.js, hooks.js l.20, 109, ma/MaPlan.jsx l.37, 290 (n°72) ; App.jsx 19882–19890 réservées au n°97.

## Ajouts — ordre du propriétaire « tout en prod » (reçu vers 04:34Z)
- CONTRÔLE : `travail/M8/NUIT-1121/controle/` (outil lecture seule, PROCESSUS.md, EXCEPTIONS.tsv). État au lancement : 93 branches, 11 en prod (N1), 37 dans N2 non posé, 45 hors train ; 20 clés de N2, aucune dans la carte de prod. Envoyé à M6 en URGENT (ccqw). Relance des OUI à M3 envoyée.
- 7 SUJETS de M6 (1r2u) répartis : n°188 → M8.fuhrpark r4 (avant la mesure fuelreq) · n°157 → M8.projektierung r3 = session_016ocQJYoW6JoLGpRqR5pXLv · n°158 → M8.material r4 = session_016ocQJbAmLF6weCpEH8f6EJ · n°145 → M8.personal r2 = session_016ocQJZc8GRCv3KBPk91dUV · n°152 → M8.planung r6 (après n°96, avant n°98) · n°161 + n°185 → M8.css-mobile r2 · n°162 → M8.css-desktop r2. Base des trois relèves neuves : N2 7bb3913653.
- M8.fuhrpark r4 RECYCLÉ (message 1s62) : n°85 accepté, mesure (b) n°66 @0307ae6ee0 rendue et transmise (aucune chute muette sur state:fuelreq), n°188 entamé : banc rouge `m8/nuit-fg-vorschlag-glocke-1121` @d216aac188 (cloche « Fahrgemeinschaft möglich » jamais éteinte). → r5 = session_016ocQJabsf9sWAhQNuiUiXu lancée sur d216aac188 ; clé AUS fahrgemeinschaft:vorschlag_glocke_weg_1121 décidée par F3 selon la règle de M6.
- M8.css-desktop r2 : le propriétaire lui a écrit directement (balayage profond du profil Administrator, 60 boutons par vue) ; 9 lots rendus.
- TRAIN DE HOTFIX assemblé par F3 pour que M6 n'ait qu'une tête à poser : `m8/nuit-hotfix-a-1121` = N2 7bb3913653 + 30 lots prêts (27 fusions, 0 conflit) ; chaîne LAUF 4 + portes + banc + build en cours.
- M3 DE RETOUR (607w, h899) : OUI POSE clé AUS pour CONF2-1 (+R4), vw17, homonym ; OUI après CONF2-1 pour n°72+96 et n°52 ; OUI pour coder n°91, n°64, n°15, 18, 19, 38, cloche « bitte qualifizieren », cloche de correction du check-in, bulletins A/B, contraste Feiertage. Relayé à M6 (2x2c).
- M6 (hwk4) : PROCESSUS accepté ; N2 nouvelle tête 2fa30c8c64 ; 45 branches classées ; clés une à une après N2.
- n°96 `m8/nuit-kollision-glocke-1121` @7d9a848430 : rejoué 13 rouges → 540/540, transmis (4w5b). n°100 RETIRÉ (doublon du n°32). n°161, n°162, n°185 : mesurés, aucun lot.
- TRAIN ASSEMBLÉ PAR F3 : `m8/nuit-hotfix-n3-1121` sur N2 2fa30c8c64 = N3 + styles.js + bancs de M6 (28 lots, 23 fusions, 0 conflit) ; chaîne et portes à 0, build 0, banc en cours.
- SESSIONS LANCÉES 04:56Z : M8.css-mobile r3 = session_016ocQJXhcc6yYVuuVCyuKVp (tuiles SAP-NR. / SHARE-ID ; mesures sur N2) · M8.conf2 r4 = session_016ocQJaqWhFtB6hDDRWVbxG (DURCH-1 + n°64, trou CONF2-1 (b), CONF2-3, ANWESEN-1) · M8.lohn = session_016ocQJcTgrJUdz8ZaT5MaXN (4 lots Lohn accordés). EN PLACE : material r4, personal r2, projektierung r3, fuhrpark r5, planung r6. M8.css-mobile r2 RECYCLÉ.

## Ajouts 05:37Z
- N2 EN PROD 05:04:49Z selon M6 (tête 2fa30c8c64). Contrôle rejoué par moi : 48 branches sur 106 en prod, 20 clés de la nuit éteintes. M6 allume les clés une à une (clé 1/20 `verwaltung:anforderung_erledigt_1121` : staging an, R9 fait par M6 ; banc PGlite TABLES du n°29 écrit cette nuit @fffd933392, 8/8).
- TÊTE HN3 `m8/nuit-hotfix-n3-1121` @69022d344d (31 branches sur N2) : chaîne 0, portes 0, build 0, banc 605/605 ; CTRL : 24 lots conformes ; suite entière de M6 en cours.
- TÊTE HN4 `m8/nuit-hotfix-n4-1121` en assemblage sur HN3 : n°152 erinnern-eskalation @d02ea638cf · n°157 disposition-datum @4d7cf15cf5 et -stat @a00f292d97 · n°206 css-m-schicht-kacheln @836f37729d · n°158 uk-glocke-hintergrund @29bb76fe23 et stat-befunde @a25047cd2a · zeitbefund-qualifiziert-glocke @21f28acdf6 (clé AUS) · banc dok-angefordert-tabellen-pglite @fffd933392. Chaîne en cours.
- SEULS transmis : n°96 @7d9a848430 · n°97 + n°98 @621393fd8e (après n°72+96, après CONF2-1) · n°101 css-lohn-feiertage @c3bf6de0f8.
- REÇUS, à rejouer : n°91 fz-abzug-glocke @054a4b51fd · n°178 schaden-handfahrt @6532d6f7ec (migration 20261121051500 en fichier, sur le n°5) · n°179 schaden-monat-zu @8c0af790ac (sur le n°178) · tank-kollision-text @6f66198819 (tt() rendu) · css-sombre-ln-rechnung @9c4c7bee03 · mesure n°145 @0635d83a72.
- SESSIONS : M8.planung r6 RECYCLÉ → r7 = session_016ocQJabDxikokDrn2TTK4o (n°199, 200, 198, mesure 197) · M8.ma r3 = session_016ocQJcVGqp5BG8bZnAEVFR (n°105, 180, 183) · M8.material r4 réveillé pour le n°212 · M8.personal r2 : n°202, n°203 · M8.conf2 r4 : DURCH-1 + n°64, trou CONF2-1 (b), mesure Sakra / state:anwesen pour M3, CONF2-3, ANWESEN-1 · M8.lohn : check-in (texte LONG, OUI M3), bulletins · M8.fuhrpark r5 : conditions CTRL du n°192, reste du n°188 · M8.css-mobile r3 et M8.projektierung r3 : PÉRIMÈTRE CLOS · M8.css-desktop r2 : balayage Administrator fini.
- REFUS dit à M6 : R9 sur staging par mes agents (interdit direct du propriétaire, aucun compte de test). Question posée au propriétaire.
- LIGNES PRISES de plus : App.jsx 409, 16070, 19886, 19888, 19890 ; ma-app.js l.1388 ; qmFreigabe.js l.133, 135 ; statistik/befunde.js l.69, 71 ; unterkunft/repository.js (13 lignes, n°158) ; zeitbefund/repository.js (4 lignes) ; fuhrpark/abzugTuer.js ; RechnungAbgleich.jsx l.311 ; supabase.js l.60 réservée au n°202 ; lib/storage.js l.824 et lib/kvEigen.js l.170 réservées au n°203.

## ÉTAT 09:22Z (F3)
- PROD : code N2 2fa30c8c64 ; clés 11/20 (G1b 08:45:01Z, e18_01 migration 08:58:50Z, G1c 09:03:55Z). HN5 726322de76 au staging 09:10:47Z (R9 M6 VU OK), prod après c12.
- HN6+7 = UNE tête m8/nuit-hotfix-n67-1121 sur 726322de76 (HN6 e88a0cad63 + 8 lots HN7 + remède m8/nuit-storage-miroir-texte-1121 @4fc24b5237, SANS 43fd773060) — chaîne en cours, tête finale à M6 dès qu'elle est verte. L'ancienne m8/nuit-hotfix-n7-1121 @7798d62a84 est REMPLACÉE (exception M8, à confirmer M3/M6).
- Remède storage-miroir : banc matrice 6 rouges sur 29 avant → 29/29 après, textes attendus l.312-320 seuls.
- Têtes de pose n°10 / n°22 / CONF2-1(b) : fusion de 726322de76 demandée à personal / planung / conf2 (09:22Z) ; conf2 isole aussi le rouge « gesendet 2 → 1 ».
- G2a R9 staging : F3 ne fait PAS d'écriture d'essai (MANDAT « aucune écriture en base », pas de compte de test, n°174) → preuves AUS/AN des lots + R9 lecture par M6 ou carte recalculée par CTRL.
- Contrôles 09:22Z : controle-prod 1 OUBLIÉE (= ancienne tête HN7 remplacée, exception à confirmer) ; controle-file FILE.md PLAN À JOUR (0 absente, 0 périmée, 0 faux-prod) ; LISTE.md PLAN À JOUR.

## ÉTAT 08:50Z (mise à jour F3 — la liste n'avait pas bougé depuis 05:37Z : écart reconnu, désormais mise à jour à chaque étape)
- PROD : N2 2fa30c8c64 depuis 05:04:49Z. Clés allumées en prod : 4/20 (dont verwaltung:anforderung_erledigt_1121 05:34Z, datencenter:unterlage_glocke_erledigt_1121 08:00:54Z).
- TÊTES (toutes poussées) :
  · HN3 69022d344d → fondue dans HN5 (voie A, M6).
  · HN4 3720330fb7 → contenue dans HN5 ; ne pas poser seule (n°206 corrigé par f3c4dbbee5).
  · HN5 a40ebf91e2 (F3) → tête de pose M6 m6/hn5-fix-1121 : 4aa1f13b7c puis **0d7d3389d3** (remèdes n°27) — suite 8 machines en cours chez M6.
  · HN6 7734e516b0 → **e88a0cad63** (= + 0d7d3389d3), 21 branches (§ A bvp7).
  · HN7 **en chaîne** sur e88a0cad63, 9 branches (d7pk + OUI M3 8kma) — RENDU dès le vert ; proposée : poser HN6+HN7 ensemble.
- SEULS en cours : e18_01 6e89d0ae23 (STAGING posé 08:14:03Z ; PROD attend la confirmation DIRECTE du propriétaire à M6) · têtes de pose sur 0d7d3389d3 lancées : CONF2-1 (b) (M8.conf2), n°22 homonym (M8.planung), n°10 vw17 (M8.personal) · pile des seuls ordonnée par M6 (bvp7 + d7pk) : PLAN.tsv.
- CONTRÔLES (dossier controle/) : 08:40Z → 0 OUBLIÉE ; FILE.md de M6 : 0 absente, 3 têtes périmées (signalées sbcw).
- n°27 : compléments ece58e326d, 4af2cdf6b0, 43fd773060 (M6 a choisi la voie (b) pour S149-3 dans 0d7d ; mon (a) coexiste, 45/45).
- DÉFAUTS ouverts : impression thème sombre (PLUS TARD, M3) ; n°206 numéro coupé à 1280 (constat) ; n°19b Sakra (lot = migration 20261121070100 à venir).

<!-- TABLE-BRANCHES-DEBUT (générée par controle/liste-table-m8.sh, ne pas éditer à la main) -->

### Table des branches hors prod — prod = 2fa30c8c64 · 2026-11-21T09:22:14Z

| branche | tête | genre | place |
|---|---|---|---|
| `m8/nuit-hotfix-n7-1121` | @7798d62a84 | app, 65 fichiers | **OUBLIÉE — dans aucune tête** |
| `m8/nuit-anschlag-glocken-hintergrund-1121` | @cd10ff6a12 | app, 2 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-antwort-glocke-1121` | @9076fd5829 | app, 2 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-anwesen-1-1121` | @e8ba9b34de | app, 6 fichiers | PILE SEULS M6 d7pk  |
| `m8/nuit-banc-uk11-1121` | @90f75688be | bancs / docs seuls | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-bancs-date-1121` | @a27f221ce9 | bancs / docs seuls | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-bankwelt-woche-1121` | @699f247004 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-befund-glocke-ziel-1121` | @1d146ed0ce | app, 2 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-buero-fehlertext-1121` | @2aea02ab51 | app, 2 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-chat-ruecknahme-tabellen-pglite-1121` | @7f138af87c | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-checkin-korrektur-glocke-1121` | @47c5f81b95 | app, 2 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-conf-v1-mesure-1121` | @cd8e197846 | app, 10 fichiers | PILE SEULS  |
| `m8/nuit-conf2-1-1121` | @16cf0618bd | app, 5 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-conf2-1b-1121` | @bc94fc0be0 | app, 9 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-conf2-3-1121` | @579114fa06 | app, 8 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-css-d-akte-probe-hover-1121` | @b8e97594bd | app, 1 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-css-d-ckl-wer-1121` | @9551629c70 | app, 1 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-css-d-glocke-knopf-1121` | @a03f710ace | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-glocke-schliessen-1121` | @90aaed4ec3 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-glocke-zeit-1121` | @ca32891128 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-kraftstoff-datum-1121` | @224c897f9a | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-kunden-regeln-1121` | @05272f5564 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-lnw-bearbeiten-1121` | @f9206dc88c | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-lohn-kontrast-1121` | @e0677115b1 | app, 1 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-css-d-lohn-monat-survol-1121` | @a91c332ce5 | app, 1 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-css-d-ma-angeheftet-1121` | @6436389171 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-plan-assistent-1121` | @70a4775d98 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-plan-kopie-1121` | @2ddc397dee | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-d-survol-1121` | @ed7175eb3f | app, 1 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-css-lohn-feiertage-1121` | @c3bf6de0f8 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-m-antrag-zeile-1121` | @94bf1a8362 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-m-glocke-knopf-1121` | @9228c91d55 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-m-glocke-zeit-1121` | @00b0610178 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-m-plan-inhalt-1121` | @fb52df66d0 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-m-schicht-kacheln-1121` | @f3c4dbbee5 | app, 2 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-m-uk-tabellen-1121` | @22ff6a4d67 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-sombre-ckl-akte-1121` | @83d62f3b95 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-sombre-kraftstoff-1121` | @cb8b7213b0 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-sombre-ln-rechnung-1121` | @9c4c7bee03 | app, 1 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-css-sombre-lnw-dokument-1121` | @ca29cf7f4f | app, 2 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-css-sombre-team-kopfzahl-1121` | @4f98302204 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-dc-protokoll-widerrufen-1121` | @7227a6be43 | app, 1 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-dispofaden-gelesen-tabellen-pglite-1121` | @611a0da58d | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-disposition-datum-1121` | @4d7cf15cf5 | app, 5 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-disposition-datum-stat-1121` | @a00f292d97 | app, 3 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-dok-angefordert-tabellen-pglite-1121` | @fffd933392 | bancs / docs seuls | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-durch-1-1121` | @e195a4b21d | app, 8 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-e18-01-garde-geber-1121` | @6e89d0ae23 | app, 1 fichiers | PILE SEULS M6 d7pk  |
| `m8/nuit-erinnern-eskalation-1121` | @d02ea638cf | app, 2 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-ersetzt-hinweis-1121` | @6fb7a1d582 | app, 3 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-fg-fahrer-abgeloest-glocke-1121` | @c65b5babd3 | app, 2 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-fg-glocke-hintergrund-1121` | @a229a24022 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-fg-vorschlag-glocke-1121` | @5ca4fadb9b | app, 2 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-fg-vorschlag-glocke-bedingungen-1121` | @1dfa15db15 | app, 2 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-fuelreq-portes-mesure-1121` | @0307ae6ee0 | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-fz-abzug-glocke-1121` | @4fbd3d36d5 | app, 1 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-gehalten-chatzeile-1121` | @4c6991ecae | app, 10 fichiers | PILE SEULS M6 d7pk  |
| `m8/nuit-gehalten-glocke-erledigt-1121` | @c6094b13ae | app, 11 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-gehalten-verlauf-1121` | @b369bca85c | app, 12 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-gehalten-woche-glocke-1121` | @a644c0640b | app, 12 fichiers | PILE SEULS M6 d7pk  |
| `m8/nuit-hotfix-n3-1121` | @69022d344d | app, 13 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-hotfix-n4-1121` | @3720330fb7 | app, 28 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-hotfix-n5-1121` | @a40ebf91e2 | app, 43 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-hotfix-n6-1121` | @e88a0cad63 | app, 62 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-hotfix-n67-1121` | @b62be1f409 | app, 65 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-kollision-gehalten-1121` | @b9467df000 | app, 3 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-kollision-gehalten-woche-1121` | @621393fd8e | app, 10 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-kollision-glocke-1121` | @7d9a848430 | app, 9 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-ks-anfrage-glocke-weg-1121` | @28cd6d2e07 | app, 7 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-ks-anfrage-revision-glocke-1121` | @949bb213a3 | app, 7 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-leiste-fahrten-name-1121` | @04434acf22 | app, 1 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-lese-reprise-1121` | @a2f1d1f1de | app, 3 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-ln-abgelehnt-schliesst-1121` | @a0326a2b3f | app, 3 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-ln-entfernen-reihenfolge-1121` | @37e6c2fa37 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-ln-glocken-tabellen-pglite-1121` | @11af53a786 | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-lohnabrechnung-neu-1121` | @8c8661879a | app, 5 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-ma-ziel-unterkunft-tabellen-pglite-1121` | @c8bc2662d4 | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-maheute-homonym-1121` | @59776a94bc | app, 4 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-material-charge-glocke-1121` | @48c8f82623 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-material-nichterhalten-1121` | @cfdd8b6eb4 | app, 4 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-nachtrag-glocken-fiche-1121` | @e9b67ac693 | bancs / docs seuls | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-nachtrag-glocken-tabellen-pglite-1121` | @8f89202da0 | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-p084-05-1121` | @eec4a46546 | bancs / docs seuls | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-personal-lesefehler-mesure-1121` | @16d7e40a25 | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-pose-conf2-1b-1121` | @675615e20e | app, 52 fichiers | TÊTE DE POSE CONF2-1(b) (FILE n |
| `m8/nuit-pose-homonym-1121` | @a9b1c7861f | app, 48 fichiers | TÊTE DE POSE n |
| `m8/nuit-pose-vw17-1121` | @2f73e4667a | app, 46 fichiers | TÊTE DE POSE n |
| `m8/nuit-pruefung-glocke-tabellen-pglite-1121` | @5f8d187f64 | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-qm-erklaerung-glocke-1121` | @b375a5d7f1 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-qm-freigabe-glocke-hintergrund-1121` | @a512bca5d9 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-qr-uebernahme-glocke-1121` | @f373461435 | app, 2 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-rueckgabe-pruefung-tabellen-pglite-1121` | @18db2ca57e | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-sakra-anwesen-mesure-1121` | @ba967cd769 | app, 5 fichiers | PILE SEULS M6 d7pk  |
| `m8/nuit-schaden-fg-fahrer-1121` | @0cc6512497 | app, 2 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-schaden-handfahrt-1121` | @6532d6f7ec | app, 7 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-schaden-monat-zu-1121` | @8c0af790ac | app, 7 fichiers | PILE SEULS M6 bvp7  |
| `m8/nuit-schulung-zuweisung-glocke-1121` | @d872e1de3c | app, 2 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-stat-alarm-tabellen-pglite-1121` | @f2a2ae66d7 | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-stat-befunde-glocke-hintergrund-1121` | @a25047cd2a | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-storage-miroir-mesure-1121` | @665fdf929d | bancs / docs seuls | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-storage-miroir-texte-1121` | @4fc24b5237 | app, 62 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-stunden-nach-fiche-1121` | @6c2cb6ce4f | app, 7 fichiers | PILE SEULS M6 d7pk  |
| `m8/nuit-tank-kollision-text-1121` | @6f66198819 | app, 4 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-uk-glocke-hintergrund-1121` | @29bb76fe23 | app, 1 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-uk-glocke-hintergrund-reste-1121` | @c4b129b563 | app, 5 fichiers | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-unterlage-erledigt-tabellen-pglite-1121` | @cf363502bd | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-vw17-lesefehler-inert-1121` | @8d0067923d | app, 2 fichiers | PILE SEULS M6 a946  |
| `m8/nuit-wiederhergestellt-tabellen-pglite-1121` | @c2b65525d3 | bancs / docs seuls | HN6+7 (UNE tête, OUI M3 p7eb + M6 yk6b, sur HN5 726322de76, sans 43fd773060) |
| `m8/nuit-zeitbefund-qualifiziert-glocke-1121` | @21f28acdf6 | app, 2 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-zuruecknehmen-glocke-1121` | @d8a4686bdc | app, 2 fichiers | HN5 (tête de pose M6 rp2y, = HN3 fondu + a40ebf91e2 + 2 artefacts) |
| `m8/nuit-conf2-rouges-1121` | @73f2e78aa0 |  | exceptée : M3 (2uck) |
| `m8/nuit-css-gefahr-knopf-1121` | @14ea7ccfbb |  | exceptée : M3 (2uck) |
| `m8/nuit-ks-chat-zuruecknehmen-1121` | @43fd773060 |  | exceptée : M3 (20261121T084834Z-M3-M6-33as) |
| `m8/nuit-ks-glocke-wieder-1121` | @453ce5526b |  | exceptée : M3 (2uck) |
| `m8/nuit-mitteilung-loeschen-glocke-1121` | @482128f816 |  | exceptée : M3 (2uck) |
| `m8/nuit-teamfil-anhang-mesure-1121` | @7f26318c60 |  | exceptée : M3 (2uck) |

<!-- TABLE-BRANCHES-FIN -->
