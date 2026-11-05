**dimension**: Écrans des modules et primitives partagées (hors coque, Wochenplan, app MA)
**resume**: FAIT MESURÉ : la couche « modules » pèse 272 fichiers .jsx / 95 146 lignes (hors __tests__), avec 5 écrans de plus de 1 900 lignes (VerwaltungBereich 3 113, LohnBereich 2 807, FuhrparkBereich 2 377, StatistikBereich 2 146, TeamleiterBereich 1 913) ; App.jsx garde 66 fonctions-composants dont ~19 écrans. Les primitives « maison » vivent à DEUX endroits non reliés : App.jsx l.863-949 (Ring, Spark, Sec, StammTextFeld, Kpi, Empty, KeineWoche, Avatar, LogoChip, WelcomeSplash — non exportées, donc inaccessibles aux modules) et src/components (57 fichiers, surtout des champs : DatumFeld 124 usages, GeduldigesFeld 65, ZahlFeld 61 ; et des gardes/bandeaux), plus src/modules/gemeinsam (ZentraleBand, ModulKopf, ModulBereiche, LinienIcon 52 icônes, SecIkone, JosanWahl 302 usages, AusgabeRueckgabe). Conséquence : la « Sec card » (section className=sec > sec-h > sec-n + sec-t + sec-act, sec-sub, sec-b) est RECOPIÉE à la main dans les modules : 228 <section className="sec… contre 40 <Sec>, 6 copies locales de `function Sec` avec 3 API différentes (n/t/sub/actions ; ic/t/sub/chip ; n/t/sub/kopf), 78 fichiers rendant un sec-h. Idem Kpi : 4 `function Kpi` (App, RechnungAbgleich, LeitstandBericht, DiagnoseView) + 58 `className="kpi` tissés à la main dans 13 fichiers, alors que KpiKachel (créé le 01.11.2026 pour les remplacer) n'a QU'UN usage. L'état vide a 62 classes CSS `*-leer` et 219 `className="empty` codés en dur dans les modules contre 1 <Empty> ; les boutons connaissent 36 variantes de classe (btn-ghost 519, linkbtn 295, btn-prim 139, btn-mini 76, btn 56, pa2-btn, ja-btn, tut-btn, amp-btn, wis-knopf…) et 238 boutons sans aucune classe btn ; 36 % des onglets sont des classes privées (akt-tab, ckl-tab, bei-seg, td-seg, pj-tabs, pa2-reiter, ja-reiter, dl-reiter…). 910 `style={{` dans les modules (+447 dans App), dont marginTop 348 et gap 92 : l'espacement est posé à la main. 2 236 pictogrammes emoji dans les modules (+516 App), 413 dans des libellés de <button> (85 fichiers) ; SecIkone ne traduit que les en-têtes de section (198 sec-n passés par secIkone, 13 encore bruts). Le toast est unique (App.jsx l.1197, 3 types ok/warn/err, 1 274 appels, passé en prop à 131 fichiers) ; frage()/FrageHost/Bestaetigen est unique (1 hôte, 357 appels) mais 10 confirm/prompt/alert natifs survivent. Les modales : .modal/.modal-bg (16 dans les modules, 41 dans App) mais aussi ln-panel (31), tut-schleier, klr-dialog, kf-laden, mat-sheet, *-blatt, jd-tiroir : au moins 10 familles de superposition ; 25 role=dialog, 12 aria-modal. Deux générations d'écran cohabitent : (A) le patron « Zentrale » du 03.11.2026 (ZentraleBand → ModulKopf anneau+gestes → ModulBereiche cartes → .seg2 role=tablist → contenu) adopté par 8 montages (material, matverfolgung, ln, kraftstoff, unterkunft, projekte, fahrgemeinschaft, mitteilungen ; 29 Bereiche / 55 Reiter), et (B) les gros Bereich routés par la prop `view` du menu sacré (Fuhrpark 11 cases, Verwaltung 7, Teamleiter 4, GfCockpit 3, Statistik 4) ou par un .seg/.seg2 interne (Lohn 9 onglets), empilant des Sec cards copiées avec 10 à 18 titres en capitales. Les tableaux : 204 règles CSS sur .tbl, 116 <table className="tbl dans les modules dont 84 dans un .table-scroll (max-height 62vh, Wortlaut 457) et 84 .tbl-karten (cartes sous 620 px) ; .kf-item (744 occurrences, 64 règles) et .ln-card sont deux déclinaisons quasi identiques de la même carte-liste à liseré gauche. L'espace des noms CSS compte 175 préfixes distincts dans les modules. Les ancres data-anker (2 942) et les bancs sont la contrainte dure de toute refonte.

## inventaire

### [1]
**element**: Ring (anneau %) — SVG, prop pct/size/color/label, utilise C.prim/C.lineSoft en dur
**ou**: src/legacy/App.jsx:863-869
**fait**: 1 usage App + 1 copie `function Ring({anteil})` dans src/modules/tutorial/TutorialStart.jsx:36 ; non exporté

### [2]
**element**: Spark (barres mini) — SVG viewBox 100x40
**ou**: src/legacy/App.jsx:870-874
**fait**: 4 usages, App seulement

### [3]
**element**: Sec (section carte : .sec > .sec-h[.sec-n ikone, .sec-t ttSatz, .sec-act] + .sec-sub + .sec-b ; props anker/ordnung/sprung)
**ou**: src/legacy/App.jsx:882-885
**fait**: 110 <Sec> dans App ; NON exporté → 6 copies locales (ln/LnManagementView.jsx:90, ln/RechnungAbgleich.jsx:21, dateien/BaustellenPostfach.jsx:95, dokumentation/DokumentationBereich.jsx:49, diagnose/DiagnoseView.jsx:1512, diagnose/GateSweepTafel.jsx:137) avec 3 signatures différentes, et 228 <section className="sec" écrits à la main dans les modules (78 fichiers rendent un .sec-h)

### [4]
**element**: StammTextFeld (input qui sauvegarde au blur/Enter)
**ou**: src/legacy/App.jsx:889-911
**fait**: 9 usages ; cousin fonctionnel de GeduldigesFeld/StabilesFeld (src/components) : trois champs « patients » distincts

### [5]
**element**: Kpi (tuile chiffre : .kpi > .ka bande couleur, .kpi-row .kv/.kic, .kl ; onOpen → .klickbar role=button)
**ou**: src/legacy/App.jsx:915-921
**fait**: 45 <Kpi> App + 25 <Kpi> modules via copies ; copies : ln/RechnungAbgleich.jsx:29 (sans onOpen), kraftstoff/LeitstandBericht.jsx:15 (prop sub), diagnose/DiagnoseView.jsx:1522 ; 58 className="kpi tissés à la main dans 13 fichiers modules

### [6]
**element**: KpiKachel — la Kachel partagée pour les modules (l,v,c,ic,sub,onOpen,anker)
**ou**: src/components/KpiKachel.jsx:1-37
**fait**: créée r3638 (01.11.2026), commentaire « sieben Abschriften » ; 1 seul usage mesuré (<KpiKachel : 1). La dette est nommée mais non résorbée

