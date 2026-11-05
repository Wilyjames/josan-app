**dimension**: L'APP MITARBEITER (portail du salarié : téléphone d'abord, bureau aussi) — coque MaSchlank, function MA et ses 7 onglets, MaPlan/carte de Schicht, Stunden, Chat, Material, Anträge, Profil, feuilles ma-*.js, boot
**resume**: FAIT MESURÉ : l'arbre de travail est identique à app-aktuell = origin/audit/integration-20261104 (3028c797, 05.11). Le portail MA vit dans src/legacy/App.jsx : function MA l.19530-20087 (557 lignes, 12 useState, 7 useEffect, 11 useMemo, 2 useQuery, 35 % de lignes de commentaire), MaPlan l.20492-21221 (729 lignes, 36 % de commentaires), MaStunden 164 l., MaChat 82 l., MaAntraege 95 l., MaProfil 307 l., FirstLogin 42 l., AntragModal 221 l., trois panneaux Profil (Unterkunft 97, Fahrgemeinschaft 155, Fahrzeug 153) : ≈ 2 600 lignes de code MA dans le monolithe (≈ 12 % de 22 520), plus ≈ 1 150 lignes hors monolithe (src/ma, src/modules/ma, LageMitarbeiter 303 l., maStartPlan 123 l.). Entrée : AuthGate.jsx:1108 choisit MaSchlank (coque de 74 lignes, 7 onglets, charge App.jsx en arrière-plan) ou App selon le commutateur ma_schlank (Prod AUS, Staging AN, lib/maSchlank.js:17-22) ; depuis le 05.11 toute connexion repart sur l'accueil (lib/startAnsicht.js), qui pour le MA est /ma/plan (lib/maStartPlan.js, MA_START_REITER="plan", 03.11). L'onglet de départ a changé trois fois en quatre jours (30.10 plan → 02.11 heute → 03.11 plan) et un onglet « Start » créé le 02.11 a été reverté le même jour ; le 01.11 compte dix hotfix ma-plan successifs (Billet navy → rouge, Woche quer → vertical, Deine Woche retirée puis réintroduite le 03.11 comme calendrier). Le rendu de MA : header .mahead collant (logo, salutation selon l'heure, nom, « Josan-Bahnbetrieb », boutons Tutorial/Suche/cloche/avatar/sortie), nav .tabbar fixée en bas (7 onglets avec icône SVG + libellé, badges Chat et Material ; en bas aussi au bureau ≥ 900 px), .macontent[data-ma-tab] avec padding-bottom 130 px, bande Josan compacte en fin de chaque onglet (Wortlaut 556), bouton Josan flottant qui s'écarte au scroll. L'onglet Heute empile six blocs (LageMitarbeiter = salutation + nächste Schicht + « Jetzt zu tun » + 7 jours + « Deine Lage » repliée ; PushEinladung ; SakraMappe à dix sections ; AssistentFrage ; MaAbweichungMelden ; MaGrosseWarnung). L'onglet Plan empile : sélecteur de semaine, MaWocheKalender (7 jours + UNE prochaine action avec CTA), Zeiterfassung sakra (si Sakra du jour), Heldenkarte rouge « nächste Schicht » avec compte à rebours, Erinnerungen & Anfahrt (ics, Push, Fahrzeug), Freie Tage, ligne LN/Tankbeleg, GanzeWocheLeiste, compteur, cartes par jour (repliées sauf aujourd'hui), barre d'état, Notfall (112, Geschäftsführung, Standort). Une carte de Schicht dépliée porte 12 `<button` + 4 liens + 3 inputs dans App.jsx plus le tri-état SchichtBestaetigung (3 boutons visibles, formulaire de refus) : pour un Sakra aujourd'hui avec deux collègues ≈ 21 contrôles sur une seule carte. Le Profil est une colonne de 16 sections (12 `<Sec>` dans MaProfil + Fahrzeug, Unterkunft, Fahrgemeinschaft, MeineUnterschriften), 14 boutons, 9 inputs. Anträge : 9 tuiles (Kraftstoff, LN si Sakra, Urlaub, Krankmeldung, Gespräch, Sonstiger Antrag, Schicht-Tausch, Vorschuss, Check-in) + trois listes. La mise en forme MA est répartie sur cinq couches successives : base styles.js (.maapp 180 occurrences, .tabbar 72 règles, bloc WORTLAUT 444 l.19527-19730), puis ma-start.js (506 l., 79 règles .mcard, placée EN TÊTE de QUALITAET_CSS), maWoche.js (79), maPremium.js (132, uniquement les onglets ≠ heute/plan), startseiteReal.js (244), maPlanFein.js (250, 98 règles .mcard, dernière de la cascade) : la même carte est redéfinie quatre fois. Il reste 109 émojis dans le code MA (hors commentaires), 80 styles inline, des couleurs en dur dans la base (dégradés .next-card, .notfall #FDF0EE, tabbar bureau #667386/#775A20) alors que les quatre feuilles de novembre sont 100 % jetons. Boot : mesure de référence 28.10 kalt 14,4 s / 2,1 Mo gz (chunk geteilt 1,2 Mo, 9,3 s) ; chaîne mitarbeiter/390 « bedienbar » 5 068 ms (PERF-BOOT-MESSUNG.json:4443), coque ma_schlank 2 194 ms (local, 29.10) ; la remise Deploy du 01.11 note en prod « Boot 12–20 s, Plan kalt 6–7 s, Material 14–17 s ». L'interface est allemande, une seule langue depuis le 26.10 (tt = identité ; 554 appels tt( dans la zone MA). 775 fichiers de bancs, 27 nommés ma/mitarbeiter + design-0311/ma-plan-design, hotfix-0311-ma-woche, wortlaut-444, wortlaut-556, maapp-sticky-opaque, ext11.ma-mobil-390. LIMITE : le dépôt est shallow (344 commits), le churn par fichier n'est pas mesurable ici.

## inventaire

### [1]
**element**: Coque mince MaSchlank (7 onglets, charge App.jsx, zéro contenu propre)
**ou**: src/ma/MaSchlank.jsx:1-74 ; src/ma/maSchale.js:1-32
**fait**: FAIT : imports limités au start-chunk ; MA_REITER = heute, plan, stunden, chat, material, antr, profil (maSchale.js:13) ; MA_START_REITER = "plan" (maSchale.js:12, 03.11 Inhaber). Deep-link (?Suche, #Anker, autre route) → App directe (ortFuerSchale).

### [2]
**element**: Commutateur ma_schlank
**ou**: src/lib/maSchlank.js:1-72
**fait**: FAIT : Prod AUS, Staging AN (VITE_MA_SCHLANK ou host staging) ; schaleNehmen (l.52-62) évite le remount K4 (29.10 : menu 1,2 s absent, 15 requêtes rejouées). Aucune config VITE_MA_SCHLANK dans le dépôt (seul .env.example).

### [3]
**element**: Aiguillage AuthGate
**ou**: src/AuthGate.jsx:98-106, 609-610, 1108
**fait**: FAIT : l.1108 startseiteBeiAnmeldung (05.11) puis Einstieg = schaleNehmen(...) ? MaSchlank : App ; l.609 maStartVorladen + rechteWecken avec le profil ; l.98 préchargement App ou MaSchlank selon letzteRolle.

### [4]
**element**: Onglet de départ et adresse
**ou**: src/lib/maStartPlan.js:1-123 ; src/lib/navigation/adresse.js:211-235 ; src/lib/startAnsicht.js:1-30
**fait**: FAIT : /ma/<tab> pour les 7 onglets (N6, clause 407) ; MA_START_ADRESSE=/ma/plan ; planFokusScharf roule la carte du jour (mcard-flash, 60 s de garde, toute geste l'arrête). Historique : 30.10 plan (r363.2) → 02.11 heute (r363.8) → 03.11 plan. startAnsicht.js : à chaque connexion le chemin redevient « / » (05.11).

### [5]
**element**: Préchargement des chunks Heute
**ou**: src/lib/maStartVorladen.js:1-22
**fait**: FAIT : 3 modules préchargés avec le profil : SakraMappe.jsx, MaAbweichungMelden.jsx, AssistentFrage.jsx.

### [6]
**element**: function MA (coque du portail)
**ou**: src/legacy/App.jsx:19530-20087
**fait**: FAIT : 557 lignes, 46 props ; états : tab, maDokId, modal, antrOeffne, schichtZiel, matDeepId/Unit, fzDeepId, sakraMappeFn, maSuche, maOrtGelesen, maUhr (re-render chaque minute, l.19543) ; history pushState/popstate (l.19555-19568) ; nurLesen = vue empruntée (l.19573) ; submit des Anträge avec gardes S23/S25/S37 (l.19675-19770) ; vœu d'anniversaire (l.19771-19782).

### [7]
**element**: Header .mahead
**ou**: App.jsx:19793-19864 ; styles.js:790, 1317, 3554-3558
**fait**: FAIT : gauche LogoChip 24 + .ma-gruss (Schöne Nacht/Guten Morgen/Hallo/Guten Tag/Guten Abend, Wortlaut 444) + .ma-name + .ma-sub « Josan-Bahnbetrieb » ; droite : bouton 🎓 Tutorial (Wortlaut 346/364), TutorialAnstoss (K16, drapeau fermé), 🔎 Suchen (Ctrl/Cmd+K), NotificationBell (bestätigen/ablehnen depuis la cloche, l.19826-19854), Avatar 36, bouton sortie. Fond navy dégradé #17212F→#111926 (3554), sticky z-20.

### [8]
**element**: Barre d'onglets .tabbar
**ou**: App.jsx:19870-19875 ; styles.js:804-807, 4015, 4146-4156, 4343 ; maPremium.js:26-38
**fait**: FAIT : 7 boutons icône I.check/plan/clock/chat/box/inbox/user + libellé ; badges .tab-badge Chat (dispoUnread) et Material (maMatOffen) ; position:fixed bottom, max-width 520 ; ≤ 390 px police fs-3xs ; ≥ 900 px reste EN BAS (4150), boutons en ligne, couleurs hex (#667386, #17263A, #775A20, dégradé #FBF5E7→#F2E5C6) ; maPremium : min-height 60, pille sur l'actif. 72 règles .tabbar dans styles.js + 13 dans maPremium.

### [9]
**element**: Contenu .macontent et bande Josan
**ou**: App.jsx:19876, 20052 ; styles.js:794, 1319, 1710 ; ma-start.js:341-347, 442
**fait**: FAIT : data-ma-tab={tab} (sélecteur de maPremium) ; padding 14px 14px 130px ; ≥ 900 px max-width 1180 ; .jd-band-ende (JosanBand kompakt) en fin de chaque onglet sauf document ouvert (Wortlaut 556) ; JosanKnopf rolltWeg (App.jsx:20073) .

### [10]
**element**: Onglet Heute (empilement)
**ou**: App.jsx:19922-19963 ; src/modules/smart/components/LageMitarbeiter.jsx:1-303 ; src/components/SakraMappe.jsx:1-28 ; src/modules/notifications/components/PushEinladung.jsx:1-35
**fait**: FAIT : ordre = LageMitarbeiter (Begrüßung date/KW/salutation ; carte « Nächste Schicht » cliquable → Plan avec countdown et pille bestätigt ; « Jetzt zu tun » : bestätigen, weitere, unterschreiben, LN hochladen, points Kompass, Nachweise ; « Deine nächsten 7 Tage » ; <details> « Deine Lage » horizons + dimensions) → PushEinladung (si statut inaktiv, « Später » 14 j) → SakraMappe (10 sections, « nicht gemessen » si non lu, UnterwegsLeiste hors-ligne) → AssistentFrage (champ question Josan) → MaAbweichungMelden (QM4) → MaGrosseWarnung (LN/Tankbeleg, role=alert). MaDokument remplace la Mappe quand un document est ouvert (ma-dokument-tor).

### [11]
**element**: MaPlan (onglet Plan)
**ou**: App.jsx:20492-21221
**fait**: FAIT : 729 lignes, 9 useState ; ordre du rendu : .ma-week (WeekPicker + « n Einsätze · h ») l.20785 ; MaWocheKalender « Deine Woche » + naechsteAktion + CTA l.20786 ; Zeiterfassung sicht=sakra si Sakra aujourd'hui l.20798 ; .mpl-seite : Heldenkarte .next-card (toujours rouge, 01.11) ou « Noch keine neue Schicht geplant » l.20819-20848, MaErinnerungen l.20853, MaFreieTage l.20856, lnZeile ; .mpl-haupt : GanzeWocheLeiste sammeln=false l.20867, MaBestZaehler l.20873, .mdays cartes repliées sauf aujourd'hui (mcAuf) ; cbar statut l.21066 ; .notfall l.21096 ; modals LN (DatumFeld, PDF seul) l.21115 et Problem l.21123.

### [12]
**element**: Carte de Schicht .mcard
**ou**: App.jsx:20900-21131 (232 lignes) ; src/modules/bestaetigung/components/SchichtBestaetigung.jsx:39-180
**fait**: FAIT (grep sur la plage) : 12 `<button`, 4 `<a className`, 2 `<input className`, 1 checkbox + 6 `<button` dans SchichtBestaetigung. Contenu : titre+pille horaire+wchip ; fonction, Kunde·A-Nr, « Details ▾ » ; Treffpunkt + Karte/Route ; Ansprechpartner ; Sakra + tel ; MaSchichtInfo (équipe, voiture, matériel, Wortlaut 552/554) ; SchichtUnterkunft ; hinweis ; kritisch ; tri-état Bestätigen/unsicher/Ablehnen (grille 3 colonnes, maPlanFein ④) ; RichtigstellungMarke ; .mc-actions : tel AP, 3 boutons anwesen unterwegs/vor Ort/feierabend (aujourd'hui) ; « Team melden (Sakra) » 2 boutons par collègue ; LN : fehlt/hochladen/digital erfasst/entfernen ; Ist : Zeiten erfassen → von/bis/speichern + Differenz ; « Problem melden » ; « Kann nicht » ; accordéons PSA (+checkbox) et Sicherheit.

### [13]
**element**: Pièces pures du Plan
**ou**: src/modules/ma/maPlanLogik.js:1-83 ; maPlanSchirm.jsx:1-170 ; maWocheKalender.jsx:1-69
**fait**: FAIT : naechsteAktion (bestaetigen/gesperrt/geaendert/ok/vorbei/leer) ; wochenBlickTage ; MaIcon = 24 icônes trait SVG (03.11 « tout est grossier ») ; MaErinnerungen (Wecker .ics, Push, Fahrzeug) ; MaFreieTage ; MaLnZeile ; MaWochenBlick (01.11, retiré du Plan mais le composant reste) ; MaWocheKalender (7 jours, un CTA).

### [14]
**element**: MaStunden
**ou**: App.jsx:21221-21385
**fait**: FAIT : .geld-hero (NETTO-ARBEITSSTUNDEN du mois, Gesamt), seg2 Tag/Woche/Monat, Sec VERLAUF (lignes cliquables → Plan onZuSchicht), Sec NETTO-STUNDEN JE WOCHE (Spark), Sec URLAUB & STUNDENKONTO (lit le Konto de la Verwaltung, n°73/n°235). Aucune saisie ici : l'Ist-Zeit se déclare sur la carte du Plan.

### [15]
**element**: MaChat
**ou**: App.jsx:21385-21467 ; src/modules/chat/components/MaChatSchichten.jsx ; src/modules/anschlaege/components/MaAnschlaege.jsx
**fait**: FAIT : seg2 « 👥 Schichten » / « Disposition » ; MaAnschlaege (Schwarzes Brett, gelesen & verstanden) ; fil Dispo en bulles, textarea 3 lignes, sélecteur de sujet (TOPICS), édition/suppression 30 min ; hint « Das Thema steuert, wer antwortet ».

### [16]
**element**: Material (onglet)
**ou**: src/modules/material/components/MaterialMaBereich.jsx:1-7, 92
**fait**: LECTURE : scan QR (?mat=<id>&unit=), « Mein Material » (à rapporter, badge sur l'onglet), Verlauf personnel ; maPremium ⑦ .ma-mat-hero/.ma-mat-scan.

### [17]
**element**: MaAntraege
**ou**: App.jsx:21467-21562 ; KraftstoffBereich.jsx:1-5 ; SakraLnBereich.jsx:36 ; MaSonstigeAntraege.jsx:1-5
**fait**: FAIT : 9 tuiles .antr-btns.four (Kraftstoff → stepper 5 étapes ; Leistungsnachweise si Sakra ; Urlaub, Krankmeldung, Gespräch, Sonstiger Antrag → AntragModal ; Schicht-Tausch, Vorschuss, Check-in → MaSonstigeAntraege) ; liste LN-Anfragen ; liste « meine » avec st-chip ; MaStellungnahme et MaNkErklaerungen rendus en plus sur l'onglet (App.jsx:19999-20002).

### [18]
**element**: AntragModal
**ou**: App.jsx:21911-22132
**fait**: FAIT : 221 lignes, 7 useState, 6 types (urlaub, krank+AU, gespraech, vorschuss, sonstige, tausch) dans un seul composant ; brouillon à identité stable (S37) ; horodatage du geste.

### [19]
**element**: MaProfil + panneaux
**ou**: App.jsx:21562-21869 ; 20087-20492 ; src/modules/ma/MeineUnterschriften.jsx
**fait**: FAIT : 12 <Sec> dans l'ordre : PROFILFOTO, JOSAN FOLGEN, MEINE LOHNABRECHNUNGEN, MEINE DATEN, MEINE NACHWEISE, MEINE UNTERWEISUNGEN & SCHULUNGEN, ANZEIGE (thème, taille %, police « Wie im Haus », 24.09 ordre Wilfrid), GEBURTSTAG & NOTFALLKONTAKT, MEINE VERFÜGBARKEIT 3 WOCHEN, BENACHRICHTIGUNGEN, Profil wechseln, Passwort ändern ; puis MEIN FAHRZEUG (monté sur TOUS les onglets, prop sichtbar, App.jsx:20036), MEINE UNTERKUNFT, MEINE FAHRGEMEINSCHAFT, MeineUnterschriften = 16 sections, 14 boutons, 9 inputs.

### [20]
**element**: FirstLogin
**ou**: App.jsx:21869-21911
**fait**: FAIT : modal 2 étapes (Geburtstag, Notfallkontakt), « Später einrichten » ; pas rendu en vue empruntée.

### [21]
**element**: Recherche MaSearch
**ou**: src/components/MaSearch.jsx:1-16 (137 l.)
**fait**: FAIT : Schichten, matériel, Anträge, chats ; Ctrl/Cmd+K ; onNavigate(tab, ziel).

### [22]
**element**: Garde de session
**ou**: src/components/SitzungsWache.jsx:1-14 ; App.jsx:19791
**fait**: FAIT : 25 min d'inactivité → déconnexion (Wilfrid 07.10), bande d'avertissement respectant la zone sûre.

### [23]
**element**: Feuilles MA et ordre de cascade
**ou**: src/styles/qualitaet.js:21, 178 ; styles.js:6, 21440
**fait**: FAIT : QUALITAET_CSS = MA_START_CSS + MATERIAL_UX_CSS + Q… + WOCHENPLAN + STARTSEITE + LN_* + MODUL_PREMIUM + MENUE_ZENTRALEN + DUNKEL + MA_WOCHE + HAUT_DE_GAMME + MA_PREMIUM + MITTEILUNGEN + ZENTRALE_V2 + STARTSEITE_FEIN + STARTSEITE_REAL + MA_PLAN_FEIN + SCROLL_FEIN + … + BREITE_FEIN ; le tout concaténé après styles.js (21440 l.) et TABLET_CSS.

### [24]
**element**: ma-start.js (K1-MA-PREMIUM 31.10)
**ou**: src/styles/ma-start.js:1-506
**fait**: FAIT : 269 occurrences .maapp, 79 .mcard, 14 animations / 5 keyframes (entrée en cascade des cartes, HEUTE pulsant), 9 @media, 0 règle dark (jetons) ; Heldenkarte navy prévue ① mais rendue rouge par l'ordre du 01.11 dans App.jsx.

### [25]
**element**: maPlanFein.js (DESIGN PLAN 03.11)
**ou**: src/styles/maPlanFein.js:1-250
**fait**: FAIT : 98 règles .mcard, 7 @media, 5 dark ; ≥ 1100 px grille 2 colonnes (page gauche collante / jours droite) ; tri-état 3 colonnes ; icônes 16 px ; Notfall sans rose. Dernière feuille MA de la cascade.

### [26]
**element**: maPremium.js (03.11)
**ou**: src/styles/maPremium.js:1-132
**fait**: FAIT : S = .macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan]) ; tabbar, .sec cartes radius 22, .geld-hero, 9 tuiles Anträge min-height 104, chat, material ; 13 règles .tabbar ; 5 dark.

### [27]
**element**: maWoche.js / startseiteReal.js
**ou**: src/styles/maWoche.js:1-79 ; src/styles/startseiteReal.js:1-244
**fait**: FAIT : .mwk calendrier 7 colonnes (min-height 84), .mwk-aktion/.mwk-cta ; startseiteReal = « Heute » MA (classes sx-*), 4 @media, 0 dark (jetons).

### [28]
**element**: Bloc WORTLAUT 444 dans styles.js
**ou**: src/styles.js:19527-19730 ; docs/AUTOPILOT/MA-444/RELEVE.md
**fait**: FAIT : ≈ 200 lignes sous .maapp (graisses 600/800, plus de 900 ; cibles 44 px ; barre sans aplat). Relevé 08.10 : graisses lourdes 1 052 → 40, gestes < 44 px 48 → 0, cadres dans cadres 160 → 106, couleurs hors jetons 2 213 → 1 819 (28 vues).

### [29]
**element**: Base MA dans styles.js (couleurs en dur)
**ou**: styles.js:789-847, 1200, 1317-1324, 1609, 1683-1693, 4146-4156
**fait**: FAIT : .maapp max-width 520 ; .mcard border-left 4px prim (837, annulé ensuite) ; .next-card dégradés #7A1A1A/C.red, #9A4E17/C.amber ; .btn-problem #EACBCB ; .notfall #FDF0EE/#F3D1CC ; dark en hex #10151D/#141922/#241719 ; 16 règles [data-theme=dark] .maapp/.macontent/.mcard/.tabbar.

### [30]
**element**: Émojis et styles inline
**ou**: App.jsx:19510-22132 (node regex \p{Extended_Pictographic})
**fait**: FAIT : 109 émojis hors commentaires (Sec n="☺" "📱" "🎓" "🛡" "🎨" "🌐" "📅" "🔔" "🔀" "✱", tuiles Anträge ⛽⭐🏖🤒💬📝🔄💶📍, 🎂, 🚨, ⛽, ⚑, 🌿, 📎) ; 80 `style={{` ; 11 no-print ; 5 modal-bg. Le Plan a été converti aux MaIcon (03.11), pas Profil/Anträge/Chat/Stunden.

### [31]
**element**: Boot et poids
**ou**: scripts/r355/ma-boot-bank.mjs:1-45 ; docs/PERF-BOOT-MESSUNG.json:4443, 4756-4790 ; docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-01.md « Tempo-ROT » ; commit 75c5a0f8
**fait**: FAIT : 28.10 kalt 14 407 ms, 2 104 Ko gz (chunk geteilt ≈ 1,2 Mo gz, 9,3 s à 200 Ko/s) ; budget 600 Ko gz ; chaîne mitarbeiter/390 bedienbar 5 068 ms (maske 1203, menue 4265, 8 vagues) ; ma_schlank AN local : 2 048 ms desktop / 2 194 ms 390 ; prod 01.11 : Boot 12–20 s, Plan kalt 6–7 s, Material 14–17 s ; 04.11 menu 2 722 → 2 192 ms ; 53 `faul(` (écrans paresseux) dans App.jsx.

### [32]
**element**: Hors-ligne / file d'attente
**ou**: App.jsx:19689 (anhangOderOhneNetz), 20617 (rueckmeldung), 20760 (wartetInSchlange) ; src/lib/ehrlicheRueckmeldung.js:21 ; src/components/UnterwegsLeiste.jsx:1-14 ; public/sw.js:1-6
**fait**: FAIT : 13 occurrences hors-ligne dans la zone MA ; Krankmeldung part sans photo hors réseau et le dit ; toasts « wartet » ; SW : assets cache-first, pages network-first avec échéance, Supabase non intercepté ; la bande « Unterwegs » (copie locale, gestes en attente) n'existe que dans la Sakra-Mappe.

### [33]
**element**: Push (trois portes)
**ou**: LageMitarbeiter.jsx:263 (PushEinladung) ; maPlanSchirm.jsx:100 (btn-notif) ; App.jsx:21852 (Sec BENACHRICHTIGUNGEN)
**fait**: FAIT : trois endroits pour activer le Push ; PushEinladung.jsx:5-7 : « nur 5 Geräte haben ein Abo » (prod 02.11).

### [34]
**element**: Notifications / deep-links
**ou**: App.jsx:19826-19860, 19613-19624
**fait**: FAIT : cloche ouvre l'onglet (maZielTab), le Bereich/modal, la semaine et déplie la Schicht (schichtZiel → mcard-flash) ; ?mat= et ?fz= scannés ouvrent Material/Fahrzeug.

### [35]
**element**: Vue empruntée (viewAs)
**ou**: App.jsx:19573, 19879-19882 ; roles.js maAnsichtSchreibrecht
**fait**: FAIT : nurLesen rend tout inerte avec le mot MA_ANSICHT_SPERRWORT (n°303, Wortlaut 162) ; bandeau « 👁 Nur-Ansicht » en haut du contenu.

### [36]
**element**: Plateformes
**ou**: capacitor.config.json ; public/manifest.webmanifest:8-14 ; public/sw.js
**fait**: FAIT : appId de.josancockpit.app, iOS backgroundColor #0A1523, Push natif ; PWA standalone, theme_color #0A1523, start_url « / ».

### [37]
**element**: Bancs MA
**ou**: src/__tests__
**fait**: FAIT : 775 fichiers ; 27 nommés ma/mitarbeiter ; design-0311/ma-plan-design.test.jsx, hotfix-0311-ma-woche.test.jsx, wortlaut-444-mitarbeiter, wortlaut-556-josan-nie-oben, maapp-sticky-opaque, ext11.ma-mobil-390, k3-ma-start-plan, r355-ma-schlank-*, k4-ma-schlank-kein-remount, r3637-ma-plan-schirm, r3638-ma-plan-blick, hotfix-0211-ma-kw-aktuell.

### [38]
**element**: Historique (origin/main) du 01-02.11
**ou**: git log origin/main -40
**fait**: FAIT : 10 commits hotfix(ma-plan) le 01.11 (4055edad couleur → c23ef783 raffiné → de8ef3ef Billet navy → d36cf9ce retour 26.10 → 3ede8152 Bestätigen vert → e70d8848 LN sous Freie Tage → b1fe8de8 Woche quer + cartes côte à côte → 07537263 Wochenleiste retirée → 971380f7 cartes verticales) ; 02.11 : onglet Start 6abec61c reverté 91f36a26, main restauré 96c9acc9 après qu'un vieux code (15.07) a été publié en prod.

## mesures

### [1]
**quoi**: Taille de function MA
**valeur**: 557 lignes (19530-20087), 12 useState, 7 useEffect, 11 useMemo, 2 useQuery, 196 lignes de commentaire (35 %)
**commande**: grep -n 'function MA(' ; awk NR range | grep -o 'useState(' | wc -l

### [2]
**quoi**: Taille de MaPlan
**valeur**: 729 lignes (20492-21221), 9 useState, 2 useEffect, 4 useMemo, 1 useQuery, 265 lignes de commentaire (36 %)
**commande**: awk 'NR>=20492&&NR<=21221' | grep -c '^\s*//'

### [3]
**quoi**: Autres sous-fonctions MA
**valeur**: MaStunden 164 · MaChat 82 · MaAntraege 95 · MaProfil 307 · FirstLogin 42 · AntragModal 221 · MaUnterkunftPanel 97 · MaFahrgemeinschaftPanel 155 · MaFahrzeugPanel 153 · MaGrosseWarnung 20 ; total ≈ 2 620 lignes dans App.jsx (22 520)
**commande**: grep -n '^function Ma' src/legacy/App.jsx ; différences de lignes

### [4]
**quoi**: Code MA hors monolithe
**valeur**: MaSchlank 74 + maSchale 32 + maSchlank 72 + maStartPlan 123 + modules/ma 543 (maPlanSchirm 170, maPlanLogik 83, maWocheKalender 69, MeineUnterschriften 39+89, maVers 77, lnZiel 16) + LageMitarbeiter 303 ≈ 1 150 lignes
**commande**: wc -l src/ma/* src/modules/ma/* src/lib/maStartPlan.js src/lib/maSchlank.js src/modules/smart/components/LageMitarbeiter.jsx

### [5]
**quoi**: Sections du Profil
**valeur**: 12 <Sec> dans MaProfil + 3 panneaux (<Sec> MEIN FAHRZEUG, MEINE UNTERKUNFT, MEINE FAHRGEMEINSCHAFT) + MeineUnterschriften = 16 sections ; 14 <button>, 9 <input>, 1 JosanWahl dans MaProfil
**commande**: awk 'NR>=21562&&NR<=21869' | grep -c '<Sec '

### [6]
**quoi**: Contrôles sur une carte de Schicht (App.jsx 20900-21131)
**valeur**: 12 <button + 4 <a className + 2 <input + 1 checkbox ; SchichtBestaetigung.jsx 6 <button (3 visibles) ; les boutons anwesen (×3) et Team melden (×2 par collègue) sont des map : ≈ 21 contrôles pour un Sakra aujourd'hui avec 2 collègues
**commande**: awk 'NR>=20900&&NR<=21131' | grep -o '<button' | wc -l

### [7]
**quoi**: Blocs empilés sur Heute
**valeur**: 6 (LageMitarbeiter, PushEinladung, SakraMappe, AssistentFrage, MaAbweichungMelden, MaGrosseWarnung) + bande Josan
**commande**: lecture App.jsx:19922-19963

### [8]
**quoi**: Tuiles Anträge
**valeur**: 9 (8 si pas Sakra) + 2 listes + MaStellungnahme + MaNkErklaerungen
**commande**: lecture App.jsx:21498-21512

### [9]
**quoi**: Boot MA (banc 28.10)
**valeur**: kalt 14 407 ms, JS 2 104 Ko gz ; chunk geteilt ≈ 1,2 Mo gz ≈ 9,3 s ; budget 600 Ko gz ; seuils kalt 5 000 / warm 3 000
**commande**: sed -n 1,45p scripts/r355/ma-boot-bank.mjs

### [10]
**quoi**: Boot MA (PERF-BOOT-MESSUNG.json)
**valeur**: chaîne mitarbeiter/390 bedienbar 5 068–5 371 ms (menü 4 265, 8 vagues) ; ma_schlank AN local 2 048 ms desktop / 2 194 ms 390 (29.10)
**commande**: grep -n bedienbar docs/PERF-BOOT-MESSUNG.json | tail

### [11]
**quoi**: Boot MA mesuré en prod (remise Deploy 01.11)
**valeur**: Boot 12–20 s · Plan kalt 6–7 s · Material 14–17 s · Stammdaten 7–9 s
**commande**: docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-01.md « Tempo-ROT »

### [12]
**quoi**: Règles .maapp par feuille
**valeur**: styles.js 180 · ma-start.js 269 · maPlanFein.js 147 · maPremium.js 13 · maWoche.js 6 · zentraleV2 3 · tablet 1 · qualitaet 1
**commande**: grep -c '\.maapp' src/styles.js src/styles/*.js

### [13]
**quoi**: Règles .tabbar
**valeur**: styles.js 72 · maPremium.js 13 ; 0 ailleurs
**commande**: grep -c '\.tabbar'

### [14]
**quoi**: Règles .mcard
**valeur**: ma-start.js 79 · maPlanFein.js 98 · base styles.js l.837, 1324 (+ bloc 444) → la carte est définie en 4 couches
**commande**: grep -c '\.mcard'

### [15]
**quoi**: Lignes des feuilles MA
**valeur**: ma-start 506 · maPlanFein 250 · startseiteReal 244 · maPremium 132 · maWoche 79 · bloc WORTLAUT 444 ≈ 204 (19527-19730) ; styles.js 21 440
**commande**: wc -l src/styles/ma-*.js src/styles/maP*.js …

### [16]
**quoi**: Règles dark par feuille MA
**valeur**: ma-start 0 · maWoche 0 · startseiteReal 0 (jetons) · maPremium 5 · maPlanFein 5 · styles.js 16 ([data-theme=dark] .maapp/.macontent/.mcard/.tabbar)
**commande**: grep -o 'data-theme=dark' | wc -l

### [17]
**quoi**: @media par feuille MA
**valeur**: ma-start 9 · maPlanFein 7 · startseiteReal 4 · maWoche 2 · maPremium 0
**commande**: grep -c '@media'

### [18]
**quoi**: Émojis dans le code MA (hors commentaires)
**valeur**: 109 (App.jsx 19510-22132)
**commande**: node -e regex \p{Extended_Pictographic} sur les lignes non-commentaire

### [19]
**quoi**: Styles inline, modals, no-print, ancres, tt dans la zone MA
**valeur**: style={{ 80 · modal-bg 5 · no-print 11 · data-anker= 31 · tt( 554
**commande**: awk range | grep -o … | wc -l

### [20]
**quoi**: Écrans paresseux
**valeur**: 53 faul( dans App.jsx ; 3 modules MA préchargés avec le profil
**commande**: grep -c 'faul(' src/legacy/App.jsx

### [21]
**quoi**: Hors-ligne dans la zone MA
**valeur**: 13 occurrences wartetInSchlange / OhneNetz / rueckmeldung(
**commande**: awk range | grep -c

### [22]
**quoi**: Langues
**valeur**: 1 (de) depuis le 26.10 ; tt(str)=str ; LANGS=[["de","Deutsch"]]
**commande**: sed -n 1,20p src/i18n.js

### [23]
**quoi**: Bancs
**valeur**: 775 fichiers dans src/__tests__ ; 27 nommés ma/mitarbeiter ; + design-0311/ma-plan-design, hotfix-0311-ma-woche, wortlaut-444, wortlaut-556
**commande**: ls src/__tests__ | wc -l ; grep -ci

### [24]
**quoi**: Instabilité produit du MA (origin/main)
**valeur**: 10 hotfix(ma-plan) le 01.11 ; onglet Start créé + reverté le 02.11 ; onglet de départ changé 3× (30.10 plan, 02.11 heute, 03.11 plan)
**commande**: git log --date=short --format='%h %ad %s' origin/main -40

### [25]
**quoi**: Profondeur git disponible
**valeur**: 344 commits, dépôt shallow (is-shallow-repository = true) ; les fichiers ma-*.js apparaissent tous « créés » le 03.11 → churn non mesurable ici
**commande**: git rev-list --count HEAD ; git rev-parse --is-shallow-repository

### [26]
**quoi**: Relevé Wortlaut 444/447 (08.10, 28 vues)
**valeur**: graisses 650-900 : 1 052 → 40 ; gestes < 44 px : 48 → 0 ; cadres dans cadres : 160 → 106 ; aplats : 321 → 105 ; couleurs hors jetons : 2 213 → 1 819 ; débordements internes 58 → 58
**commande**: docs/AUTOPILOT/MA-444/RELEVE.md

### [27]
**quoi**: Barre d'onglets au téléphone
**valeur**: 7 onglets fixes sur 390 px ≈ 55 px chacun ; ≤ 390 px police fs-3xs, icône 20 px ; libellés nowrap + ellipsis (styles.js:4147)
**commande**: sed -n 4015p ; 4147p src/styles.js

## problemes

### [1]
**titre**: Trop touffu (clause 447) : empilements verticaux sans hiérarchie de navigation
**detail**: FAIT : Profil = 16 sections en une colonne (App.jsx:21562-21869 + panneaux 20036-20051) ; Heute = 6 blocs (19922-19963) dont une Mappe à 10 sections et un champ assistant ; Anträge = 9 tuiles + 3 listes + 2 composants (21498-21512, 19999-20002) ; Plan = 10 blocs avant les cartes. Tout est au même niveau, rien n'est une sous-page ; on y arrive par le défilement seulement.
**gravite**: haute
**ou**: App.jsx:19876-20052

### [2]
**titre**: La carte de Schicht porte jusqu'à ≈ 21 contrôles, tous au même rang
**detail**: FAIT : 12 <button + 4 liens + 3 inputs + tri-état (3) + anwesen (3) + Team melden (2/collègue) sur une seule carte dépliée (20900-21131). L'action essentielle (Bestätigen) côtoie Problem melden, Kann nicht, LN hochladen/digital erfasst/entfernen, Zeiten erfassen, PSA, Sicherheit, tel ×2, Karte. Les boutons secondaires sont des .linkbtn (liens texte) ou .btn-problem pleine largeur : la hiérarchie se lit mal au pouce. Le propriétaire a demandé le 31.10 « zuerst der Plan, dann knappe Hinweise » et le 03.11 « facile à utiliser … on doit facilement se repérer ».
**gravite**: haute
**ou**: App.jsx:20900-21131 ; SchichtBestaetigung.jsx:99-176

### [3]
**titre**: Doublons d'information entre Heute et Plan
**detail**: LECTURE : Heute montre « Nächste Schicht » + countdown + « Deine nächsten 7 Tage » + « Jetzt zu tun » (LageMitarbeiter.jsx:117-262) ; Plan montre la Heldenkarte « NÄCHSTE SCHICHT » + countdown + « Deine Woche » 7 jours + « nächste Aktion » (App.jsx:20786, 20819). Deux cartes « prochaine Schicht », deux bandes de 7 jours, deux « à faire » : le salarié voit la même chose sous deux formes selon l'onglet, et l'onglet d'entrée a changé trois fois.
**gravite**: haute
**ou**: LageMitarbeiter.jsx:117-262 ; App.jsx:20786-20848

### [4]
**titre**: Spécification instable : dix hotfix en un jour, un onglet créé puis reverté, trois onglets de départ en quatre jours
**detail**: FAIT : origin/main 01.11 : 4055edad → c23ef783 → de8ef3ef (Billet navy) → d36cf9ce → 3ede8152 → e70d8848 → b1fe8de8 (Woche quer, cartes côte à côte) → 07537263 → 971380f7 (« en vertical c'était mieux ») ; 02.11 : 6abec61c onglet Start, 91f36a26 revert ; départ plan (30.10) → heute (02.11, deux hotfix) → plan (03.11). Chaque essai laisse une couche CSS (ma-start.js prévoyait la Heldenkarte navy ①, App.jsx la force rouge). Une refonte sans concept validé par le propriétaire AVANT le code reproduira ce cycle.
**gravite**: haute
**ou**: git log origin/main ; ma-start.js:20-23 vs App.jsx:20832

### [5]
**titre**: Cinq couches CSS pour un même écran, et un ordre de cascade contre-intuitif
**detail**: FAIT : .mcard est écrite dans styles.js (837, 1324), le bloc 444 (19527-19730), ma-start.js (79 règles) et maPlanFein.js (98 règles) ; .tabbar dans styles.js (72) puis maPremium (13). MA_START_CSS est concaténée EN TÊTE de QUALITAET_CSS (qualitaet.js:21), avant WOCHENPLAN et DUNKEL, alors que maPlanFein est à la fin (178). Chaque feuille annule la précédente (`.mcard::before{content:none}`, « keine Leiste links (Systemregel) » contredit ma-start ②). Toute règle nouvelle doit connaître les quatre autres.
**gravite**: haute
**ou**: src/styles/qualitaet.js:21,178 ; maPlanFein.js:80-81 ; ma-start.js:24-27

### [6]
**titre**: Boot du salarié : 5 s au banc, 12–20 s mesurés en prod, coque mince éteinte en prod
**detail**: FAIT : ma-boot-bank 28.10 : 14,4 s kalt, 2,1 Mo gz, chunk geteilt 1,2 Mo (9,3 s) ; chaîne 390 : bedienbar 5 068 ms, menu à 4 265 ms, 8 vagues de lecture ; remise Deploy 01.11 : « Boot 12–20 s, Plan kalt 6–7 s, Material 14–17 s » ; MaSchlank (2,2 s) reste derrière ma_schlank = AUS en prod (maSchlank.js:17-22). Le téléphone de chantier charge la Dispo entière pour voir sept onglets.
**gravite**: haute
**ou**: scripts/r355/ma-boot-bank.mjs:6-10 ; PERF-BOOT-MESSUNG.json:4443 ; lib/maSchlank.js:17

### [7]
**titre**: Reliquat « grossier » : 109 émojis, 80 styles inline, couleurs en dur dans la base MA
**detail**: FAIT : le Plan a reçu les MaIcon (03.11) mais Profil (Sec n="☺📱🎓🛡🎨🌐📅🔔🔀✱"), Anträge (⛽⭐🏖🤒💬📝🔄💶📍), Chat (👥), Stunden (⏱, Q, U) gardent les émojis ; .next-card dégradés #7A1A1A, .notfall #FDF0EE, .btn-problem #EACBCB, tabbar bureau #667386/#775A20 (styles.js:810-812, 1200, 1609, 4151-4153) alors que les feuilles de novembre sont 100 % jetons et que docs/DESIGN-PREMIUM.md interdit la couleur en dur.
**gravite**: moyenne
**ou**: App.jsx:19510-22132 ; styles.js:810-812,1200,1609,4146-4156

### [8]
**titre**: Le bureau n'est qu'un téléphone élargi
**detail**: FAIT : ≥ 900 px la barre d'onglets reste fixée EN BAS (styles.js:4150), .macontent max-width 1180 ; seul le Plan a une grille 2 colonnes ≥ 1100 px (maPlanFein ①). Profil (16 sections), Stunden, Anträge restent une colonne centrée. Clause 447 : « mm version dektop..ca doit etre extrement et divinement beau ».
**gravite**: moyenne
**ou**: styles.js:4146-4156 ; maPlanFein.js:40-48

### [9]
**titre**: Trois portes pour le même geste Push ; l'Ist-Zeit n'a pas de porte dans Stunden
**detail**: FAIT : PushEinladung (Heute), bouton .btn-notif (Plan › Erinnerungen), Sec BENACHRICHTIGUNGEN (Profil). Les Istzeiten se déclarent uniquement dans la carte du Plan (App.jsx:21038-21046) ; Stunden ne fait que renvoyer au Plan (onZuSchicht). Un salarié qui veut corriger ses heures du mois dernier doit retrouver la semaine, déplier la carte, cliquer « Zeiten erfassen ».
**gravite**: moyenne
**ou**: LageMitarbeiter.jsx:263 ; maPlanSchirm.jsx:100 ; App.jsx:21852 ; App.jsx:21250-21254

### [10]
**titre**: Lectures montées hors onglet : MaFahrzeugPanel vit sur tous les onglets
**detail**: FAIT : <MaFahrzeugPanel sichtbar={tab==="profil"}> est rendu hors condition (App.jsx:20036) pour servir le deep-link ?fz= ; useFuhrpark() (20340) lit le Fuhrpark à chaque ouverture du portail, même sur Plan. Idem : la Zeiterfassung sakra et SakraMappe se calculent chaque minute (maUhr, maMinute).
**gravite**: moyenne
**ou**: App.jsx:20036, 20340, 19543, 19645

### [11]
**titre**: Barre à 7 onglets de 55 px, libellés tronqués par ellipsis
**detail**: FAIT : .tabbar button span {white-space:nowrap;overflow:hidden;text-overflow:ellipsis} (styles.js:4147) et fs-3xs sous 390 px (4015) ; « Material » et « Anträge » peuvent se tronquer sur un petit téléphone, alors que la clause du 18.07 dit « les noms ne doivent pas déborder ou avoir d'Umbruch » et n°60 interdit de renommer.
**gravite**: basse
**ou**: styles.js:4015, 4147 ; App.jsx:19870-19875

### [12]
**titre**: AntragModal : un composant pour six formulaires
**detail**: FAIT : 221 lignes, 7 useState, branches typ===urlaub/krank/gespraech/vorschuss/sonstige/tausch ; EXT-11 (28.10) a dû corriger un débordement de 12 px des modales au téléphone. Chaque type a sa logique et ses champs dans le même rendu.
**gravite**: basse
**ou**: App.jsx:21911-22132 ; src/__tests__/ext11.ma-mobil-390.test.js

### [13]
**titre**: Hors-ligne partiel et invisible en dehors de la Mappe
**detail**: LECTURE : le SW ne couvre que les pages et assets ; les gestes en attente (« wartet ») ne sont annoncés que par toast et par UnterwegsLeiste à l'intérieur de la Sakra-Mappe (Heute). Aucun indicateur global d'état réseau/attente dans la tête ou la barre, alors que le chantier est le cas d'usage.
**gravite**: moyenne
**ou**: public/sw.js:1-6 ; src/components/UnterwegsLeiste.jsx ; App.jsx:20760

### [14]
**titre**: Monolithe : 46 props et 557 lignes pour la coque, 729 pour le Plan, 35 % de commentaires
**detail**: FAIT : function MA reçoit 46 props (19530-19538) ; les décisions (n°118, S37, S04…) vivent en commentaires longs dans le rendu. Toute refonte visuelle touche un fichier de 22 520 lignes dont l'invariant « zeilengenau 22520 » est surveillé (DEPLOY-UEBERGABE-2026-11-02 : « Zeilen-Invarianten geprüft : App.jsx 22520, styles.js 21440 »).
**gravite**: moyenne
**ou**: App.jsx:19530 ; docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-02.md

## opportunites

### [1]
**titre**: Carte de Schicht à deux niveaux : un résumé + UNE action, le reste dans « Details » ou une feuille d'actions
**detail**: Le repli existe déjà (mcAuf, « Details ▾ », App.jsx:20907). Opportunité : ne laisser au premier niveau que Baustelle, heure, fonction, Treffpunkt/Route, statut et le tri-état ; ranger Problem melden, Kann nicht, LN, Ist, PSA, Sicherheit, Team melden dans un second niveau (bottom-sheet « Mehr zu dieser Schicht » ou accordéon unique). Rien n'est retiré, les classes/ancres restent (.btn-problem, .ma-kann-nicht, mitarbeiter-ist-zeit, mitarbeiter-psa, ma-anwesenheit-*).
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert 447 (trop touffu), 03.11 « facile à utiliser », 31.10 « zuerst der Plan, dann knappe Hinweise » ; contrainte « Nichts entfernt » et bancs r3637/design-0311 qui rendent la carte (adapter les bancs, pas les gestes).

### [2]
**titre**: Profil en 4-5 groupes navigables avec adresse (/ma/profil/<gruppe>)
**detail**: Regrouper les 16 sections : Ich (Foto, Daten, Geburtstag/Notfall, Passwort) · Arbeit (Verfügbarkeit, Nachweise, Unterweisungen, Unterschriften, Lohnabrechnungen) · Unterwegs (Fahrzeug, Unterkunft, Fahrgemeinschaft) · App (Anzeige, Benachrichtigungen, Profil wechseln, Josan folgen). Chaque groupe en sous-page ou accordéon ; le geste Retour du téléphone fonctionne déjà par adresse (adresse.js). Les <Sec> et leurs ancres (ma-verfuegbarkeit, ma-profilwahl, ma-profil.benachrichtigungen, fuhrpark-qr-selfservice-ma) restent.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert 447 et 444 ; n°60 concerne les 7 onglets (inchangés), pas l'ordre interne du Profil ; respecte l'ordre 24.09 (réglages dans le Profil).

### [3]
**titre**: Une seule « prochaine Schicht » et une seule bande de 7 jours, partagées entre Heute et Plan
**detail**: Extraire la Heldenkarte/countdown et la bande 7 jours en composants communs (startTag.js maCountdown/maWoche existent déjà) et décider avec le propriétaire quel onglet porte quoi : Heute = « jetzt zu tun » + documents + Mappe ; Plan = semaine + cartes. Évite les deux cartes rouges/or redondantes.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Contrarie potentiellement les ordres oscillants 01-03.11 (Heldenkarte rouge « où est le rouge » ; 03.11 « tomber sur son planning … voir rapidement toute la semaine … invité à Bestätigen ») : à soumettre explicitement, car le propriétaire a reverté l'onglet Start (02.11).

### [4]
**titre**: Fusionner les cinq couches CSS MA en UNE feuille ordonnée (ma.js) sans toucher styles.js
**detail**: Déplacer ma-start + maWoche + maPremium + startseiteReal(MA) + maPlanFein dans une feuille unique à sections (coque, Heute, Plan, carte, onglets secondaires, dark), placée en fin de cascade, en supprimant les règles qui s'annulent (border-left prim 837 → strip ma-start → none maPlanFein). styles.js reste à 21 440 lignes (invariant).
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert 443/453 (une seule couche par sélecteur, KONZEPT-ERLEBNIS-453) ; contrainte : bancs wortlaut-444 (lit le bloc dans styles.js), maapp-sticky-opaque (ordre sticky/fond), css-einmal (perf-0311).

### [5]
**titre**: Remplacer les émojis restants par MaIcon (trait) dans Profil, Anträge, Chat, Stunden, header
**detail**: Le motif existe : ohneEmoji() + <MaIcon n=…> (maPlanLogik.js:7, maPlanSchirm.jsx:69-95). Les clés tt restent identiques (le texte est la clé, l'émoji est retiré à l'affichage). Étendre PFADE de 24 à ≈ 40 icônes.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert 03.11 « tout est grossier » et 443 ; respecte la doctrine « la clé EST le texte ».

### [6]
**titre**: Jetons partout dans la base MA (Heldenkarte, Notfall, btn-problem, tabbar bureau, dark hex)
**detail**: Réécrire les hex de styles.js:810-812, 1200, 1609, 1683-1693, 4146-4156 avec --st-gefahr, --flaeche, --akzent… ou les neutraliser depuis la feuille MA unique. Le dark MA cesse de dépendre de 16 règles hex.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert DESIGN-PREMIUM.md §1 (aucune couleur en dur) ; invariant styles.js 21 440 lignes → modifier en place ligne à ligne ou surcharger.

### [7]
**titre**: Allumer la coque mince en prod (ou en faire l'entrée MA par défaut) et découper le chunk geteilt pour le MA
**detail**: MaSchlank montre les 7 onglets à 2,2 s (banc) ; la bank ma-boot-bank et les bancs k4-ma-schlank-kein-remount existent. Étape suivante : que la coque rende aussi le Plan (MaWocheKalender + cartes) sans App.jsx, pour descendre sous le budget 600 Ko gz. Grand gain perçu « addictive » : rien n'est plus répulsif qu'un plan à 12 s.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert 03.11 (« agréable, qu'on ait envie d'y rester »), le budget EXT-52 ; contrainte K4 (pas de remount), Entscheid #20 6480818663 (Prod AUS jusqu'à décision).

### [8]
**titre**: Extraire le portail MA du monolithe (src/ma/*) en gardant le contrat de props
**detail**: Les routes /ma/<tab> existent, la coque MaSchlank aussi, maPlanSchirm/maPlanLogik/maWocheKalender sont déjà hors App.jsx. Déplacer MA, MaPlan, MaStunden, MaChat, MaAntraege, MaProfil, panneaux, AntragModal, FirstLogin dans src/ma/ (≈ 2 600 lignes), App.jsx n'important plus que <MaPortal …/>. Permet un chunk MA propre et un travail de design sans toucher 22 520 lignes.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Neutre vis-à-vis des Wortlaut ; contrainte : invariant App.jsx 22520 (à renégocier), 31 ancres, bancs qui lisent App.jsx par texte (wortlaut-556, r3637-ma-plan-schirm, design-0311).

### [9]
**titre**: Une seule porte Push, contextuelle
**detail**: Garder PushEinladung (Heute) comme invitation et la Sec Profil comme réglage ; retirer le bouton de « Erinnerungen & Anfahrt » ou le réduire à un état (actif/inactif) renvoyant au Profil. Trois portes = trois wording différents pour un geste qui ne couvre que 5 appareils en prod.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert clause 460 (dire avant de demander) ; attention bancs r3637-ma-plan-schirm ⑤ (rend la groupe avec .btn-notif) et ancre ma-plan.push : garder la classe, changer la forme.

### [10]
**titre**: Stunden : déclarer/corriger l'Ist-Zeit depuis la ligne du jour
**detail**: Les lignes du Verlauf sont déjà cliquables (onZuSchicht). Ouvrir directement la saisie von/bis (même saveIst, même portes S04/S20) dans Stunden éviterait le détour Plan → semaine → carte → Zeiten erfassen.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert 22.10 « le miroir » (volet 3) ; contrainte n303 ⑳ « der Stunden-Reiter bleibt lesend » (Audit 03-K3) : à trancher avec le propriétaire.

### [11]
**titre**: Bureau MA : disposition à deux colonnes généralisée et barre latérale au lieu de la barre du bas
**detail**: ≥ 900 px : onglets dans une colonne gauche (mêmes 7 entrées, même ordre, mêmes ancres ma-tab-*), contenu en deux colonnes (Profil : groupes à gauche, formulaire à droite ; Stunden : hero + verlauf / Urlaub). Le Plan a déjà ce raster ≥ 1100 px (maPlanFein ①).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert 447 (« mm version dektop »), 444 ; n°60 respecté (entrées identiques) ; bancs ext11/ma-mobil-390 ne couvrent que 390.

### [12]
**titre**: Indicateur global hors-ligne / en attente dans la tête du MA
**detail**: Lire wartetInSchlange et navigator.onLine dans .mahead : une pastille « offline · 2 Gesten warten » avec la liste (UnterwegsLeiste généralisée). Aujourd'hui seul un toast et la Mappe le disent.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert L6 (concept LN digital §8) et le cas chantier ; aucun Wortlaut contraire.

### [13]
**titre**: MaFahrzeugPanel monté seulement sur Profil ou sur deep-link ?fz=
**detail**: Condition : tab==="profil" || fzDeepId. Évite useFuhrpark() sur chaque ouverture du Plan.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Respecte Wortlaut 23.07 (le scan ouvre le protocole partout) si fzDeepId reste une condition de montage.

### [14]
**titre**: Densité « au pouce » : zone d'action collée au bas du Plan (CTA unique) plutôt qu'en tête
**detail**: Le CTA « Schicht bestätigen » vit dans MaWocheKalender en haut (20786). Sur un téléphone, une barre d'action collée au-dessus de la tabbar (déjà la mécanique .cbar, maintenant statut seul) porterait l'unique action courante. ATTENTION : le propriétaire a demandé le 03.11 de supprimer le doublon bandeau + barre collante.
**cout**: petit
**risque_regression**: moyen
**respecte_wortlaut**: Doit rester UNE seule fois (03.11 « doublon ») : déplacer, ne pas dupliquer ; cbarKlasse et bancs hotfix-0311-ma-woche ③ à adapter.

## contraintes
- Les 7 onglets, leurs IDs (heute, plan, stunden, chat, material, antr, profil), leurs noms et leur ordre sont sacrés (n°60) et dupliqués sans import dans maSchale.js:13, adresse.js:217 et App.jsx:19871 ; un banc compare les trois.
- Ancres stables à préserver (31 dans la zone MA) : ma-tabbar, ma-tab-<id>, ma-gruss, ma-tutorial, ma-schlank, ma-plan-naechste, ma-plan-keine-naechste, ma-plan-treffpunkt, ma-plan-erinnerungen, ma-plan.push, ma-plan-fahrzeug, ma-plan-freie-tage, ma-plan-ln-zeile, ma-plan-beleg-zeile, ma-plan-karte-details, ma-woche, ma-woche-tag, ma-woche-aktion, ma-woche-cta, bestaetigung.zeile/.ja/.nein/.uhrzeit-geaendert, ma-anwesenheit-<unterwegs|vorort|feierabend> + data-schicht, mitarbeiter-ist-zeit, mitarbeiter-psa, mitarbeiter-notfall, ma-ist-abgerechnet, ma-ln-monat-zu, ma-sakra-zeit, lage-ma*, start.ma.*, sakra-mappe-*, ma-dokument-tor, heute.abweichung.tor, josan-band-ende, mitarbeiter-stunden, ma-stunden-kopf, ma-verfuegbarkeit, ma-profilwahl, ma-profil.benachrichtigungen, ma-antrag-kraftstoff/-urlaub, mitarbeiter-gespraech/-sonstige/-tausch/-fahrgemeinschaft, fuhrpark-qr-selfservice-ma.
- Classes lues par les bancs/sondes : .mcard avec id mcard-<block>-<tag> (maStartPlan.fokusKarte), .mdays, .mday, .mcard-flash, .wecker-row/.btn-ics/.btn-notif/.autochip, .frei-strip/.fs-l/.fs-day, .cbar/.cbar-status, .warn-gross, .warn-zeile, .ma-plan-hinweise, .bst/.bst-ok/.bst-later/.bst-nein/.bst-pill, .antr-btns.four, .kf-entry, .tabbar/.tab-badge, .jd-band-ende, .mwk-*, .sx-*.
- Invariants « zeilengenau » surveillés par Deploy : App.jsx 22 520 lignes, styles.js 21 440 lignes (DEPLOY-UEBERGABE-2026-11-02) ; toute nouvelle règle va dans une feuille src/styles/*.js chaînée dans qualitaet.js.
- Wortlaut 556 : la bande « Josan denkt mit » n'est jamais en haut d'aucun onglet ; compacte en fin de page (.jd-band-ende) ; le bouton J reste (banc wortlaut-556-josan-nie-oben).
- Wortlaut 162 / n°303 : en vue empruntée (viewAs) tout reste visible, tout est inerte avec le mot MA_ANSICHT_SPERRWORT ; aucun écrit au nom du salarié (bancs audit.ma-ansicht-vollstaendig).
- 03.11 (Inhaber) : l'app s'ouvre sur le Plan de la KW actuelle (MA_START_REITER="plan", trois porteurs), avec « Deine Woche » (7 jours) en haut et UNE prochaine action/un seul « Wochenplan bestätigen » (pas de doublon bandeau + barre collante) ; banc hotfix-0311-ma-woche.
- 05.11 (Inhaber) : chaque connexion repart sur l'accueil (startAnsicht.js) ; pour le MA l'accueil est /ma/plan ; un rafraîchissement de jeton n'est pas une connexion.
- 01.11 (Inhaber) : cartes de jour VERTICALES (« en vertical c'était mieux »), Heldenkarte ROUGE (« où est le rouge »), pas de Wochenleiste horizontale, « Freie Tage » et « LN fehlt » sous les Erinnerungen ; 03.11 : Strich-Icons, pas d'émojis sur la carte.
- Règles métier qui vivent dans le rendu MA et ne doivent pas bouger : selbstAntwortErlaubt (après la fin de la Schicht seule l'Einsatzleitung confirme), motif obligatoire au refus, verrou synchrone n°118 (bstLaufend), mois clos → Klärung (S20), gardes S23/S25/S37 des Anträge, LN PDF seul, Sakra seul dépose le LN sauf équipe sans Sakra, contenu de la carte selon Wortlaut 552/554 (matériel, voiture, équipe par nom et fonction).
- Jetons seulement, pas de hex/rgba/!important dans les feuilles nouvelles (DESIGN-PREMIUM.md, bancs p0.design-premium, wortlaut-444 : jamais de graisse 900 sous .maapp, cibles ≥ 44 px au téléphone).
- K4 : la coque MaSchlank ne doit jamais provoquer un remount de l'App (schaleNehmen) ; MA_START_MODULE (3 chunks) préchargés avec le profil ; ma_schlank reste AUS en prod jusqu'à décision #20.
- Doctrine : interface allemande, la clé EST le texte (tt identité depuis le 26.10) ; chaque fichier commente ses décisions avec date ; mesure avant affirmation ; « Nichts entfernt » à chaque refonte (les en-têtes de ma-start.js, maPlanSchirm.jsx, maPremium.js le répètent).
- Pied du contenu : padding-bottom ≥ 120-130 px + safe-area pour la tabbar fixe et le bouton J ; surfaces sticky opaques (banc maapp-sticky-opaque).
- Dépôt shallow (344 commits) : l'historique fin des fichiers MA n'est pas disponible dans ce clone ; les décisions du 31.10-03.11 se lisent dans les en-têtes des fichiers et les bancs, pas dans git.

## citations_proprietaire

### [1]
**mot_pour_mot**: Je trouve le menu mobile trop serrer..meme l app mitarbeiter sur mobile est trop touffu...c est a redesigner..mm version dektop..ca doit etre extrement et divinement beau
**ou**: docs/KONZEPT-ERLEBNIS-453-MENUE.md:5 ; docs/ANFORDERUNGEN-WORTLAUT.md:8240 (clause 447)
**date**: 08.10.2026
**statut**: partiellement traité (bloc WORTLAUT 444 dans styles.js, relevé MA-444) ; le Profil et Heute restent des empilements

### [2]
**mot_pour_mot**: le compte mitarbeiter et dispo doit etre egalement etre redesigner ...version mobile comme dektop..tout doit etre premium chic et beau
**ou**: src/styles.js:19529-19531 ; src/__tests__/wortlaut-444-mitarbeiter.test.js:2-4 (clause 444)
**date**: 08.10.2026
**statut**: traité par le bloc 444 (graisses, cibles, barre) ; bureau peu travaillé

### [3]
**mot_pour_mot**: l application doit etre tres acceuillante..et vivante
**ou**: src/legacy/App.jsx:19796 (Wortlaut 444, salutation selon l'heure)
**date**: 08.10.2026
**statut**: appliqué (ma-gruss)

### [4]
**mot_pour_mot**: regarde l ecran des mitarbeiter... est-ce normal ? tous ces Einstellungen, mets cela dans le profil
**ou**: src/legacy/App.jsx:19810-19812
**date**: 24.09.2026
**statut**: appliqué (Sec ANZEIGE dans le Profil)

### [5]
**mot_pour_mot**: Wenn der Mitarbeiter seine App öffnet, ist das erste Fenster der Plan, mit der aktuellen KW, und die Baustelle des Tages steht im Vordergrund.
**ou**: src/lib/maStartPlan.js:5-7 (K3-MA-START-PLAN)
**date**: 30.10.2026
**statut**: appliqué, puis renversé le 02.11, puis rétabli le 03.11

### [6]
**mot_pour_mot**: plus premium, plus raffiné, plus beau … donner envie
**ou**: src/styles/ma-start.js:4-7 (K1-MA-PREMIUM)
**date**: 31.10.2026 ~10:40Z
**statut**: appliqué dans ma-start.js (Heldenkarte navy ① ensuite rendue rouge par l'ordre du 01.11)

### [7]
**mot_pour_mot**: der Plan war am Handy überladen ; zuerst der Plan, dann knappe Hinweise (sinngemäß)
**ou**: src/modules/ma/maPlanSchirm.jsx:3-4
**date**: 31.10.2026 ~21:30Z
**statut**: appliqué (MaLnZeile, MaErinnerungen, MaFreieTage)

### [8]
**mot_pour_mot**: où est le rouge
**ou**: docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-01.md « Hotfix MA-Plan rot » ; App.jsx:20832
**date**: 01.11.2026
**statut**: appliqué : la Heldenkarte est toujours rouge

### [9]
**mot_pour_mot**: enlève les frei — l'espace intermédiaire où il y a le calendrier
**ou**: DEPLOY-UEBERGABE-2026-11-01.md ; App.jsx:20848
**date**: 01.11.2026
**statut**: appliqué (« Deine Woche » liste retirée) — le 03.11 un calendrier 7 jours est revenu sous une autre forme (MaWocheKalender), à vérifier avec lui

### [10]
**mot_pour_mot**: l'aperçu de la semaine c'est sur les cartes où on doit bestätigen
**ou**: DEPLOY-UEBERGABE-2026-11-01.md
**date**: 01.11.2026
**statut**: appliqué le 01.11 ; nuancé le 03.11 (« voir rapidement tout son planning de la semaine »)

### [11]
**mot_pour_mot**: mets Leistungsnachweis fehlt en bas des Freie Tage
**ou**: src/legacy/App.jsx:20858
**date**: 01.11.2026
**statut**: appliqué (lnZeile sous MaFreieTage)

### [12]
**mot_pour_mot**: en vertical c'était mieux
**ou**: commit 971380f7 (origin/main) « Tageskarten wieder untereinander »
**date**: 01.11.2026
**statut**: appliqué (cartes verticales ; Woche quer et cartes côte à côte retirées)

### [13]
**mot_pour_mot**: il doit pouvoir voir tout son plan d'un coup d'œil. Il ne doit pas trop scroller
**ou**: src/modules/ma/maPlanLogik.js:20-21 (PLAN AUF EINEN BLICK)
**date**: 01.11.2026
**statut**: appliqué via MaWochenBlick puis retiré le même jour (a128bd9d), réincarné le 03.11 en MaWocheKalender

### [14]
**mot_pour_mot**: Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en début de page. Jamais. … ça rend l'architecture de l'application non conviviale… enlève ça sur toutes les fenêtres en haut de l'écran
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md entrée 556 ; src/__tests__/wortlaut-556-josan-nie-oben.test.jsx:4-8 ; App.jsx:19895-19896
**date**: 01.11.2026
**statut**: appliqué (bande compacte en fin d'onglet)

### [15]
**mot_pour_mot**: L'écran d'accueil sur le tél est très très moche… même sur le desktop. L'accueil dans l'application doit être chaleureux. Ça doit être une page très belle, très très rafraîchissante, qui donne envie. Ça, c'est trop morose.
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md entrée 557 ; LageMitarbeiter.jsx:20-26
**date**: 01.11.2026
**statut**: appliqué (Begrüßung, startseiteReal.js)

### [16]
**mot_pour_mot**: Ok les mitarbeiter de la disposition et du baustelle doivent ouvrir l app sur l acceuil..deploie ca en hotfix sur la bonne branche
**ou**: docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-02.md « Auftrag des Inhabers »
**date**: 02.11.2026 ~09:45
**statut**: appliqué le 02.11 (heute) puis renversé le 03.11 (plan)

### [17]
**mot_pour_mot**: une page d'accueil pour le Mitarbeiter qui met en avant son prochain Schicht, et la KW affichée est toujours la KW actuelle
**ou**: src/__tests__/hotfix-0211-ma-kw-aktuell.test.js:1-2
**date**: 02.11.2026
**statut**: appliqué (nächste Schicht sur Heute, KW actuelle)

### [18]
**mot_pour_mot**: quand le collaborateur ouvre l'application, il doit directement tomber sur son planning
**ou**: src/lib/maStartPlan.js:38 ; src/ma/maSchale.js:12
**date**: 03.11.2026
**statut**: appliqué (MA_START_REITER="plan")

### [19]
**mot_pour_mot**: Quand le collaborateur ouvre l'application, il doit directement tomber sur son planning […] très beau, très structuré […] plus raffiné, plus léger […] voir rapidement tout son planning de la semaine. Et il doit être invité à Bestätigen […] à la prochaine action.
**ou**: src/modules/ma/maWocheKalender.jsx:4-8 ; src/__tests__/hotfix-0311-ma-woche.test.jsx:2-5
**date**: 03.11.2026
**statut**: appliqué (MaWocheKalender + naechsteAktion)

### [20]
**mot_pour_mot**: on ne doit pas pouvoir confirmer un planning qui est déjà dans le passé
**ou**: src/modules/ma/maPlanLogik.js:70
**date**: 03.11.2026
**statut**: appliqué (naechsteAktion compte « vorbei »)

### [21]
**mot_pour_mot**: bandeau + Ganze Woche bestätigen + barre collante — doublon
**ou**: src/modules/ma/maPlanLogik.js:11-14
**date**: 03.11.2026
**statut**: appliqué (un seul « Wochenplan bestätigen », cbar statut seul)

### [22]
**mot_pour_mot**: Regarde comment tout est grossier et mal aligné […] Tout doit rendre l'application addictive […] très très beau […] facile à utiliser […] on peut et on doit facilement se repérer.
**ou**: src/styles/maPlanFein.js:4-7 ; src/__tests__/design-0311/ma-plan-design.test.jsx:2-3
**date**: 03.11.2026
**statut**: appliqué pour le Plan (maPlanFein) ; pas pour Profil/Anträge/Chat

### [23]
**mot_pour_mot**: que l application soit addictive, très belle, agréable, qu on ait envie d y rester … au niveau des collaborateurs qui vont au chantier
**ou**: src/styles/maPremium.js:4-6
**date**: 03.11.2026
**statut**: appliqué pour les onglets Stunden/Chat/Material/Anträge/Profil (forme, 44 px, dark) ; structure inchangée

### [24]
**mot_pour_mot**: Le concept même de l'app doit être repensé pour la rendre addictive — toucher le subconscient. Tout doit être très beau. N'oublie pas que c'est une application consacrée au Seigneur Jésus-Christ. Agréable, qu'on ait envie d'y rester. Vraiment haut de gamme
**ou**: docs/DESIGN-KONZEPT-HAUT-2026-11.md:3
**date**: 03.11.2026
**statut**: concept Dispo écrit ; pas d'équivalent MA dans le dossier

### [25]
**mot_pour_mot**: des chiffres qui ne veulent rien dire dans le concret … on doit facilement se repérer
**ou**: src/modules/smart/components/LageMitarbeiter.jsx:28-29 (design/lage-real)
**date**: 03.11.2026
**statut**: appliqué (Heute MA : où, quand, quoi faire, 7 jours ; Lage repliée)

### [26]
**mot_pour_mot**: force toujours la première ouverture de l'application à l'accueil.. après une déconnexion et une reconnexion... une reconnexion après une déconnexion pour la disposition doit toujours erstmal mener à l'accueil
**ou**: src/lib/startAnsicht.js:2-6 ; src/AuthGate.jsx:1108
**date**: 05.11.2026
**statut**: appliqué (startseiteBeiAnmeldung ; pour le MA l'accueil = /ma/plan)

### [27]
**mot_pour_mot**: il faut aussi que lorsque quelqu'un ouvre une session et est inactif pendant 25 min, la session se déconnecte automatiquement
**ou**: src/components/SitzungsWache.jsx:4-6
**date**: 07.10.2026
**statut**: appliqué (SitzungsWache dans la coque MA, clause 395)

### [28]
**mot_pour_mot**: nicht bestätigt ist nicht storniert — kein durchgestrichener Titel
**ou**: src/legacy/App.jsx:20918
**date**: 14.10.2026
**statut**: appliqué

### [29]
**mot_pour_mot**: le lien google déborde sur la version téléphone — ce n'est pas responsive mobile
**ou**: src/modules/bestaetigung/components/SchichtBestaetigung.jsx:76-77
**date**: 11.08.2026
**statut**: appliqué (treffpunktTeile → « Karte »)

### [30]
**mot_pour_mot**: Ici ca beugue (photo du téléphone : en-tête sticky transparent)
**ou**: src/__tests__/maapp-sticky-opaque.test.js:2-4
**date**: 16.10.2026
**statut**: appliqué (loi : surface collante jamais transparente)