# INVENTAIRE — module LN (Leistungsnachweis)

Base : coord/train-ecrans-5 @c502a3e5b3 (train 34). Lecture seule de src/. Aucun navigateur : tout est lu dans le code.

**Synchronisé le 12.11 avec le HOTFIX LN-PAPIER** (`a/hotfix-ln-papier-1112` @92499c14d7, pas encore dans le train) : il remplace des lignes sans en insérer, donc les file:line ci-dessous restent valables sur sa tête (sauf managementRepository.js, +27 lignes en fin). Ce qu'il ajoute à l'écran est noté « [hotfix] » ; détail dans KONZEPT.md §0bis.
Abréviations : **LMV** = src/modules/ln/components/LnManagementView.jsx · **LP** = LnPostfach.jsx · **ET** = LnEingangTafel.jsx · **RA** = RechnungAbgleich.jsx · **BP** = src/modules/dateien/components/BaustellenPostfach.jsx · **PF** = src/modules/ln/postfachFile.js · **App** = src/legacy/App.jsx.

---

## A. Qui voit quoi — lu dans la matrice, pas dans un nom de rôle

Règle de lecture : le menu vient de `ansichtenVon(drole)` (src/lib/roles.js:570), qui lit `ansicht.<vue>` dans **role_permissions** et retombe sur `DISPO_ALLOW` sans table. Le « LN-Manager », ce sont les comptes dont le menu porte la vue `ln` (`profileMitAnsicht("ln")`, roles.js:581). L'écriture vient de `darfSchreiben(domaine, drole, schreibRechte)` (roles.js:1847) avec les surcharges de la matrice.

| Profil demandé | Profil du code (DROLE_LABEL, roles.js:42) | Vue `ln` (défaut du code) | Vue `postfach` | Écrit `ln` (roles.js:1159) | Écrit `ln_anforderung` (roles.js:1213) | Écrit `dateien` = gestes du LN-Postfach (roles.js:1338) | Accueil |
|---|---|---|---|---|---|---|---|
| LN-Manager | `lnb` « LN-Management » | oui (roles.js:356) | oui (STATS_BASE, roles.js:197) | **oui** | oui | oui | Lage (roles.js:670) ; métier = `ln` (roles.js:631) |
| GF | `chefin` | oui (roles.js:223) | oui | **oui** | oui | oui | Lage |
| Admin | `master` | oui (roles.js:222) | oui | **oui** | oui | oui | Lage |
| Teamleiter | `teamleiter` | oui (roles.js:269) | oui | non | **oui** | oui | Lage ; métier `koord` |
| Dispo / Einsatzleitung | `einsatzleiter` | **non** (roles.js:279) | oui | non | non | oui | Lage ; métier `cockpit` |
| Büro / Verwaltung | `verwaltung` | **non** (roles.js:339) | oui | non | non | oui | Lage ; métier `dokumente` |
| QM | `qm` | oui, lecture (roles.js:542) | oui (en tête, roles.js:540) | non | non | non | Lage |
| Mitarbeiter (terrain) | pas de profil Dispo : app MA | — | — | — | — | — | onglet « Heute » de l'app MA (App:19961) |

Ce que voit le **Mitarbeiter** : le bereich « ln » de l'app MA → `SakraLnBereich` (App:21500-21502) ; les LN qui lui manquent via `useMaLnOffen` (App:19517, 19537) ; `KastenLeistungsnachweise` dans le plan (App:11120) ; le bouton « digital erfasst ✓ » seulement si `lnMaDigitalErlaubt()` et `read_from["ln_ma_digital"]` ≠ aus (src/modules/ln/maDigital.js:1-40).

**Trois règles différentes pour « avoir le droit d'agir sur un LN »** : domaine `ln` (3 profils) pour RA et « RE setzen » (LMV:210, 1390) ; domaine `dateien` (9 profils) pour tous les gestes du LN-Postfach, y compris « Annehmen » (PF:357-403, LP:167) ; `sonder.postfach_ln` / `DARF_LN` (4 profils) dans BP (BP:86-87, 270). → Verwaltung et Einsatzleitung peuvent « Annehmen » un LN dans le Baustellen-Postfach (encart LP, BP:1365) sans avoir la vue `ln`.