### [7]
**element**: Empty / LeerOderFehler / KeineWoche (état vide, G6 : `quelle` → « nicht geladen »)
**ou**: src/legacy/App.jsx:922-928 ; src/components/LeseFehler.jsx:1-39
**fait**: 58 <Empty> (App) ; modules : 219 className="empty" à la main + 62 classes *-leer en CSS (sm-leer 25, qmu-leer 10, kfv-leer 10, dka-leer 8, wis-leer 7, kvb-leer 7, jd-leer 7…) ; LeseFehlerHinweis 11 usages ; 1 copie `function Empty` diagnose/DiagnoseView.jsx:1529

### [8]
**element**: Avatar (photo ou initiales, aria-hidden, fotoLader en lot)
**ou**: src/legacy/App.jsx:931-949
**fait**: 13 usages App, 0 module ; mitteilungen redessine son propre .mz-avatar (MitteilungenZentrale.jsx:247)

### [9]
**element**: LogoChip, WelcomeSplash (.wtoast)
**ou**: src/legacy/App.jsx:950-962
**fait**: coquille/accueil, 3 règles .wtoast à styles.js:240

### [10]
**element**: Ic / I — jeu d'icônes au trait du menu (grille 24, trait 1,8)
**ou**: src/legacy/App.jsx:~790-861
**fait**: LinienIcon (gemeinsam) le ré-implémente « même dessin » : 2 bibliothèques d'icônes au trait

### [11]
**element**: LinienIcon — 52 icônes nommées, currentColor
**ou**: src/modules/gemeinsam/LinienIcon.jsx:1-71
**fait**: 56 usages (13 fichiers) ; cible de SecIkone, ModulBereiche, ZentraleBand

### [12]
**element**: SecIkone — table emoji→icône au trait pour .sec-n (45 lignes, ~45 familles)
**ou**: src/modules/gemeinsam/SecIkone.jsx:14-45
**fait**: 72 fichiers modules l'importent ; 198 sec-n passent par secIkone, 13 sec-n encore bruts, 8 avec autre expression ; les emoji dans les BOUTONS/onglets ne sont pas couverts (413 boutons)

### [13]
**element**: ZentraleBand — bande de Ressort : icône, « Ressort · N Module », titre, phrase, cartes-modules (.zentrale-glied, aria-current)
**ou**: src/modules/gemeinsam/ZentraleBand.jsx:24-50 ; registre src/modules/gemeinsam/zentralen.js (268 l., ~17 Zentralen)
**fait**: monté 2 fois dans App.jsx (l.5683 au-dessus de chaque vue ; l.17975 « Mein Konto » en mode `konto`) ; EIGENER_KOPF = lage,msgs,ln,fuel,unterkunft,material,matverfolgung (zentralen.js:225) ; `band:false`/`einzeln` → null

### [14]
**element**: ModulKopf — header de module : .mod-kopf-ueber, h2 .mod-kopf-titel, .mod-kopf-satz, .mod-kopf-ring (role=img), .mod-kopf-aktionen (btn-dark/btn-prim/btn-ghost)
**ou**: src/modules/gemeinsam/ModulKopf.jsx:9-33 ; CSS src/styles/modulPremium.js:15-26
**fait**: 7 montages : material/MaterialModulKopf.jsx:19, MaterialVerfolgung.jsx:829, kraftstoff/KraftstoffLeitstand.jsx:102, unterkunft/UnterkunftBereich.jsx:290, projekte/ProjekteBereich.jsx:427, fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286, mitteilungen/MitteilungenZentrale.jsx:209 ; le module ln a son propre Kopf (LnManagementView.jsx:1198)

### [15]
**element**: ModulBereiche + modulBereiche.js (bereichVonSeg, ersterReiterIn, bereicheLuecken) — cartes .ln-card.mod-bereich, pastille compteur, tooltip = Reiter
**ou**: src/modules/gemeinsam/ModulBereiche.jsx:16-36 ; src/modules/gemeinsam/modulBereiche.js:9-29
**fait**: tables : matBereiche.js (7 Bereiche/14 Reiter, deux modules), lnBereiche.js (5/14), ukBereiche.js (4/8), kfBereiche.js (4/9), fgBereiche.js (4/5), pjBereiche.js (3/3), MZ_BEREICHE inline MitteilungenZentrale.jsx:50 (2/2) → 29 Bereiche / 55 Reiter ; LnBereiche.jsx (ln/components) est un DOUBLON de ModulBereiche avec classes ln-* (ln-bereiche, ln-bereich-zahl) au lieu de mod-*

### [16]
**element**: Onglets .seg (pilule pleine) et .seg2 (segment blanc + or) — role=tablist dans les nouveaux modules, .seg-badge compteur
**ou**: CSS src/styles.js:197-199, 956-960, 1273-1289, 1833, 2907-2920, 3004, 3674, 4675, 15638-15640
**fait**: App : 1 .seg / 13 .seg2 ; modules : 3 .seg / 16 .seg2 ; + 20 classes d'onglets privées (akt-tab 6, bei-seg 7, ckl-tab 4, td-seg 2, dka-tab 2, pj-tabs, pa2-reiter, ja-reiter, dl-reiter, kst-tab, kos-tab, kfv-tab, lnw-tab, lnwb-tab, lage-tabs, w4a-seg, dc-blick-tab) ; .seg2 est redéfini 7 fois dont une grille auto-fit sous téléphone (l.15638)

### [17]
**element**: .plan-toolbar (barre d'outils : flex wrap gap 10)
**ou**: src/styles.js:472 (32 règles)
**fait**: 12 usages App, 6 modules (ex. lohn-bar LohnBereich) ; les autres modules ont leurs barres : mz-leiste, kf-lt-akt (129 occurrences), fp-form, st-nav, wm-navi…

### [18]
**element**: Tableaux : .tbl (204 règles), .table-scroll{max-height:62vh} (47 règles), .ts-karten/.tbl-karten (cartes < 620 px, thead masqué, styles.js:5245-5256), th sticky (32 règles)
**ou**: src/styles.js:434-437, 5245-5256
**fait**: modules : 116 <table className="tbl, 84 table-scroll, 84 tbl-karten ; App : 32/31/6 → ~30 tableaux hors borne ; Wortlaut 457 (docs/ANFORDERUNGEN-WORTLAUT.md:8411) = taille fixe + défilement intérieur, cité styles.js:20323

### [19]
**element**: Listes : .drow (ligne flex, 41 règles), .kf-item (carte à liseré gauche 4 px, variantes orange/gruen/rot, 64 règles), .ln-card (même déclaration mot pour mot que .kf-item)
**ou**: src/styles.js:450-452, 2790-2793, 2886-2888
**fait**: modules : 67 drow, 744 kf-item (VerwaltungBereich 71, ketten/ErsatzVorbereiten 54, FuhrparkBereich 44, StellungnahmeBereich 30, TeamleiterBereich 27…) ; .kf-item = .ln-card dupliqué

### [20]
**element**: .okrow (ligne verte « ✓ tout va bien », variante .warte ⏳)
**ou**: src/styles.js:313 (20 règles)
**fait**: 7 App, 26 modules ; concurrence avec .empty, *-leer et .hint pour dire « rien à faire »

### [21]
**element**: Pastilles d'état .wchip (amber 128, slate 100, red 91, green 47, blue 45, gold 4, warn 2) — 74 règles
**ou**: src/styles.js:337
**fait**: 134 App + 520 modules ; 28 variantes de classe wchip, 35 classes contenant « chip » (chip-pick, mz-filter-chip, ze-chip, pp-chip, uk-chip…) : filtre, statut et étiquette portent la même forme

### [22]
**element**: .hint (texte d'aide gris)
**ou**: src/styles.js:160 (34 règles)
**fait**: 102 App + 567 modules ; usage comme sous-titre, aide, avertissement et état vide à la fois

### [23]
**element**: Boutons : .btn-dark/.btn-ghost/.btn-prim (styles.js:111-134), .btn-danger (9524), .btn-mini, .linkbtn
**ou**: src/styles.js:111-134, 9524
**fait**: 36 variantes de classe dans les modules ; 238 <button> sans classe btn*, 8 sans className ; 413 boutons portent un emoji dans leur libellé (85 fichiers), 106 dans App

### [24]
**element**: Modale .modal-bg/.modal/.modal-h/.modal-b (520 px max, radius 22)
**ou**: src/styles.js:878-879 (54+20 règles)
**fait**: 41 App + 44 modules ; autres superpositions : ln-panel (31), tut-schleier (7), klr-dialog (5), kf-laden (5), mat-sheet-kopf (3), vu-blatt, jw-blatt, hk-blatt, tut-blatt, jd-tiroir-schleier, pa2-schleier, nk-panel, mam-panel, nbell-panel, phc-panel ; 25 role=dialog, 12 aria-modal ; aucun .sheet/.drawer/.dialog défini en CSS

### [25]
**element**: Toast — unique, App.jsx useCallback, types ok/warn/err(/info), TOAST_MS, « ⏳ » vide la pile
**ou**: src/legacy/App.jsx:1197-1199 ; CSS src/styles.js:172-174
**fait**: 383 appels App + 1 131 modules ; prop `toast` traversant 131 fichiers (prop drilling) ; types mesurés : err 182, warn 38, ok 3, info 2 (info sans style CSS dédié)

### [26]
**element**: frage() + FrageHost + Bestaetigen (file d'attente, mot de sécurité, eingabe, geheimnis)
**ou**: src/lib/frage.js:1-103 ; src/components/FrageHost.jsx ; src/components/Bestaetigen.jsx:30-40
**fait**: 88 App + 269 modules appels ; 1 hôte ; <Bestaetigen> direct : 0 ; survivants natifs : alert( 3, confirm( 3, prompt( 4

### [27]
**element**: Champs de la maison : DatumFeld (calque « Fr., 04.09.2026 »), MonatFeld, ZahlFeld, TarifFeld, GeduldigesFeld, StabilesFeld, PassendesFeld, JosanWahl (remplace <select>, clause 459)
**ou**: src/components/DatumFeld.jsx:1-30 ; src/modules/gemeinsam/JosanWahl.jsx:1-30
**fait**: usages : DatumFeld 124, MonatFeld 2, ZahlFeld 61, TarifFeld 8, GeduldigesFeld 65, StabilesFeld 4, PassendesFeld 1, StammTextFeld 9, JosanWahl 302 ; restes natifs : type=date 2, type=month 5, type=number 89, <select 36, <textarea 102

### [28]
**element**: Gardes et bandeaux partagés : OfflineLeiste, NetzBand, UnterwegsLeiste, LadeWache, SitzungsWache, StartWache, FaulerBildschirm, PlanSpeicherWartet, SichtAnker, SichtbarBlock/SichtbarZeilen (différé à l'approche)
**ou**: src/components/*.jsx
**fait**: SichtbarBlock 3 usages, SichtbarZeilen 1 : la virtualisation existe mais n'est presque pas employée ; 144 `.slice(0,` dans les modules bornent les listes à la main

### [29]
**element**: Lecteurs : DateiVorschau (29 usages), DokumentLeser (3, Wortlaut 475), PdfSeiten, SignaturPad (3), VorlageUnterschrift, QrCode (6), ContactActions (11), Kompass (2), GlobalSearch/MaSearch, PostfachWahl (1), SakraMappe, MaDokument, KundenModus
**ou**: src/components/*.jsx
**fait**: composants de métier, API stables, bien partagés

### [30]
**element**: Patron A (03.11.2026) — écran de Zentrale : wrapper .kf-lt[data-*-zentrale data-*-gruppe] → ModulKopf → bandeaux d'alerte .warn-gross role=alert → ModulBereiche → .seg2.wide role=tablist (emoji + tt + .seg-badge) → {seg===… && <Composant/>}
**ou**: src/modules/kraftstoff/components/KraftstoffLeitstand.jsx:102-179 (exemple complet, 9 onglets, 4 Bereiche)
**fait**: Mitteilungen (MitteilungenZentrale.jsx:206-267) applique le même patron avec en plus .mz-filter chips role=tablist + recherche + squelette .mz-zeile-platz + .mz-leer dédié

### [31]
**element**: Patron B (ancien) — Bereich routé par la prop `view` du menu : switch(view) → une fonction-écran par entrée de menu, empilant des Sec cards copiées
**ou**: FuhrparkBereich.jsx:2202/2320 (11 cases fzliste, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten) ; VerwaltungBereich.jsx:3006/3099 (7 cases) ; TeamleiterBereich.jsx:1783 (4) ; GfCockpit.jsx (3) ; StatistikBereich (view defizit/rentab/statkosten/statzuord)
**fait**: pas de ModulKopf ni de Bereiche : la hiérarchie est dans le menu latéral ; Fuhrpark 18 titres de section, 54 boutons, 6 tableaux, 48 kf-item ; Verwaltung 13 titres, 58 boutons, 9 tableaux, 77 kf-item, 11 className empty

### [32]
**element**: Patron B' — Lohn : onglets internes .seg (l.283) et .seg2 (l.2770 : Lohn-Monat, Mitarbeiter-Verlauf, Nachweis…) + .plan-toolbar.lohn-bar, 9 valeurs de seg
**ou**: src/modules/lohn/components/LohnBereich.jsx:283, 2643, 2770-2774
**fait**: 10 titres de section en capitales, 6 tableaux, 30 boutons, 46 style={{

### [33]
**element**: Statistik / Koordination : .st-nav, .seg « gemischt », td-seg liste/kalender, koo-skel-kopf squelette
**ou**: StatistikBereich.jsx (10 titres, 36 boutons), TeamleiterBereich.jsx:958 (ansicht liste|kalender), GfCockpit.jsx:639 (kf-item klickbar)
**fait**: GfCockpit : 8 titres, 11 boutons, 18 kf-item ; Teamleiter : 9 titres, 44 boutons, 28 kf-item

### [34]
**element**: Couches CSS premium des modules : lnZentrale.js (30 l.), lnModul.js (122 l.), modulPremium.js (184 l.), material-ux.js (75 l.) — jetons uniquement, pas de z-index/position fixe
**ou**: src/styles/modulPremium.js:1-14 ; ordre dans src/styles/qualitaet.js:17-21 (tokens → wochenplan → startseite → lnZentrale → lnModul → modulPremium → menueZentralen → dunkel → hautDeGamme → maWoche → maPremium → zentraleV2 → mitteilungen → … → material-ux)
**fait**: .sec-h est restylé par hautDeGamme.js:62-63 (`.shell .sec-h` color-mix akzent 4 %, filet or 44 px) : le dégradé navy d'origine (styles.js:421) est déjà remplacé pour la coque

### [35]
**element**: Wrappers de page des modules
**ou**: grep className dans src/modules
**fait**: kf-lt-akt 129, kf-lt 23, kf-lt stk 16, kf-lt-b 35, ln-mgmt 4, vw-skel 4, fp-form 28 : le préfixe « kf- » (Kraftstoff) sert de grille générique à tous les modules

### [36]
**element**: Titres bruts hors Sec
**ou**: src/modules
**fait**: <h2 15, <h3 55, <h4 95 : trois niveaux de titre en plus de .sec-t, sans échelle commune

## mesures

### [1]
**quoi**: Taille de la couche modules (jsx hors tests)
**valeur**: 272 fichiers / 95 146 lignes ; 5 écrans > 1 900 l. (Verwaltung 3 113, Lohn 2 807, Fuhrpark 2 377, Statistik 2 146, Teamleiter 1 913)
**commande**: find src/modules -name '*.jsx' -not -path '*__tests__*' | xargs wc -l | sort -rn

### [2]
**quoi**: <Sec> App / modules ; sections .sec à la main dans les modules
**valeur**: 110 / 40 ; 228 <section className="sec ; 78 fichiers avec .sec-h ; 6 `function Sec` locales
**commande**: grep -o '<Sec[ >]' ; grep -rho '<section className="sec' ; grep -rn 'function Sec\b'

### [3]
**quoi**: Kpi
**valeur**: 45 <Kpi> App, 25 modules, 4 `function Kpi`, 58 className="kpi à la main (13 fichiers), 1 <KpiKachel>
**commande**: grep -rn 'function Kpi(' src ; grep -rho 'className="kpi' src/modules | wc -l

### [4]
**quoi**: Tableaux
**valeur**: App : 32 .tbl / 31 table-scroll / 6 tbl-karten ; modules : 116 / 84 / 84 ; 204 règles CSS .tbl ; 32 règles th sticky
**commande**: grep -o 'className="tbl' ; grep -c 'position:sticky' src/styles.js

### [5]
**quoi**: Listes
**valeur**: .drow 34 App / 67 modules ; .kf-item 17 / 744 (Verwaltung 71, ErsatzVorbereiten 54, Fuhrpark 44) ; .okrow 7 / 26
**commande**: grep -rc 'kf-item' src/modules | sort

### [6]
**quoi**: Pastilles / chips
**valeur**: wchip 134 App / 520 modules ; 28 variantes wchip ; 35 classes « chip »
**commande**: grep -rhoE 'className=\{?"wchip[ a-z0-9-]*' | sort | uniq -c

### [7]
**quoi**: frage( / toast(
**valeur**: frage 88 / 269 ; toast 383 / 1 131 ; types toast : err 182, warn 38, ok 3, info 2 ; natifs restants : alert 3, confirm 3, prompt 4 ; `toast` reçu en prop par 131 fichiers
**commande**: grep -o 'frage(' ; grep -o 'toast(' ; grep -rl '\btoast\b' src/modules | wc -l

### [8]
**quoi**: Modales
**valeur**: className="modal 41 App / 44 modules ; ln-panel 31 ; ≥ 10 familles de superposition ; role=dialog 25 ; aria-modal 12 ; .sheet/.drawer/.dialog : 0 règle CSS
**commande**: grep -rhoE 'className=\{?"[a-z0-9-]*(modal|overlay|schleier|sheet|blatt|panel|drawer|lade|popup|dialog)' | sort | uniq -c

### [9]
**quoi**: Styles en ligne style={{
**valeur**: 447 App ; 910 modules ; 57 components ; propriétés : marginTop 348, gap 92, margin 90, display 83, color 71, marginBottom 52
**commande**: grep -rho 'style={{' | wc -l ; grep -oE '(marginTop|gap|…):' | sort | uniq -c

### [10]
**quoi**: Emoji (\p{Extended_Pictographic})
**valeur**: App 516 (106 dans <button>) ; modules 2 236 (413 dans <button>, 85 fichiers) ; components 40 ; top : ⚠233 ↩158 🗑100 🔒92 ⏳73 📎68 ⛔62 🚗58 📅53 🏠51
**commande**: node -e … /\p{Extended_Pictographic}/gu + /<button[^>]*>[^<]*?\p{Extended_Pictographic}/gu

### [11]
**quoi**: SecIkone adoption
**valeur**: 72 fichiers importent secIkone ; 198 sec-n via secIkone ; 13 sec-n bruts ; 8 autres expressions ; 52 icônes LinienIcon ; 56 <LinienIcon>
**commande**: grep -rl secIkone ; grep -rho 'sec-n">{secIkone' | wc -l

### [12]
**quoi**: États vides
**valeur**: <Empty> 58 (App) / 1 (modules) ; className="empty 2 / 219 ; 62 classes *-leer en CSS ; variantes JSX : sm-leer 25, qmu-leer 10, kfv-leer 10, dka-leer 8, wis-leer 7, kvb-leer 7, jd-leer 7, bz-leer 6, amp-leer 6…
**commande**: grep -rhoE 'className="[a-z0-9-]*-leer[a-z0-9 -]*"' | sort | uniq -c ; grep -rhoE '\.[a-z0-9-]+-leer\b' src/styles.js src/styles/*.js | sort -u | wc -l

### [13]
**quoi**: Onglets
**valeur**: .seg 1 App / 3 modules ; .seg2 13 / 16 ; 20 classes d'onglets privées ; .seg2 redéfini 7 fois (styles.js:956, 1273, 1833, 2907, 3004, 3674, 4675, 15638)
**commande**: grep -rhoE 'className=\{?"[a-z0-9-]*-(tabs|tab|reiter|segs?)\b' | sort | uniq -c

### [14]
**quoi**: Bereiche / Reiter du patron 03.11
**valeur**: 29 Bereiche / 55 Reiter sur 7 tables ; 7 montages ModulKopf + 1 LnKopf ; ZentraleBand monté 2× (App.jsx:5683, 17975) ; EIGENER_KOPF 7 vues
**commande**: node … matchAll(/segs:\s*\[([^\]]*)\]/g)

### [15]
**quoi**: Boutons
**valeur**: <button 440 App / 1 600 modules ; 36 variantes de classe ; btn-ghost 519, linkbtn 295, btn-prim 139, btn-mini 76, btn 56, btn-dark 20, btn-danger 8 ; 238 boutons sans classe btn* ; 8 sans className
**commande**: grep -rhoE '<button[^>]*className=\{?"[^"]*"' | … | sort | uniq -c

### [16]
**quoi**: Champs
**valeur**: DatumFeld 124, GeduldigesFeld 65, ZahlFeld 61, StammTextFeld 9, TarifFeld 8, StabilesFeld 4, MonatFeld 2, PassendesFeld 1, JosanWahl 302 ; natifs : type=date 2, type=month 5, type=number 89, <select 36, <textarea 102, <input 525
**commande**: grep -rho '<DatumFeld[ />]' … | wc -l

### [17]
**quoi**: Titres bruts et préfixes CSS
**valeur**: <h2 15, <h3 55, <h4 95 dans les modules ; 175 préfixes de classes distincts ; 467 @media dans styles.js
**commande**: grep -rhoE 'className=\{?"[a-z][a-z0-9]*-' | sort -u | wc -l

### [18]
**quoi**: Accessibilité / ancres
**valeur**: data-anker 2 942 (modules+App+components) ; aria-label 459 ; title= 1 203 ; role=button 23 ; no-print 574
**commande**: grep -rho 'data-anker=' | wc -l

### [19]
**quoi**: Bornage des listes (Wortlaut 457)
**valeur**: .table-scroll{max-height:62vh} (styles.js:434) ; 144 `.slice(0,` modules + 44 App ; SichtbarBlock 3 / SichtbarZeilen 1 usages
**commande**: grep -rho 'slice(0,' src/modules | wc -l

### [20]
**quoi**: Toast unique
**valeur**: 1 implémentation (App.jsx:1197) ; .toast 7 règles (styles.js:172) ; types CSS : ok/warn/err seulement
**commande**: grep -rn 'const toast=useCallback'

## problemes

### [1]
**titre**: Les primitives d'App.jsx ne sont pas exportées : Sec et Kpi sont recopiés à la main
**detail**: FAIT : `function Sec` (App.jsx:882) et `function Kpi` (App.jsx:915) ne sont pas exportés ; les modules écrivent 228 <section className="sec"> à la main (78 fichiers) et 6 copies locales de Sec avec 3 signatures (n/t/sub/actions, ic/t/sub/chip, n/t/sub/kopf) ; 4 `function Kpi` + 58 tuiles .kpi tissées. Toute évolution de la carte-section (ex. hautDeGamme.js:62 restyle .sec-h) ne touche que le CSS, jamais la structure (anker, ordnung, sprung, ttSatz pour les titres à nombre : X16) → les copies n'ont ni `sprung` ni `ordnung` ni `data-anker`.
**gravite**: haute
**ou**: src/legacy/App.jsx:882-921 ; src/modules/dateien/BaustellenPostfach.jsx:95 ; src/modules/ln/LnManagementView.jsx:90

### [2]
**titre**: KpiKachel : la dédoublonnage est nommé mais pas fait (1 usage sur ~80 tuiles)
**detail**: FAIT : le commentaire de src/components/KpiKachel.jsx:4 annonce « sieben Abschriften » ; mesuré : 1 <KpiKachel>, 25 <Kpi> dans les modules via copies locales, 58 .kpi manuels. Les copies divergent : RechnungAbgleich sans onOpen (viole la règle (2) de Wilfrid 04.09 « une tuile qui résume doit s'ouvrir »), LeitstandBericht avec `sub` en .kl margin 2.
**gravite**: moyenne
**ou**: src/components/KpiKachel.jsx:4 ; src/modules/ln/components/RechnungAbgleich.jsx:29 ; src/modules/kraftstoff/components/LeitstandBericht.jsx:15

### [3]
**titre**: Deux générations d'écran de module coexistent (patron Zentrale 03.11 vs Bereich routé par le menu)
**detail**: FAIT : 8 montages suivent ModulKopf→ModulBereiche→seg2 ; Fuhrpark (11 vues), Verwaltung (7), Teamleiter (4), GfCockpit (3), Statistik (4), Lohn (9 onglets .seg/.seg2 internes) n'ont ni Kopf, ni Bereiche, ni anneau : le même utilisateur change de « grammaire » en changeant de module. Le menu sacré (n°60) porte les sous-vues des anciens modules, les Bereiche portent celles des nouveaux : la hiérarchie est à deux endroits.
**gravite**: haute
**ou**: src/modules/fuhrpark/components/FuhrparkBereich.jsx:2320 ; src/modules/verwaltung/components/VerwaltungBereich.jsx:3099 ; src/modules/kraftstoff/components/KraftstoffLeitstand.jsx:102

### [4]
**titre**: LnBereiche duplique ModulBereiche
**detail**: FAIT : src/modules/ln/components/LnBereiche.jsx:12-35 est le même JSX que ModulBereiche.jsx:16-36 avec des classes ln-bereiche/ln-bereich/ln-bereich-zahl au lieu de mod-* ; les CSS (lnModul.js, modulPremium.js) se doublent donc aussi.
**gravite**: moyenne
**ou**: src/modules/ln/components/LnBereiche.jsx:12 ; src/modules/gemeinsam/ModulBereiche.jsx:16

### [5]
**titre**: L'état vide a 62 dialectes
**detail**: FAIT : 62 classes *-leer en CSS, 219 className="empty" à la main, 26 .okrow, plus .hint utilisé comme vide ; 1 seul <Empty> module. Le patron G6 (« nicht geladen » vs « vraiment vide », LeseFehler.jsx) n'est appliqué que par les 11 LeseFehlerHinweis + Empty d'App : la majorité des vides modules ne distinguent pas « pas chargé » de « rien ». n°105 (« un vide n'est jamais un cul-de-sac ») n'est pas garanti par un composant.
**gravite**: moyenne
**ou**: src/components/LeseFehler.jsx:1 ; src/legacy/App.jsx:922-928 ; src/modules (grep -leer)

### [6]
**titre**: Espacement et couleur posés en ligne (1 357 style={{), dont 348 marginTop
**detail**: FAIT : 910 style={{ dans les modules, 447 dans App ; marginTop 348, gap 92, margin 90, color 71, background 31. Les jetons --sp-* existent (styles.js:9573 .field utilise var(--sp-1)) mais ne gouvernent pas le rythme vertical ; le thème sombre dépend donc de 71 couleurs en ligne (C.ink, C.slate… via JS, pas via var()).
**gravite**: moyenne
**ou**: grep -rho 'style={{' src/modules ; src/components/KpiKachel.jsx:31 (style background/color en dur depuis C)

### [7]
**titre**: Emoji massifs dans les gestes (413 boutons/onglets) alors que la doctrine du 03.11 est « kein Emoji, Linien-Ikone »
**detail**: FAIT : SecIkone ne couvre que .sec-n ; les onglets .seg2 du patron A gardent ⛽ 🧾 🛠 ↩ 📈 🧭 Σ (KraftstoffLeitstand.jsx:137-150), les .kf-item/btn-ghost portent ⚠ ↩ 🗑 🔒 ⏳ ; 2 236 pictogrammes modules. Le propriétaire a dit « tout est grossier … chaque système les peint autrement » (SecIkone.jsx:4).
**gravite**: moyenne
**ou**: src/modules/kraftstoff/components/KraftstoffLeitstand.jsx:137-150 ; src/modules/gemeinsam/SecIkone.jsx:4

### [8]
**titre**: 36 variantes de bouton, 238 boutons sans classe de bouton, 20 familles d'onglets privées
**detail**: FAIT : btn-ghost/btn-prim/btn-dark/btn-danger/btn-mini/btn/linkbtn + pa2-btn, ja-btn, tut-btn, amp-btn, wis-knopf, uk-btn, qmu-btn, pk-knopf, mam-btn, nk-btn, mz-btn, mwk-knopf, jw-knopf, hk-knopf, dl-knopf, checkin-btn… ; tabs : akt-tab, ckl-tab, bei-seg, td-seg, dka-tab, pj-tabs, pa2-reiter, ja-reiter, dl-reiter, kst-tab, kos-tab, kfv-tab… Chaque module a redessiné le même geste (choisir un onglet, agir, filtrer).
**gravite**: moyenne
**ou**: src/modules (grep className boutons) ; src/styles.js:111-134, 956

### [9]
**titre**: Au moins 10 familles de superposition sans primitive commune (modal, ln-panel, schleier, blatt, tiroir, sheet, dialog, laden, panel)
**detail**: FAIT : .modal (520 px, radius 22) 85 usages, ln-panel 31, tut-schleier 7, klr-dialog 5, kf-laden 5, mat-sheet, *-blatt ×4, jd-tiroir-schleier, pa2-schleier, nk/mam/nbell/phc-panel ; 25 role=dialog, 12 aria-modal pour ≥ 85 modales : focus-trap, Échap, scroll-lock et safe-area sont ré-implémentés ou absents selon la famille. Aucune règle .sheet/.drawer en CSS malgré le besoin mobile.
**gravite**: haute
**ou**: src/styles.js:878-879 ; src/modules/ln/components/*.jsx (ln-panel) ; src/modules/material/components/MaterialAktionSheet.jsx

### [10]
**titre**: Tableaux : ~30 <table className="tbl"> hors .table-scroll, et .tbl est redéfini 204 fois
**detail**: FAIT : modules 116 .tbl pour 84 table-scroll ; App 32 pour 31. Wortlaut 457 (taille fixe + défilement) n'est pas garanti par la primitive mais par la discipline de chaque écran ; la transformation en cartes (.tbl-karten < 620 px) masque le thead → sans en-tête, les cartes-lignes dépendent du contenu de chaque td (data-label ?) ; 32 règles th sticky dispersées.
**gravite**: moyenne
**ou**: src/styles.js:434-437, 5245-5256

### [11]
**titre**: Trois champs « patients » pour le même besoin (frappe locale, écriture au blur)
**detail**: FAIT : StammTextFeld (App.jsx:889, 9 usages), GeduldigesFeld (components, 65), StabilesFeld (components, 4) ; chacun avec sa règle de synchronisation (120 ms, S01…). 89 type=number natifs coexistent avec ZahlFeld (61).
**gravite**: basse
**ou**: src/legacy/App.jsx:889 ; src/components/GeduldigesFeld.jsx ; src/components/StabilesFeld.jsx

### [12]
**titre**: Le toast est injecté par prop dans 131 fichiers ; type « info » appelé 2× sans style
**detail**: FAIT : `toast` prop drilling (App.jsx:1197 → tous les Bereich) ; UnterkunftEntscheidung.jsx:234 contourne via g("toast") ; .toast.info n'existe pas en CSS (styles.js:173 : seulement warn/err). Reste 10 confirm/prompt/alert natifs (WebView iOS les bloque, cf. Bestaetigen.jsx:9).
**gravite**: basse
**ou**: src/legacy/App.jsx:1197 ; src/styles.js:173 ; src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:234

### [13]
**titre**: Deux bibliothèques d'icônes au trait (Ic/I d'App.jsx et LinienIcon)
**detail**: FAIT : LinienIcon.jsx:2-3 déclare reproduire « le MÊME dessin que le menu (App.jsx Ic/I) » ; les deux jeux (≈50 et 52 icônes) vivent séparément, non exportés l'un vers l'autre.
**gravite**: basse
**ou**: src/legacy/App.jsx:~790-861 ; src/modules/gemeinsam/LinienIcon.jsx:1-8

### [14]
**titre**: Le préfixe « kf- » (Kraftstoff) sert de grille à toute l'app
**detail**: FAIT : kf-lt-akt 129, kf-lt 23, kf-lt-b 35, kf-item 744 utilisés dans verwaltung, fuhrpark, koordination, statistik, projekte, notation… : le nom ment sur la portée ; .kf-item et .ln-card sont la même déclaration (styles.js:2790 vs 2886).
**gravite**: basse
**ou**: src/styles.js:2790, 2886, 3003

### [15]
**titre**: Virtualisation disponible mais inemployée ; bornes à la main
**detail**: FAIT : SichtbarBlock 3 usages, SichtbarZeilen 1 ; 188 `.slice(0,` posent les limites à la main sans « voir plus » normalisé.
**gravite**: basse
**ou**: src/components/SichtbarBlock.jsx ; src/components/SichtbarZeilen.jsx

## opportunites

### [1]
**titre**: Exporter Sec/Kpi/Empty depuis un module `src/components/primitives` et remplacer les copies (codemod)
**detail**: Rendre `Sec` (avec anker/ordnung/sprung/ttSatz) et `Kpi`→KpiKachel importables ; remplacer les 6 `function Sec` locales et les 4 `function Kpi` ; convertir progressivement les 228 sections à la main (même DOM, mêmes classes → les bancs qui lisent .sec-t/.sec-h ne bougent pas). Gain : un seul endroit pour la refonte de la carte-section (en-tête, densité, sombre).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert X16 (ttSatz), P5/clause 232 (anker sur Sec), règle (2) Wilfrid 04.09 (tuile qui s'ouvre) ; n°60 intact (aucun libellé touché)

### [2]
**titre**: Bibliothèque de composants nommés (déjà prescrite par KONZEPT-PROFESSIONALISIERUNG §4, 28.09.2026)
**detail**: Un dossier `src/ui/` avec : Button (variantes prim/dark/ghost/danger/mini/link, icône LinienIcon à gauche, taille), Tabs/SegmentControl (role=tablist, badge, débordement horizontal mobile), StatusChip (ok/warn/err/info/neutral/gold), CountBadge, DataTable (table-scroll + th sticky + cartes < 620 px avec data-label, tri, vide intégré), ListItem (= kf-item/ln-card/drow unifiés : liseré d'état, titre, méta, actions), EmptyState (3 modes : vide / nicht geladen / filtre, avec geste n°105), Toolbar (= plan-toolbar), Sheet/Drawer/Dialog (une seule superposition : focus-trap, Échap, scroll-lock, safe-area, bottom-sheet au téléphone), PeriodSwitch (◀ KW nn ▶ / Monat / Zeitraum ; aujourd'hui wm-navi, kf-per-nav, klr-monat, ckl-zeitraum, lnwv-perioden, st-nav), SectionCard (= Sec), KpiTile (= KpiKachel), Skeleton (14 variantes aujourd'hui). Les anciennes classes restent en alias CSS le temps de la migration.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md:254-256 (bibliothèque, frage() = boîte courte, statut dans la pastille), clause 457 (DataTable bornée), 442/462 (feuilles qui défilent), 459 (JosanWahl comme modèle d'API « même contrat que le natif ») ; respecte n°60 si les libellés sont passés tels quels

### [3]
**titre**: Généraliser le patron A (ModulKopf + ModulBereiche + Reiter) aux modules du patron B sans toucher le menu
**detail**: Fuhrpark, Verwaltung, Lohn, Statistik, Koordination (Teamleiter/GfCockpit), Personal : écrire une table *Bereiche.js (comme kfBereiche.js) où chaque entrée de menu existante = un Reiter, groupés en Bereiche ; le `switch(view)` reste, la prop `view` devient le `seg`. Le menu sacré garde toutes ses entrées (bereicheLuecken() le prouve au banc) ; l'utilisateur gagne le même Kopf (anneau de la Kennzahl, 3 gestes) partout. ZentraleBand reste au-dessus (déjà monté globalement App.jsx:5683).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert l'ordre Zentralen (zentralen.js:4 « regrouper les modules… »), « réorganise tous les menus sans rien oublier » (lnModul.js:32), n°60 (aucun onglet retiré/renommé, banc kraftstoff-bereiche comme modèle)

### [4]
**titre**: Fusionner LnBereiche dans ModulBereiche
**detail**: Remplacer LnBereiche.jsx par <ModulBereiche bereiche={LN_BEREICHE} anker="ln"> ; garder les data-anker `ln.bereich-*` via le paramètre anker ; aliaser .ln-bereiche→.mod-bereiche en CSS.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Ancres ln.bereiche / ln.bereich-<id> conservées (bancs ln-navigation-bleibt-fest)

### [5]
**titre**: Icônes : un seul jeu (LinienIcon) et remplacement des emoji dans les boutons/onglets par un mapping comme SecIkone
**detail**: Étendre la table KARTE de SecIkone.jsx à un `gesteIkone()` appliqué dans Button/Tabs : le libellé texte reste (la clé EST le texte, i18n intacte), l'emoji devient une icône au trait. Fusionner Ic/I d'App.jsx avec LinienIcon (ré-export). 413 boutons, 85 fichiers.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert « tout est grossier … on doit facilement se repérer » (SecIkone.jsx:4, LinienIcon.jsx:4) et « kein Emoji » (ModulBereiche.jsx:6) ; attention : des bancs cherchent peut-être « ⏳ » dans les toasts (App.jsx:1198 vide la pile sur un msg qui commence par ⏳) → garder le préfixe dans l'API, pas dans le rendu

### [6]
**titre**: EmptyState unique à trois états et migration des 62 *-leer
**detail**: Un composant qui prend `quelle` (G6), `geste` (n°105 : jamais un cul-de-sac), `filtre` (bouton « Alle zeigen » comme mz-leer) ; les classes locales deviennent des modificateurs. Mesure de succès : <Empty> modules de 1 → 200+.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: G6 (30.10) « nicht geladen », n°105, KONZEPT §4 « état vide qui dit pourquoi »

### [7]
**titre**: Rythme vertical par jetons au lieu de marginTop en ligne
**detail**: Introduire des utilitaires de pile (`.stack-1/-2/-3`, `.row`, `.gap-*` sur --sp-*) et un lint ESLint `no-inline-margin` sur les nouvelles lignes ; migrer les 348 marginTop par codemod vers des classes. Rend le sombre et la densité (mode compact bureau) pilotables.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Digue Wortlaut 444 (pas de couleur en dur), DESIGN-PREMIUM (jetons P0)

### [8]
**titre**: DataTable : garantir 457 par construction
**detail**: Un composant qui enveloppe toujours table-scroll (hauteur bornée configurable), th sticky, cartes < 620 px avec `data-label` par cellule (thead masqué aujourd'hui), état vide intégré, et « N de M · mehr » au lieu des 188 slice(0,). Migration des ~30 tableaux hors borne d'abord.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Wortlaut 457 et 442 (taille fixe + défilement), 443/453 (cartes légères, détail au dépli)

### [9]
**titre**: Une seule superposition (Dialog/Sheet) avec bottom-sheet mobile
**detail**: Remplacer .modal-bg/.modal, ln-panel, *-schleier, *-blatt, *-tiroir par un `Overlay` unique (portal, focus-trap, Échap, inert, safe-area, scroll interne borné) et un `Sheet` qui au téléphone monte du bas. Bestaetigen devient un cas de Dialog. Les 25 role=dialog / 12 aria-modal passent à 100 %.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: KONZEPT §5 (décision à plusieurs champs → panneau), Bestaetigen.jsx:9-17 (jamais le natif), clause 462 (feuille qui défile)

### [10]
**titre**: Toast : contexte React + type info stylé + file dédupliquée
**detail**: Un `useToast()` (contexte) à la place du prop drilling dans 131 fichiers ; garder la signature toast(msg,type) pour ne rien casser ; ajouter .toast.info ; icône au trait selon le type.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: AUD-D09-304 (⏳ vide la pile) conservé dans l'API

### [11]
**titre**: Un seul champ texte patient
**detail**: Faire de GeduldigesFeld la référence, ré-exporter StammTextFeld et StabilesFeld comme alias ; remplacer les 89 type=number par ZahlFeld et les 36 <select>/5 type=month restants par JosanWahl/MonatFeld.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Clause 459 (listes natives interdites), Wortlaut 04.09 (dates premium), S01/10.09 (frappe locale)

### [12]
**titre**: Supprimer les 10 confirm/prompt/alert natifs restants
**detail**: Remplacement mot pour mot par frage() (API prévue à cet effet, frage.js:22).
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Wortlaut 25.07 (28) et test final 10.08 (Bestaetigen/frage)

### [13]
**titre**: Renommer la grille « kf-* » en classes neutres (alias) et fusionner kf-item/ln-card/drow en ListItem
**detail**: Les trois sont la même carte-liste ; une seule déclaration avec modificateurs d'état (ok/warn/danger/dim) ; conserver les anciennes classes comme alias CSS tant que des bancs les lisent.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Aucune clause contrariée ; sert la cohérence demandée (« même sens », pas une autre identité)

## contraintes
- n°60 (menus sacrés) : aucune entrée de menu ni Reiter retiré/renommé ; les tables *Bereiche.js doivent couvrir chaque seg (bereicheLuecken(), banc kraftstoff-bereiche) ; les onglets masqués restent dans le DOM (modulPremium.js:11-13).
- 2 942 data-anker (modules+App+components) sont lus par les bancs et le registre des pages (P5/clause 232) : toute primitive doit accepter et propager `anker` (ModulKopf/ModulBereiche/Sec le font déjà) ; ne jamais changer une valeur d'ancre existante (ex. ln.bereich-*, kraftstoff.reiter-*, mitteilungen.filter.*).
- La clé EST le texte (i18n) : les libellés passent par tt()/ttSatz ; une bibliothèque ne doit ni concaténer ni reformater les libellés (X16 : les titres avec nombre passent par ttSatz).
- Les classes CSS existantes sont lues par des bancs et par ZentraleBand (zumAbschnitt cherche `.sec` et `.sec-t`, ZentraleBand.jsx:16-21) : garder .sec/.sec-h/.sec-t/.kpi/.tbl/.table-scroll/.seg2/.wchip/.btn-* au moins en alias.
- Wortlaut 457/442 : toute liste/tableau garde une borne de hauteur et un défilement intérieur, en-tête fixe ; 443/453 : cartes légères, détail au dépli.
- Clause 459 : aucun <select> natif visible ; JosanWahl est la loi (API identique au natif) — modèle à suivre pour tout remplacement de primitive (même contrat, même onChange).
- Bestaetigen/frage : jamais confirm/prompt/alert natifs (WebView iOS) ; focus sur Annuler, mot de sécurité pour l'irréversible, `geheimnis` ne se ferme pas par Échap.
- Règle (2) Wilfrid 04.09 (C-2) : une tuile qui résume s'ouvre (onOpen) ; KpiKachel la porte, les copies locales non — ne pas régresser en migrant.
- G6 (30.10) : un vide qui vient d'une lecture tombée dit « nicht geladen », pas « leer » ; n°105 : un vide mène à un geste.
- Digue Wortlaut 444 et couches premium (lnModul.js, modulPremium.js) : jetons uniquement (var(--…), color-mix), pas de hex/rgba/!important/z-index/position fixe/transform dans les couches modules ; la navigation bleue reste au-dessus (banc ln-navigation-bleibt-fest).
- Wortlaut 202 (ui-schrift.js) : taille et police réglables à volonté → toute primitive utilise l'échelle --fs-* et jamais des px de police.
- Ordre des couches CSS (qualitaet.js:17-21) : la dernière gagne ; hautDeGamme.js:62 restyle déjà .sec-h — une nouvelle couche « bibliothèque » doit se placer après tokens et avant les finitions de module, ou les absorber explicitement.
- A11y acquise à conserver : Avatar aria-hidden (S07/KONF2), DatumFeld couvre l'input natif sans le remplacer, role=tablist/aria-selected des .seg2 nouveaux, .mod-kopf-ring role=img.
- AUD-D09-304 : un toast dont le message commence par « ⏳ » vide la pile — garder ce contrat si les emoji quittent le rendu.
- Hauteur de pouce : .seg button min-height 44 (styles.js:198, 4675), JosanWahl 44 px/ligne — pas de cible < 44 px au téléphone.

## citations_proprietaire

### [1]
**mot_pour_mot**: tout est grossier … mal aligné … on doit facilement se repérer
**ou**: src/modules/gemeinsam/SecIkone.jsx:4-5 ; src/modules/gemeinsam/LinienIcon.jsx:4-5
**date**: 03.11.2026
**statut**: appliqué aux en-têtes de section (secIkone) et aux Zentralen ; NON appliqué aux 413 boutons/onglets emoji

### [2]
**mot_pour_mot**: grossier, mal aligné
**ou**: src/modules/gemeinsam/ModulBereiche.jsx:4 (« Zweite Hand ») ; ZentraleBand.jsx:6 « grossier … on doit se repérer »
**date**: 03.11.2026
**statut**: appliqué : cartes Bereiche sans numéro 01/02, sans emoji, icône du menu

### [3]
**mot_pour_mot**: restructure et optimise le module matériel et matériel QR sans rien oublier … premium, beau
**ou**: src/styles/modulPremium.js:3-4 ; src/modules/material/matBereiche.js:3
**date**: 03.11.2026
**statut**: appliqué (patron A) à Material / Material-QR

### [4]
**mot_pour_mot**: très très beau, très premium, raffiné, fin … attention aux couleurs et à la police … réorganise tous les menus sans rien oublier
**ou**: src/styles/lnModul.js:32-33
**date**: 03.11.2026
**statut**: appliqué au module LN ; les modules du patron B (Fuhrpark, Verwaltung, Lohn, Statistik, Koordination) ne l'ont pas reçu

### [5]
**mot_pour_mot**: crée une Kraftstoff-Zentrale, une Unterkunft-Zentrale, une Lohn-Zentrale, une Statistik-Zentrale, une Fuhrpark-Zentrale, une Kommunikation-Zentrale, une Qualitätsmanagement-Zentrale, une Koordination-Zentrale … le but c'est de regrouper les modules séparés en une centrale, les modules qui vont ensemble
**ou**: src/modules/gemeinsam/zentralen.js:4-8
**date**: 03.11.2026
**statut**: appliqué via ZentraleBand (bande au-dessus de chaque vue) ; les Zentralen Lohn/Statistik/Fuhrpark/Koordination n'ont que la bande, pas le Kopf de module

### [6]
**mot_pour_mot**: Kraftstoff … deux profils différents
**ou**: src/modules/kraftstoff/kfBereiche.js:3
**date**: 03.11.2026
**statut**: appliqué : 9 onglets en 4 Bereiche, aucun retiré (n°60, banc kraftstoff-bereiche)

### [7]
**mot_pour_mot**: selon le profil, on doit pouvoir voir les messages et les attentes (demandes) des Mitarbeiter et pouvoir rapidement traiter leur demande.
**ou**: src/modules/mitteilungen/components/MitteilungenZentrale.jsx:4-6
**date**: 03.11.2026
**statut**: appliqué (Mitteilungen-Zentrale, 2 Bereiche, file)

### [8]
**mot_pour_mot**: css problème … on doit pouvoir scroller
**ou**: src/styles/modulPremium.js:173 (Papierkorb)
**date**: 03.11.2026
**statut**: corrigé localement

### [9]
**mot_pour_mot**: Rien dans l app ne doit etre long a caise des donnés .il doit avoir un systeme de taille fixe et un systeme de scroll pour eviter les taille indefinie
**ou**: src/styles.js:20323-20325 ; docs/ANFORDERUNGEN-WORTLAUT.md:8411 (clause 457)
**date**: 08.10.2026
**statut**: appliqué par écran (table-scroll 62vh, slice) ; non garanti par une primitive

### [10]
**mot_pour_mot**: C trop moche ca » puis « Partt dans l app ou c est comme ca doit etre rapidement corriger
**ou**: src/modules/gemeinsam/JosanWahl.jsx:1-2, 8-10 (clause 459)
**date**: 2026 (clause 459)
**statut**: appliqué : JosanWahl 302 usages ; 36 <select> natifs subsistent

### [11]
**mot_pour_mot**: quand on veut mettre la date dans l'app, le tt.mm.jjjj je trouve ça trop bizarre — rends ça plus premium et plus harmonieux partout où il y a des dates
**ou**: src/components/DatumFeld.jsx:4-6
**date**: 04.09.2026
**statut**: appliqué : DatumFeld 124 usages ; 2 type=date bruts restent

### [12]
**mot_pour_mot**: on doit pouvoir agrandir et baisser la taille à volonté de la police, et changer également la police d'écriture, à volonté
**ou**: src/lib/ui-schrift.js:1-2, 7-9 (Wortlaut n°202)
**date**: 12.09.2026
**statut**: appliqué (9 crans, 24 familles) — contrainte : échelle --fs-* partout

### [13]
**mot_pour_mot**: lorsqu'on clique sur un schicht (sa miniature) pour le löschen on doit avoir un message pour se rassurer ; s'il clique sur ok ça se löschen
**ou**: src/components/Bestaetigen.jsx:4-6 (Wortlaut 25.07 (28))
**date**: 25.07.2026
**statut**: appliqué : frage()/Bestaetigen ; 10 confirm/prompt/alert natifs restent

### [14]
**mot_pour_mot**: règle (2) de Wilfrid — C-2. Une tuile qui RÉSUME un objet doit s'ouvrir
**ou**: src/legacy/App.jsx:912-915
**date**: 04.09.2026
**statut**: appliqué dans Kpi d'App et KpiKachel ; non respecté par les copies Kpi des modules (RechnungAbgleich, LeitstandBericht, DiagnoseView)

### [15]
**mot_pour_mot**: Une bibliothèque de composants nommés et uniques : bouton, chip d'état, badge de compteur, table avec en-tête fixe, panneau latéral, boîte de confirmation, formulaire avec validation en ligne, état vide qui dit pourquoi, état de chargement, état d'erreur qui dit quoi faire.
**ou**: docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md:254 (concept validé, §4-6)
**date**: 28.09.2026
**statut**: prescrit, non réalisé (mesures ci-dessus)