**Entrées vers la vue `ln`** : menu PLANUNG « Leistungsnachweise » (App:3458) + ~25 liens profonds `ziel:{view:"ln", unteransicht?, lnKey?, anker?}` (cloches, Lage, assistant, MonatsAbschluss, Datencenter…) — p. ex. src/modules/ln/dossier.js:670, repository.js:411, src/lib/smart/verbunden.js:277, src/lib/smart/startTag.js:151, src/lib/dokument/lnAktualisierung.js:43, App:4754. **Ces cibles doivent rester valides après la réorganisation.**

---

## B. Écran « Leistungsnachweise » (LMV, montée App:5923)

### B.1 Ce qui s'affiche AVANT le contenu de l'onglet (dans tous les onglets)

| # | Bloc | file:line |
|---|---|---|
| 1 | `LnKopf` : titre + phrase de synthèse + anneau « % Tage komplett » + bouton « N Rückgaben prüfen → » + « Fehlende anmahnen » | LMV:1154 ; LnKopf.jsx:19-52 |
| 2 | Bannière rouge « N Schicht(en) OHNE Leistungsnachweis » + lien | LMV:1163-1167 |
| 3 | Bannière rouge « … ohne LN in ANDEREN Wochen » (jusqu'à 6 KW) | LMV:1170-1175 |
| 4 | `LnPlanLuecken` | LMV:1176 |
| 5 | `LnPruefPanel` (priorité, différences, Mehrerlös) | LMV:1183 |
| 6 | Sec « Zurückgemeldete Leistungsnachweise » (si présents) | LMV:1190-1196 |
| 7 | `MaAnfragen` « Neue LN von Mitarbeitern » | LMV:1197 |
| 8 | 4 KPI « Ohne LN / Ohne RE / Zu prüfen / Tage komplett » | LMV:1200-1203 |
| 9 | `SucheKopf` « LN durchsuchen » | LMV:1206 |
| 10 | `LnBereiche` : 5 cartes avec pastilles | LMV:1206 ; src/modules/ln/lnBereiche.js:13-29 |
| 11 | Bandeau de **12 + 2** onglets | LMV:1207-1247 |
| 12 | Barre d'outils (« ⏰ Fehlende anmahnen », pastilles « Boxen / Tage komplett ») | LMV:1249-1251 |

**Compte dans le JSX : 12 blocs, 4 KPI, 5 cartes, 14 onglets, ≥ 9 compteurs/pastilles, 3 boutons d'action.**

> **CORRECTION (12.11, phase 2, lu dans src/styles/lnModul.js:24-28 et :88)** : la feuille de la maison n'affiche dans le bandeau **que les onglets du Bereich choisi** (2 à 3 à la fois, pas 14), cache le second « Fehlende anmahnen » (`.plan-toolbar>.btn-dark{display:none}`), replie « Womit anfangen » (LnPruefPanel.jsx:116, `<details>`) et réordonne les blocs (tête, chiffres, Bereiche, onglets, puis alertes compactes). **Visible réellement d'un coup : ~10 blocs (dont 4 chiffres et 5 cartes) et 2 à 3 onglets — 2 niveaux de navigation (Bereich → onglet) pour 14 destinations.** Le premier inventaire ne lisait que le JSX. Onglet par défaut : `zeitraum` (LMV:133).

### B.2 Les 14 onglets (libellés : lnBereiche.js:32-38)

| Onglet | Clé | file:line | Contenu, chiffré |
|---|---|---|---|
| ⇄ Ausgabe · Rückgabe | `ar` | 1207, 1252 | `LnZentrale` : sélecteur KW, select Baustelle, recherche, **4 menus / 12 chips** (arZentrale.js:43-71), « ▾ Details & Aktionen » par box → BoxCard + EintragCard ; `<details>` Wochenübersicht |
| Ohne LN (Zeitraum) | `zeitraum` | 1208, 1255-1266 | Sec 06, N BoxCard ; jusqu'à **7 boutons** par box (942-980), panneaux Von/Bis/A-Nummer (985-1149) |
| Nach Tag | `offen` | 1210, 1317-1331 | Sec 07 « BAUSTELLEN OHNE LN/RE », EintragCard jusqu'à **10 boutons** (557-846) + Klärungen |
| Präsenz | `praesenz` | 1217, 1337-1385 | PraesenzKontrolle + Zeiterfassung |
| Rechnungen | `rechnung` | 1219, 1388-1391 | 3 composants empilés : Nachträge, RA, ErloesSchirm |
| Tankbelege | `tankbelege` | 1222, 1609-1830 | 3 KPI, 2 Sec, ~8 boutons par ligne, 3 modes |
| LNW-Vorbereitung | `lnw` | 1228, 1269-1291 | LnwTab (voir D) |
| Postfach | `postfach` | 1234, 1294-1314 | LP (voir C) — **sans pastille** |
| Sakra-Kanal | `kanal` | 1236, 1416 | SakraKanal |
| Sakra-Qualität | `qualitaet` | 1237, 1422 | tableau 6 colonnes |
| Dateien | `dateien` | 1238, 1448-1516 | 4 listes (LN, dérivés, Papierkorb, Tankbelege) |
| Verlauf | `verlauf` | 1239, 1519 | lecture seule |
| LN-Dossier | `dossier` | 1245, 1567 | si prop `dossier` (App:5925) |
| Klassisch | `klassisch` | 1247, 1570 | si prop `klassisch` |

Aucun onglet n'est filtré par profil. Le Teamleiter voit les mêmes 14 onglets que le LN-Manager, mais la plupart des gestes lui sont refusés **au clic** (porte `torWache("ln")`), pas à l'affichage (LMV:631-650, 942-980 : aucune garde d'écran).

### B.3 Quatre navigations pour les mêmes 14 onglets

Cartes `LnBereiche` (1206) · bandeau d'onglets (1207-1247) · bouton de `LnKopf` (LnKopf.jsx:43) · KPI cliquables (1200-1202) · lien des bannières (1166).

---

## C. LN-Postfach (LP), Eingang (ET), factures (RA)

### C.1 LP — monté deux fois
Plein écran : onglet `postfach` de LMV (LMV:1294). Encastré : dans BP (BP:1364-1375), sans `week` → la borne de Deckung par KW (LP:284) ne joue pas.

- **4 lectures** : « Zu tun » (défaut), « Nach Zeitraum », « Deckung », « Eingang » (LP:103-108, 848-858).
- Toujours visibles : bandeau « Lesung unvollständig » (LP:862), **5 compteurs** (LP:531-541), « ＋ Papier-Leistungsnachweis erfassen » (LP:909).
- Barre de filtres : **11 contrôles** (LP:872-903, 1281-1303).
- Ligne de dossier : 4-6 pastilles, signatures, « Nächste Handlung », priorité, **6-7 boutons** (LP:655-707), formulaire Zuordnen (LP:715-776).
- Deckung : 5 compteurs, jusqu'à 4 boutons par attente, « Woche abschließen / wieder öffnen » (LP:1045-1144).

### C.2 ET — lecture seule
Rendu seulement sous LP « Eingang » (LP:870). **Aucun geste** (ET:68 « Die Entscheidungen bleiben im Postfach »). Filtres Zustand (7) / Quelle (5) / Baustelle, 4 groupements, compteurs par source (ET:409-424), 7 sections (eingangNavigation.js:180-195), bloc « Ohne LN » (ET:163-200). Jusqu'à **~20 compteurs** visibles d'un coup.

### C.3 RA
Bloc « RECHNUNG ZUORDNEN » si `darfSchreiben` (RA:198-340) : 1 liste + 3 modes ; **5 KPI** (RA:343-349) ; **5 sections** (RA:352-494), 2-3 gestes par carte.

---

## D. LN-Dossier, LNW, côté Mitarbeiter / Sakra

Autres composants de src/modules/ln/components (lignes) : ErloesSchirm 136, IstNachAblageHinweis 37, KorrekturGrundFeld 58, LnEinreichungen 33, LnKopf 52, LnNachweisListe 126, LnPlanLuecken 35, LnPruefDialog 97, LnPruefPanel 206, LnZentrale 152, NachtraegeAbrechenbar 61, PflichtOffen 104, SakraKanal 220.

| Composant | Monté | Contenu chiffré | Droit |
|---|---|---|---|
| **LnBereiche** | LMV:1206 | 5 cartes (lnBereiche.js:44-60), pastilles `bereichZahlen` (lnBereiche.js:85-87) ; « vorbereitung » et « archiv » **toujours 0** ; les onglets ne sont que dans le tooltip (LnBereiche.jsx:18) | — |
| **LnDossier** (579 l.) | App:14813 via onglet `dossier` | filtres « Alle » + 8 statuts (dossier.js:80-110) ; file à gauche (279-320) ; dossier à droite en **7 blocs** (330-538) dont grille de 8 champs, checklist, pièces, versions, lecteur 3 zooms, décision « Phase » ; **~17 boutons** + 1 par pièce | `darfSchreiben("ln", …)` App:14826 ; décision bloquée tant que toutes les pièces ne sont pas ouvertes (LnDossier.jsx:77) |
| **LnwTab** (517 l.) | LMV:1269-1291 | liste Baustelle (399-410), guide 4 étapes (421-425), Akte (461-467), puis LnwVorbereitung + ErfahrungAbschnitt (510-515) | `darfSchreiben("dateien", drole)` **sans surcharges** (LMV:1283) ; `kannSenden = darfBereich("dokument-senden")` (LnwTab.jsx:110) |
| **LnwVorbereitung** (527 l.) | dans LnwTab | en-tête Vorlage, Empfänger, Periodizität ; 1 carte par période avec chip, « nachziehen », PflichtOffen, « Vorbereitung anlegen / Öffnen / An den Sakra senden » (501-513) | « senden » n'apparaît que si `darfSchreiben` (509) → le droit `dokument-senden` ne sert à rien à l'écran |
| **LnwBearbeiten** (315 l.) | src/modules/dateien/components/DokumentAnsicht.jsx (DKA):1319-1323 derrière « ✎ Bearbeiten » (DKA:1083) | champs + ↺ par champ/cellule ; « Änderungen speichern / Verwerfen / Schließen » (290-308) | DKA:585-588 |
| **SakraLnBereich** (281 l.) — côté Mitarbeiter | App:21500-21502, bouton « ⭐ Leistungsnachweise » si `istLnPflichtig` (App:21481, 21511) | bilan (157-162), cartes par période (175), « 📤 hochladen » / « 🔄 Korrigieren & neu hochladen » / « neu hochladen » / « entfernen » (226-238), groupe « ⛔ Nicht möglich » (253), SakraKanal (275) | `nurLesen` grise tout (SakraLnBereich.jsx:96, 117, 208-238) |

**Signer (Mitarbeiter)** : aucun droit de rôle ; le signataire est le destinataire de la version (`dokumentEmpfaenger`, src/lib/sakra-mappe.js:596-625). Chemin : cloche (zurUnterschrift.js:166) → Heute, carte « Zur Unterschrift » → « Öffnen und unterschreiben » (src/components/SakraMappe.jsx:198-202) → « ✍ In der App unterschreiben » (DKA:1058-1060) → tracé → « Unterschrift speichern » (DKA:1669) : **3 clics + tracé**. Papier : « ⭐ Leistungsnachweise » → « 📤 hochladen » → PDF : **2 clics + fichier**.

**Libérer (chef)** : deux boutons, deux mots — « ✅ Bereit zur Unterschrift » (LP:669-677) et « 🔓 Zur Unterschrift freigeben » (DKA:1095-1104) — même effet (`freigeben` + `zurUnterschriftMelden`).

**Préparer un LNW** : 6 à 7 clics, +3-4 pour corriger, +3 pour la libération formelle dans le Postfach (chemin complet ci-dessus, LnwTab.jsx:400-463 ; LnwVorbereitung.jsx:249-513 ; DKA:1083 ; LnwBearbeiten.jsx:290).

Défauts vus : `monatGeschlossen` jamais passé à LnDossier (App:14813-14838 ; LnDossier.jsx:91, 149) ; `fristTage={null}` figé (App:14824) → « Frist » toujours « unbekannt ».

---

## E. Doublons (même info ou même action à 2 endroits ou plus)

| # | Info / action | Endroits (file:line) | Nb |
|---|---|---|---|
| 1 | Compte « ohne LN » | LnKopf.jsx:33 · LMV:1165 · LMV:1200 · LMV:1209 · pastille Bereich LMV:1206 · LP Deckung LP:1246 · LP Zu tun LP:960 · ET:174 · hors module : GfCockpit.jsx:468, Wochenbilanz 07 | **≥ 8** |
| 2 | « zu prüfen » = **3 ensembles différents** sous un même mot | KPI LMV:1202 (`bilanz`) · LnKopf.jsx:33 (Rückgaben) · badge ar LMV:1207 · pastille LMV:1206 · chips arZentrale.js:56, 63 · ET section 1 | 6 |
| 3 | « Tage komplett » | LnKopf.jsx:34 et :39 · KPI LMV:1203 · pastille LMV:1251 | 4 |
| 4 | « Fehlende anmahnen » | LnKopf.jsx:44 · LMV:1249 | 2 |
| 5 | Accepter un LN | EintragCard « Akzeptieren » LMV:631 · box « Vorschlag akzeptieren » LMV:968 · LP « Annehmen » LP:679 · bloc Zurückgemeldete LMV:1190 | 4 |
| 6 | Refuser / corriger | « Ablehnen » LMV:634 · « Korrektur anfordern » LP:692 | 2 |
| 7 | Zuordnen un LN | LMV:637 · LMV:971-973 · LMV:1093 · LP:663/765 · LnDossier · BP AktionenPanel BP:262 | **6** |
| 8 | Déposer un LN, **3 règles de format** (4 entrées avec le hotfix) | LP:909/931 (PDF seul, même sous AN) · LMV:956/974 + input 1158 (PDF ; [hotfix] photo → PDF sous AN) · BP:587-591 (`image/*,application/pdf`, voie classique ; [hotfix] photo → PDF sous AN, BP:361) · [hotfix] « 📎 LN hochladen » sur chaque ligne de Schicht de l'écran 07 (LMV:694) | 4 |
| 9 | LN venus des Mitarbeiter | `MaAnfragen` LMV:1197 · menu arZentrale.js:52 · LP filtre LP:1281 · ET source « Mitarbeiter » (eingangNavigation.js:123) | 4 |
| 10 | Recherche | SucheKopf LMV:1206 · LnZentrale.jsx:67 · LP:873 · ET:387 | **4** |
| 11 | BoxCard et EintragCard (mêmes cartes, même code) | onglets `zeitraum` + `ar` ; `offen` + `ar` (LMV:1252, 1259, 1321) | 2×2 |
| 12 | « RE setzen » | LMV:681 · RA:371, 486, 519 · BP:615 | 5 |
| 13 | Écrire au Sakra / relancer | EintragCard LMV:643 · BoxCard LMV:942 · onglet Sakra-Kanal LMV:1416 · LP:1220 · « LN anfordern » LMV:954/977 | 5 |
| 14 | Tankbeleg öffnen / löschen / aufheben | Dateien LMV:1512-1513 · Tankbelege LMV:1769-1821 | 3×2 |
| 15 | Sélecteur Zeitraum / A-Nummer (même UI) | LMV:985-1068 · LMV:1685-1739 · RA:222-331 | 3 |
| 16 | Classer par période | LP « Nach Zeitraum » LP:985 · ET groupement KW ET:222 | 2 |
| 17 | Supprimer un fichier LN | LMV:638 · LMV:1459 | 2 |
| 18 | Klassisch | onglet LMV:1247 · LnDossier.jsx:229 | 2 |
| 19 | Doublon de facture (même texte) | RA:478 · BP:1389 | 2 |
| 20 | Libérer pour signature, **2 mots** | « Bereit zur Unterschrift » LP:669 · « Zur Unterschrift freigeben » DKA:1095-1104 | 2 |
| 21 | Cloche « signature demandée », **2 cloches du même type** | zurUnterschrift.js:161-167 (`ln-zur-unterschrift:`) · unterschriftAnfordern.js:219-225 (`ln-unterschrift:`) ; + « An den Sakra senden » sonne aussi (LnwTab.jsx:358-364) | 2-3 |
| 22 | « Öffnen und unterschreiben » côté MA | SakraMappe.jsx:198-202 · :429-433 | 2 |
| 23 | Listes de statuts différentes | dossier.js:61-110 (8 statuts) · LN_STATUS_META logic.js (côté Sakra) · ET 7 sections · LP filtre « Prüfung » 4 valeurs | 4 |
| 24 | Kunde / A-Nr. / Empfänger | LnDossier.jsx:345-356 · LnwVorbereitung.jsx:269, 321-333 | 2 |

---

## F. Chemins des gestes réels (clics depuis le menu « Leistungsnachweise »)

| Geste | Chemin | Clics | file:line |
|---|---|---|---|
| **Signer un LN** | Rien ne se signe sur l'écran du manager. Libérer : Postfach → dossier → « ✅ Bereit zur Unterschrift ». Envoyer : LNW-Vorbereitung → Baustelle → « Vorbereitung anlegen » → « An den Sakra senden ». Signé chez le Sakra / MA : voir D. | 3 / 4 | LP:669-677 ; LnwTab.jsx:403 ; LnwVorbereitung.jsx:499-513 |
| **Déposer un LN au Postfach** | (Bereich) → Postfach → « ＋ Papier-LN erfassen » → fichier ; puis « 🗂 Zuordnen » → Baustelle → 2 dates → « Zuordnung bestätigen » | 3 + fichier, **+5 à 6** pour ranger | LMV:1234 ; LP:909, 931, 663, 765 |
| (variante) | Ohne LN (Zeitraum) → BoxCard → « LN selbst hochladen » | 2 + fichier | LMV:956/974, 1158 |
| **Préparer un LNW** | LNW-Vorbereitung → Baustelle → (Akte anlegen) → « Vorbereitung anlegen » | 3-4 | LMV:1228 ; LnwTab.jsx:463 ; LnwVorbereitung.jsx:501 |
| **Rapprocher une facture** | Rechnungen → « ✓ Bestätigen & RE setzen » (1:1) ; autre facture : +2 ; manuel : 6 ; autre KW : +1 | **2 à 6** | LMV:1219 ; RA:371-372, 204-247, 398 |
| **Traiter l'Eingang** | Postfach → « Eingang » (lecture seule, aucun bouton) → retour « Zu tun » → recherche du dossier → « Annehmen » → modale | **6 à 7, avec rupture** | LP:857, 870, 849, 873, 679 ; LnPruefDialog.jsx:46-90 |
| (variantes parallèles) | Ausgabe·Rückgabe → menu → chip → « Details & Aktionen » → « Akzeptieren » ; ou Nach Tag → « Akzeptieren » | 4-5 / 2 | LnZentrale.jsx:92, 119 ; LMV:631 |

---

## G. Interrupteurs existants

- Aucun `read_from` dans LMV, management.js, postfach.js, eingangNavigation.js, postfachRadar.js (calculs purs).
- Modèle à suivre : `readFromKarte()` de src/data/backendFlag.js, p. ex. src/modules/ln/anforderungSchliessen.js:15-20 (`read_from["ln:anforderung_schliessen"]`, AUS par défaut).
- Autres : `read_from["ln_ma_digital"]` (maDigital.js), `read_from["kvs:dokumente"]` / `dokumente:koepfe` (LP:175 ; src/lib/dokument/listenLeser.js:2-46), `backendFuer("ln")` (repository.js:44).
- Props-interrupteurs : `dossier`, `klassisch` (LMV:1245-1247) ; `lnZiel` / `lnZielReiter` (LMV:318 ; lnBereiche.js:73) ; LP `sichtAnfang`, `achseAnfang`, `eingebettet` (LP:153-187).

## H. Défauts relevés en passant (hors périmètre, à signaler à M2)

1. LMV:1283 : `darfSchreiben("dateien", drole)` **sans** `schreibrechte` (les l. 210-211 les passent) → surcharge de la matrice ignorée pour LnwTab.
2. Gestes de décision (Akzeptieren, Ablehnen, Neu zuordnen, actions de box) offerts sans garde d'écran : refus seulement au clic.
3. Annehmen dans LP relève du domaine `dateien` (9 profils) alors que RA exige `ln` (3 profils).
4. BP accepte une image comme LN (BP:587-591), LP l'interdit (LP:74-78). [hotfix] Sous AN, l'image est convertie en PDF (BP:361) ; sous AUS, le défaut reste.
5. Code d'interface mort : `eingangFiltern`, `eingangsTafel`, `kwAuswahl` (eingangNavigation.js:487, 597, 309).
