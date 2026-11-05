**dimension**: Audit typographique, chromatique et iconographique de la feuille (src/styles.js + 30 couches src/styles/*.js) et des écrans (App.jsx, modules)
**resume**: FAITS MESURÉS (scripts node/grep, commentaires retirés). La feuille principale src/styles.js (21 440 lignes, 1,48 Mo brut, 0,89 Mo sans commentaires, ~10 500 règles simples) et les 30 couches (4 177 lignes, 0,29 Mo) ne parlent pas la même langue : la feuille porte 1 742 hex littéraux, 583 rgba(, 178 dégradés, 99 !important et seulement 14 color-mix( ; les couches 59 hex (dont 45 dans tokens.js, 20 dans qualitaet.js), 0 rgba, 0 dégradé, 0 !important et 412 color-mix(. TYPOGRAPHIE : trois échelles coexistent — --fs-* cité directement 1 279 fois (11 paliers 9–30 px, index.html:41), les six rôles --t-* du bloc P0 (styles.js:9380-9384) cités 627 fois, une échelle locale --sx-t-* (startseiteReal.js:29) et 16 clamp() de titres hors échelle ; les graisses sont écrasées vers le haut : 800 (249 littéraux + 261 var(--fw-stark)) et 700 (216) dominent, 900 compte 135 littéraux + 49 var(--fw-zahl) sur 82 sélecteurs dont beaucoup sont du TEXTE (.mainbar-t, .btn-wa, .print-title, .ja-titel, .tut-*), alors que 400/500 n'apparaissent que 23 fois ; la doctrine P0 (DESIGN-PREMIUM §2) dit « 600 corps, 800 fort, 900 réservé au chiffre » et la doctrine HAUT (§1.3) dit « 400–500 corps, 650–700 titres, 800/900 exceptions » : les deux doctrines se contredisent et la feuille ne suit ni l'une ni l'autre. 191 règles text-transform:uppercase (176 sélecteurs) + 28 dans les couches ; 106 des 113 <Sec t="…"> sont écrits en VERSALIEN dans la clé tt elle-même (donc changer la casse est un changement de Wortlaut, pas de CSS) ; 49 valeurs distinctes de letter-spacing dans la feuille (mélange px et em, de -1.8px à 9px) et 34 dans les couches ; ~30 valeurs d'interligne dont 1.55 (73) et 1.5 (58) à côté du jeton --lh-text (90). COULEUR : des 1 477 hex en règles, 1 009 (68 %) vivent sous [data-theme=dark] ; 648 règles sombres sont 100 % littérales et 437 de ces hex valent EXACTEMENT un jeton sombre existant (remplaçables 1:1) ; le thème sombre est donc peint à la main dans styles.js (977 reprises) alors que dunkel.js/hautDeGamme.js le font par jetons. Dégradés : 158 linear + 20 radial, sur .app-bg, .sec-h, .kpi, .side-nav button.on, .tabbar button.on, .btn-prim, .btn-dark, .mainbar, .k2-head, les héros et bannières — contraire au principe 1 de P0 et à HAUT §1.1 (« keine Verläufe auf Bedienelementen ») ; hautDeGamme.js les recouvre pour .shell mais ils sont toujours servis. RAYONS/OMBRES : trois vocabulaires chacun (--r/--r2 l.81 ; --r-s/m/l/knopf/voll l.5605/9360 ; --hg-r-* hautDeGamme.js:32 — et --sh/--sh2 l.81/1209/2167 ; --sh-1/2/3 l.5610 ; --hg-sh-* l.37) plus 62 valeurs littérales distinctes de border-radius (1 291 déclarations) et 203 box-shadow distinctes (618 déclarations, 258 seulement via jeton). ESPACE : 2 156 padding/gap/margin en px dur contre 1 987 en var(--sp-*) ; --sp-6/--sp-7 quasi inutilisés (2/0) : aucun rythme de section ; 449 blocs @media sur 67 expressions distinctes (620, 430, 560, 820, 640, 390, 760, 1020, 600, 540, 520, 420…). ICÔNES : quatre jeux SVG au trait qui se dupliquent (I 28 clés App.jsx:829-858 trait 1,8/18 px ; LinienIcon 52 noms trait 1,8/20 px ; DtIcon 12 trait 1,75/18 px ; StartIcon 16 trait 1,75/20 px) et 2 863 emoji dans le code d'interface (App.jsx 503, 176 fichiers sur 273, 213 glyphes distincts : ✓ 472, ⚠ 214, ✕ 99, ✎ 78, 🔒 77, 🗑 72…) dont 282 dans des boutons, 268 dans des toasts, 73 en pastille de titre Sec n=, 62 en infobulle, 57 en tableau, 17 en <option>, 15 profils DROLE_IC (roles.js:61) ; le menu principal NAVG (App.jsx:3426) emploie déjà I.* (0 emoji) et SecIkone.jsx mappe l'emoji des têtes de section vers LinienIcon. Polices : Inter variable 400–900 auto-hébergée (inter.css), 2 fichiers 133 Ko, display swap, preload latin ; 24 piles au choix de l'utilisateur et 9 crans 80–200 % (ui-schrift.js). Largeur : .content max-width 1440 px (2160 à ≥1900, 2560 à ≥2400) sans mesure de lecture, --lese 76ch employé 39 fois seulement ; .maapp bridé à 520 px. Les bancs figent les plafonds par ÉGALITÉ (p2.phasec-premium.test.js:928/942/951 : 1742/99/178) et par digue (wortlaut-444 ≤135 graisses 900, ≤3843 hex, ≤601 rgba) ; 104 tests lisent le texte de styles.js, 28 fichiers de test citent un emoji pictographique et 15 citent ✓/✕/⚠ dans une assertion, 4 citent `<Sec n="emoji"`.

## inventaire

### [1]
**element**: Échelle --fs-* (11 paliers 9–30 px) — définition racine
**ou**: index.html:41 ; src/styles/tokens.js:38-42 (FS_SKALA)
**fait**: --fs-3xs 9, xxs 10, xs 11, sm 12, md 13, lg 15, xl 17, 2xl 19, 3xl 22, 4xl 26, 5xl 30 ; plancher téléphone ≤640 px : 11/11.5/12/13/14 (styles.js:4588) ; même plancher pour .maapp 621–1024 px (styles.js:21108)

### [2]
**element**: Six rôles typographiques --t-display/titel/kopf/text/klein/mikro + 3 graisses + 3 interlignes + --lese
**ou**: src/styles.js:9380-9389
**fait**: --t-* citent --fs-* ; --fw-text 600, --fw-stark 800, --fw-zahl 900 ; --lh-eng 1.25, --lh-text 1.5, --lh-lesen 1.6 ; --lese 76ch. Reprise .maapp : --t-text=fs-lg, --t-kopf=fs-xl (styles.js:20966) et --fw-zahl=var(--fw-stark) (styles.js:19545)

### [3]
**element**: Troisième échelle locale --sx-t-xs/sm/md/lg (12/13/15/17)
**ou**: src/styles/startseiteReal.js:29
**fait**: 34 usages (font-size:var(--sx-t-*)) hors des deux échelles de la maison

### [4]
**element**: Titres en clamp() hors échelle
**ou**: styles.js (4 : clamp(26px,8vw,40px)!important, clamp(22px,7.2vw,31px)!important…) ; couches (12 : clamp(40px,10vw,64px), clamp(34px,3.4vw,46px)…)
**fait**: 16 tailles de héros/chiffres qui n'obéissent pas au cran de police de l'utilisateur

### [5]
**element**: Palette C « Atelier » (34 clés)
**ou**: src/styles/tokens.js:6-25
**fait**: shell/shell2/shell3 (navy), ink/ink2/body, prim/primSoft/primPale/primDeep (or), bordeaux*, wm*, nacht*, paper/card/line/lineSoft, slate/slate2/muted, green/red/amber/blue/lilac + *Soft ; citée 1 972 fois dans styles.js, 15 fois dans les couches

### [6]
**element**: Bloc P0 : 24 jetons de rôle, clair puis sombre
**ou**: src/styles.js:9399-9454 (clair), 9474-9494 (sombre), 9505-9515 (print)
**fait**: --grund/--flaeche/--flaeche-hoch/--flaeche-tief/--tinte/--linie/--linie-weich/--linie-stark/--akzent/--akzent-weich/--akzent-tinte/--akzent-tx/--fokus/--st-{ok,warn,gefahr,info,neutral}(-fl)/--st-voll-tx/--tx-body/--tx-muted/--tx-gold (5665) ; usages : --tx-muted 645, --tinte 368, --flaeche 240, --linie 217, --akzent 149 … --grund 16 seulement

### [7]
**element**: Jetons --nacht-* (Tutorial, barre haute, boot)
**ou**: src/styles.js:9463-9466
**fait**: --nacht-creme #EFE6CE, --nacht-elfenbein #F6F0E0, --nacht-gold #C9A55C, --nacht-dunst #B9C2D0 ; très employés dans les couches (nacht-gold 73, nacht-elfenbein 58)

### [8]
**element**: Jetons --coque-* (barre latérale, ne suit pas le thème)
**ou**: src/styles.js:11136-11149
**fait**: --coque-tinte, -tinte-2, -titel (or clair), -fokus, -linie, -flaeche, -flaeche-2 (rgba blanc .055/.10)

### [9]
**element**: --gold et --navy = DÉGRADÉS (pas des couleurs)
**ou**: src/styles.js:1211-1212 (1re), 2167 (redéfinition --gold)
**fait**: --gold:linear-gradient(135deg,#D9B36A,prim,#A9823D) ; --navy:linear-gradient(135deg,#101722,#1B2740,#233350) ; employés par .sec-h (1227), .sec-n (1229), .btn-prim (1240), rail des Köpfe (kopfPremium.js)

### [10]
**element**: Trois vocabulaires d'ombres
**ou**: styles.js:81 et 1209-1210 et 2168-2169 (--sh/--sh2, redéfinis 3×) ; styles.js:5610-5612 (--sh-1/2/3 clair) et 5671-5673 (sombre, alpha .28/.34/.50) ; hautDeGamme.js:37-46 (--hg-sh-1/2/3 en color-mix)
**fait**: 618 box-shadow dans styles.js (203 distinctes, 119 none, 258 via jeton) ; couches 286 (143 distinctes, 84 none, 44 via jeton)

### [11]
**element**: Trois vocabulaires de rayons
**ou**: styles.js:81 (--r 14/--r2 18) et 1208 (--r 16/--r2 20) ; styles.js:5605 (--r-s 10/--r-m 14/--r-l 20) et 9360-9361 (--r-voll 999, --r-knopf 13) ; hautDeGamme.js:32 (--hg-r-karte 20, -kachel 16, -feld 12, -knopf 12, -pille 999)
**fait**: 1 291 border-radius dans styles.js, 62 valeurs distinctes : var(--r-s) 281, var(--r-m) 155, 10px 91, 12px 86, 999px 86, var(--r-voll) 84, 8px 62, 50% 50, 14px 47, 9px 36, 11px 35, 13px 24, 16px 18… ; couches 373/45

### [12]
**element**: Dégradés (178, tous dans styles.js)
**ou**: styles.js:87 (.app-bg radial), 90 (boot), 100, 111 (.btn-dark), 134 (.btn-prim 180deg), 1227-1228 (.sec-h --navy + filet or), 2182 (.sec-h clair #FFF→#FBF7EF), .kpi, .side-nav button.on, .tabbar button.on, .mainbar(:after), .k2-head/.k2-rail, .geld-hero, .pw-*, .lg-*, .wm-card-h/.wm-slot-h, .bday-banner, .import-banner…
**fait**: 158 linear + 20 radial ; ~31 sous [data-theme=dark] ; propriétés : background 99, background-image 4, mask-image 4, jetons --gold/--voile-fin/--wm-crew-voile 3 ; 0 dans les couches

### [13]
**element**: Jeu d'icônes I (28 clés, composant Ic)
**ou**: src/legacy/App.jsx:829-858
**fait**: grille 24, trait 1,8, 18 px par défaut, currentColor ; 112 usages (check 15, doc 9, send 7, inbox 7, chart 6, box 6, alert 6…) ; le menu NAVG (App.jsx:3426+) n'emploie QUE I.* (0 emoji)

### [14]
**element**: LinienIcon (52 noms)
**ou**: src/modules/gemeinsam/LinienIcon.jsx:1-71 (size=20, strich=1.8)
**fait**: copie les 28 de I + 24 nouveaux (haus, pin, link, truck, beleg, verlauf, einstellungen, waage, scan, bett, vertrag, suche, schloss, speichern, schild, glocke, telefon, liste, werkzeug, auto, baustelle, sync, kreuz, stern, ziel, stift, globus, sonne, pause, hut, mond, punkt, person) ; 18 fichiers l'importent ; employé dans le menu pour les Zentralen (App.jsx:5361)

### [15]
**element**: DtIcon (12) et StartIcon (16) — jeux parallèles
**ou**: src/modules/dispoteam/components/DtIcon.jsx (trait 1,75, 18 px) ; src/modules/smart/components/StartIcon.jsx (trait 1,75, 20 px)
**fait**: doublons sémantiques : haken≈check, zurueck ×3, plus ×2, nachricht≈chat ×3, datei≈doc≈dokument, kalender≈plan, uhr≈clock, leute≈users, ort≈pin ; deux épaisseurs de trait (1,8 vs 1,75) et deux tailles par défaut (18 vs 20)

### [16]
**element**: SecIkone : table emoji → LinienIcon pour les têtes de section
**ou**: src/modules/gemeinsam/SecIkone.jsx:14-27 ; appelée App.jsx:883 (secIkone(n))
**fait**: 45 groupes d'emoji mappés ; ne couvre que .sec-n (pas les boutons, toasts, tableaux, options)

### [17]
**element**: Emoji dans l'interface (hors tests, hors commentaires)
**ou**: src/legacy/App.jsx (503) ; VerwaltungBereich.jsx 165 ; FuhrparkBereich.jsx 112 ; SecIkone.jsx 107 (table) ; LnManagementView.jsx 101 ; MaterialVerfolgung.jsx 87 ; StatistikBereich.jsx 68 ; TeamleiterBereich.jsx 61 ; BaustellenPostfach.jsx 60 ; DiagnoseView.jsx 58…
**fait**: 2 863 occurrences, 213 glyphes distincts, 176/273 fichiers ; contextes : span/small/div 1 032, bouton 282, toast/alerte 268, Sec n= 73, title= 62, tableau 57, option 17, DROLE_IC 10, h1-h4 4 ; boutons dont le libellé COMMENCE par un glyphe : 33 (App.jsx 15) ; 3 emoji en content: CSS (✓ ×2, ☐)

### [18]
**element**: DROLE_IC — 15 emoji de profil
**ou**: src/lib/roles.js:61 ; usages App.jsx:3160 (icône de session, repli "🚫"), App.jsx:3441 (.pw-ic) ; zentralen.js:28-75 (ic emoji + champ linie en parallèle)
**fait**: master 👑, chefin 💼, teamleiter 🎯, einsatzleiter 🧭, statistiker 📊, lohn 💶, kraftstoff ⛽, fuhrpark 🚐, verwaltung 🪪, material 📦, lnb ✅, projektmanager 📐, unterkunft 🏠, fahrgemeinschaft 🚗, qm 🔍

### [19]
**element**: Têtes de section <Sec> et leurs styles empilés
**ou**: App.jsx:882-885 (markup .sec-h/.sec-n/.sec-t/.sec-sub) ; styles.js:421-423, 1161, 1227-1230, 2182-2185, 3760, 19606, 20001, 21046 ; hautDeGamme.js:64-65, 167-168 ; lnModul.js:107 ; modulPremium.js:65 ; maPremium.js:44-45 ; zentraleV2.js:121,173
**fait**: .sec-h redéfini 13× dans styles.js + 3× couches ; .sec-t passe de 800/.7px blanc sur navy (423) à text-transform:none 600 (2185) puis uppercase .12em t-mikro (21046) puis 650 .075em fs-md (hautDeGamme:65) : quatre dessins successifs dans la cascade

### [20]
**element**: Bouton principal .btn-prim
**ou**: styles.js:134 (dégradé 180deg, 900, r 12), 1240 (var(--gold), r 13, ombre or .38), 1310, 2151… (19 redéfinitions) ; hautDeGamme.js:94 (.shell .btn-prim : aplat var(--akzent), 650, -.003em, r 12)
**fait**: 23 écritures de .btn-prim ; au bureau la dernière (hautDeGamme) gagne : or mat, 650 ; sur l'app MA (hors .shell) le dégradé + 900 restent

### [21]
**element**: Étiquette .lbl (capitales)
**ou**: styles.js:159 (fs-xxs, fw-text, uppercase, .5px), 1253, 1303, 3146
**fait**: 93 usages App.jsx + 327 modules ; banc v10.be-km-plancher-in-kapitaelchen.test.js:153 EXIGE text-transform:uppercase sur .lbl

### [22]
**element**: Pastilles .wchip / .kf-chip (900 + capitales)
**ou**: styles.js (.wchip{…font-weight:900…text-transform:uppercase…}) ; usages wchip : 130 App.jsx + 490 modules
**fait**: banc agenten-11-09-material-pastille-lettre-par-lettre.test.js:89 cite la règle .wchip MOT POUR MOT (900, uppercase) ; rezept-pruefungsschein:577-585 exige uppercase sur .kf-chip et .wm-ci em

### [23]
**element**: Police Inter auto-hébergée
**ou**: public/fonts/inter.css:33-48 ; index.html:31-32 (preload latin + stylesheet)
**fait**: 2 woff2 variables (latin 48 Ko, latin-ext 85 Ko), font-weight 400 900 déclaré, font-display swap ; font-weight:300 employé 2× dans les couches (hors plage déclarée → synthèse/400) ; tabular-nums 211 (styles.js) + 68 (couches) ; font-feature-settings 2

### [24]
**element**: Choix de police et cran par l'utilisateur
**ou**: src/lib/ui-schrift.js:33-67 (24 piles SCHRIFTEN), :33 (9 crans 80–200 %), :88-100 (fsVariablen : px entiers ≥7, --side-w suit le cran)
**fait**: les 24 piles sont des polices locales (Georgia, Verdana, Impact, Comic Sans…) : l'identité Inter n'est que le défaut ; toute règle en px (clamp, 72px, 56px…) échappe au cran

### [25]
**element**: Largeurs de lecture / conteneurs
**ou**: styles.js:205 (.shell grid var(--side-w) 1fr), 291 (.content padding 22px 26px 80px; max-width 1440px), 17806-17812 (2160 px à ≥1900, 2560 px à ≥2400), 789 (.maapp max-width 520px), 1708/3576 (.maapp none au téléphone) ; tokens.js:46-50 (--side-w 280/236/320)
**fait**: max-width:var(--lese) 39 usages (.schirm-lese, .sd-kopf-sub, .ja-start-t…) ; 121 max-width:100% ; aucune colonne de lecture sur le .content lui-même

### [26]
**element**: Styles en ligne qui échappent aux jetons
**ou**: src/legacy/App.jsx (437 style={{}}, 49 typographiques : fontWeight 700 ×9, 800 ×4 ; 9 color:"#…") ; src/modules (923 style={{}}, fontWeight 700 ×16, 800 ×4, 600 ×3)
**fait**: 1 360 styles en ligne au total

### [27]
**element**: Thème sombre : où il est écrit
**ou**: styles.js (977 occurrences de [data-theme=dark], 801 règles simples, 648 entièrement littérales) ; src/styles/dunkel.js (03.11, 105 reprises, jetons seuls) ; hautDeGamme.js (.shell, une règle pour les deux thèmes)
**fait**: hex sous dark : 1 009 (220 distincts) dont #1B222D 99, #28323F 70, #9AA6B4 47, #232C39 29, #D9A05B 29, #E39A96 28, #151B24 26, #2A3442 25 ; 437 valent exactement un jeton sombre ; les ombres sombres montent à alpha .50 (5673)

### [28]
**element**: Points de rupture
**ou**: styles.js (449 blocs @media, 67 expressions distinctes)
**fait**: 620 (63+25+14), 430 (47+21), 560 (34), 820 (31), 640 (25), 390 (15), 760 (14), 1020 (12), 600, 540, 520, 420, 900, 1900, 2400… ; print 13 ; reduced-motion 16 ; hover:none 6

### [29]
**element**: Plafonds dans les bancs
**ou**: src/__tests__/p2.phasec-premium.test.js:928 (hex toBe 1742), :942 (!important toBe 99), :951 (dégradés toBe 178) ; wortlaut-444-dispo-uniformitaet.test.js:28-30,93-95 (900 ≤135, hex ≤3843, rgba ≤601) ; sim5-baustellenchat-rangee.test.js:254 (900 ≤135) ; p0.design-premium.test.js:668,682,818 (105 !important, aucune couleur en dur dans P0, aucun dégradé neuf)
**fait**: p2 mesure `corps` = source de styles.js après `export const css=` (hex) et `css` construit (important/dégradés) ; égalité stricte → tout abaissement exige la mise à jour du banc dans le même commit (DESIGN-PREMIUM §11)

### [30]
**element**: Ancrage par numéro de ligne
**ou**: src/__tests__/styles-zitate-verankert.test.js:1-25 ; 9 citations styles.js:NNN (8 distinctes) dans src/__tests__ ; 104 tests lisent styles.js
**fait**: insérer au-dessus d'une ligne citée rougit ; remplacement 1:1 d'une ligne non citée passe

### [31]
**element**: Doctrines écrites
**ou**: docs/DESIGN-PREMIUM.md §1-5 (lignes 28-148), §8 interdits (258-270), §11 (299-313) ; docs/DESIGN-KONZEPT-HAUT-2026-11.md §1 (7-17), §2 (19-34), §4 (52-60)
**fait**: P0 : 6 tailles, 2 graisses + 900 chiffre, 3 interlignes, 7 pas, 5 rayons, 3 ombres, 24 jetons, 9 interdits dont 3 plafonds ; HAUT : 400/600/650/700, étiquettes +0,06–0,11 em, chiffres −0,025 em, rayons 20/16/12/999, ombres color-mix, « keine Verläufe auf Bedienelementen » ; HAUT §4.3 relève déjà « 107 von 114 <Sec t> in Versalien »

## mesures

### [1]
**quoi**: font-weight littéraux styles.js (sans commentaires)
**valeur**: 800:249, 700:216, 900:135, 600:75, 400:14, 500:9, 750:3, 650:2, 850:1 ; via jeton : var(--fw-stark) 261, var(--fw-text) 163, var(--fw-zahl) 49
**commande**: node mess.mjs (strip /* */ puis match /font-weight:\s*[^;}]+/g)

### [2]
**quoi**: font-weight couches src/styles/*.js
**valeur**: var(--fw-stark) 90, 700:72, 600:44, var(--fw-text) 36, 650:33, 800:13, 500:5, 300:2, 750:1, 400:1, var(--fw-zahl) 1
**commande**: cat src/styles/*.js | grep -oE 'font-weight:[^;}]+' | sort | uniq -c

### [3]
**quoi**: font-size styles.js : jeton vs px
**valeur**: 1 907 déclarations ; var(--fs-*) 1 250 (sm 372, xs 219, md 198, lg 131, xxs 101, 3xs 77, xl 76, 2xl 32, 3xl 30, 4xl 9, 5xl 5) ; var(--t-*) 627 (klein 281, mikro 189, text 92, kopf 44, titel 20, basis 1) ; px littéraux 6 (72, 56, 44, 42, 38, 11) ; clamp 4 ; 1.1em 1
**commande**: grep -oE 'font-size:[^;}]+' src/styles.js | sort | uniq -c

### [4]
**quoi**: font-size couches
**valeur**: 419 déclarations ; var(--fs-*) 248 (sm 54, 3xs 50, md 41, xs 39…) ; var(--t-*) 125 ; var(--sx-t-*) 34 ; clamp 12 ; px 0
**commande**: cat src/styles/*.js | grep -oE 'font-size:[^;}]+' | sort | uniq -c

### [5]
**quoi**: letter-spacing : valeurs distinctes
**valeur**: styles.js 49 (de -1.8px à 9px ; .04em 35, .4px 29, .08em 21, .06em 21, 0 20, .3px 20, .5px 18, .2px 18, .1em 13, .12em 13…) ; couches 34 (.02em 12, -.01em 12, -.005em 12, -.02em 11, .06em 10, .12em 9…)
**commande**: grep -oE 'letter-spacing:\s*[^;}]+' | tr -d ' ' | sort -u | wc -l

### [6]
**quoi**: text-transform:uppercase
**valeur**: styles.js 191 (176 sélecteurs distincts ; none 15) ; couches 28 (none 3)
**commande**: grep -oE 'text-transform:[a-z]+' | sort | uniq -c

### [7]
**quoi**: Titres <Sec t="…"> en capitales
**valeur**: 113 titres littéraux (App.jsx + modules), 106 entièrement en CAPITALES, 7 mixtes ; pastilles n= : 72 emoji, 24 signes (≡ ↗ ⟲ €), 21 lettres (M, FN…), 15 chiffres (04, 07, 08), 18 sans n
**commande**: node sec.mjs (matchAll /<Sec\b([^>]*?)>/g, t===t.toUpperCase())

### [8]
**quoi**: line-height : valeurs
**valeur**: styles.js ~30 distinctes : var(--lh-text) 90, 1.55 73, 1.5 58, 1 55, var(--lh-eng) 51, 1.4 45, 1.45 23, 1.3 23, 1.25 15, 1.2 11, var(--lh-lesen) 10, 1.35 10… ; couches : 1 28, var(--lh-eng) 21, 1.5 19, 1.3 16, 1.4 13…
**commande**: grep -oE 'line-height:[^;}]+' | sort | uniq -c

### [9]
**quoi**: Couleurs styles.js (sans commentaires)
**valeur**: hex 1 742 (457 distincts) ; rgba( 583 (301 distincts) ; color-mix( 14 ; ${C.x} 1 972 ; var(--…) 9 896 ; hex dans règles : 1 477 dont 1 009 sous [data-theme=dark] (468 en clair) ; rgba dans règles : 100 dark / 400 clair
**commande**: node mess.mjs + node sel.mjs

### [10]
**quoi**: Couleurs couches
**valeur**: hex 59 (51 distincts ; 45 dans tokens.js, 20 dans qualitaet.js, 1 ma-start.js, 0 ailleurs) ; rgba 0 ; color-mix 412 ; ${C.x} 15 ; var(--…) 3 588
**commande**: node mess.mjs

### [11]
**quoi**: Hex sombres remplaçables 1:1 par un jeton sombre existant
**valeur**: 437 sur 1 009 ; 648 règles sombres 100 % littérales vs 135 100 % jetons
**commande**: node dark.mjs (table des 24 valeurs sombres de P0)

### [12]
**quoi**: Dégradés
**valeur**: styles.js 158 linear + 20 radial = 178 (= plafond banc) ; couches 0 ; ~120 en règles simples : .app-bg 6, [dark] .table-scroll 4, .pw-bg2 3, .kpi 2+2, .side-nav button.on 2, .sec-h 2+2, .tabbar button.on 2+2, .pw-panel/.pw-korb/.pw-grid 2 chacun…
**commande**: node grad.mjs

### [13]
**quoi**: border-radius
**valeur**: styles.js 1 291 déclarations, 62 valeurs distinctes (var(--r-s) 281, var(--r-m) 155, 10px 91, 12px 86, 999px 86, var(--r-voll) 84, 8px 62, 0 51, 50% 50, 14px 47, 9px 36, 11px 35, var(--r-l) 27, 13px 24, var(--r2) 19, 16px 18…) ; couches 373 / 45 (var(--r-voll) 57, 999px 39, var(--r-m) 36, 12px 28, var(--r-l) 25, 16px 16, 14px 16…)
**commande**: node mess.mjs

### [14]
**quoi**: box-shadow
**valeur**: styles.js 618 déclarations, 203 distinctes, none 119, via var 258 (--sh-1 101, --sh-2 81, --sh 51, --ring 18, --sh-3 12, --sh2 11) ; couches 286, 143 distinctes, none 84, via var 44
**commande**: node mess.mjs

### [15]
**quoi**: Espace padding/gap/margin
**valeur**: styles.js 4 904 : px dur 2 156, var(--sp-*) 1 987 (sp-2 1 052, sp-3 735, sp-1 349, sp-4 220, sp-5 44, sp-6 2, sp-7 0), autres 761 ; couches 1 229 : px 429, sp 545 (sp-6 11, sp-7 4), autres 255
**commande**: node mess.mjs

### [16]
**quoi**: Emoji en interface (App.jsx + src/modules/**/*.jsx hors __tests__, hors commentaires)
**valeur**: 2 863 occurrences, 213 distincts, 176/273 fichiers ; top : ✓472 ⚠214 ✕99 ✎78 🔒77 🗑72 📎54 ⛔53 🚗52 📅49 🛠47 📄44 👤43 💬39 🏠38 ⛽38 ⭐36 📝32 🧾31 📍30 💶30 🏗29 ✅28 🗂28 📦27 📋27 ⚖27 🗓26 🚫25 👁25 ; contextes : span/div 1 032, bouton 282, toast 268, Sec n= 73, title= 62, tableau 57, option 17, DROLE_IC 10
**commande**: node emoji2.mjs (regex \p pictographic U+1F300–1FAFF, 2600–27BF, 2B00–2BFF)

### [17]
**quoi**: Emoji dans src/ complet (.js+.jsx, tests inclus)
**valeur**: 4 455 ; dans src/__tests__ : 584 occurrences, 223 fichiers sur 1 992
**commande**: node emoji.mjs ; find src/__tests__ -type f | wc -l

### [18]
**quoi**: Bancs couplés aux glyphes
**valeur**: 28 fichiers de test citent un emoji pictographique dans toContain/toMatch/toBe ; 15 citent ✓/✕/⚠ ; 4 citent `<Sec n="emoji"` ; 7 fichiers citent DROLE_IC ; 6 citent text-transform:uppercase, 5 font-weight:900, 5 letter-spacing
**commande**: LC_ALL=C.UTF-8 grep -rlP '(toContain|toMatch|toBe)\(.*[\x{1F300}-\x{1FAFF}]' src/__tests__ | wc -l

### [19]
**quoi**: Icônes SVG
**valeur**: I : 28 clés, 112 usages App.jsx ; LinienIcon : 52 noms, 18 fichiers (alert 8, auto 5, person 4…) ; DtIcon : 12 ; StartIcon : 16 ; total 108 chemins pour ~70 sens distincts
**commande**: grep -oE '\bI\.[a-z]+\b' src/legacy/App.jsx | sort | uniq -c

### [20]
**quoi**: Redéfinitions empilées
**valeur**: .sec-h 13 (styles.js) + 3 (couches) ; .btn-prim 19 + 4 ; .kpi 11 ; .sec-t ≥ 8 écritures
**commande**: grep -oE '(^|[ ,}])\.sec-h\{' src/styles.js | wc -l

### [21]
**quoi**: !important / @media / transitions
**valeur**: !important 99 (styles.js) + 0 (couches) ; @media 449 blocs / 67 expressions ; transition 250+86, animation 58+34, @keyframes 39+16 ; backdrop-filter 28+2 ; filter:blur 23+5
**commande**: node mess.mjs + node sel.mjs

### [22]
**quoi**: Styles en ligne
**valeur**: App.jsx 437 (49 typographiques, 9 color hex) ; modules 923 (fontWeight 24)
**commande**: grep -oE 'style=\{\{[^}]*\}\}' | wc -l

### [23]
**quoi**: Taille de la feuille
**valeur**: styles.js 21 440 lignes, 1 482 428 caractères bruts, 894 079 sans commentaires (40 % de commentaires) ; couches 4 177 lignes, 375 551 / 289 610
**commande**: wc -l ; node mess.mjs

## problemes

### [1]
**titre**: Trois échelles typographiques coexistent au lieu d'une
**detail**: --fs-* cité directement 1 279 fois, les six rôles --t-* 627 fois, --sx-t-* 34 fois (startseiteReal.js:29), 16 clamp() de héros hors échelle (+ 6 px littéraux 72/56/44/42/38/11). La doctrine P0 §2 veut six tailles qui citent l'échelle ; deux tiers des règles la contournent. Les clamp() et px ne suivent pas le cran utilisateur de ui-schrift.js (80–200 %).
**gravite**: haute
**ou**: src/styles.js (1 279 vs 627), src/styles/startseiteReal.js:29, styles.js:9380-9384

### [2]
**titre**: Graisses écrasées vers le haut : 800/700 partout, 900 sur du texte, 400/500 absents
**detail**: 800 : 249 littéraux + 261 var(--fw-stark) ; 700 : 216 ; 900 : 135 littéraux + 49 var(--fw-zahl) sur 82 sélecteurs dont des TEXTES (.mainbar-t, .btn-wa, .btn-ics, .print-title, .ja-titel, .ja-kopf, .tut-*, .dg-card-t, .pa2-titel, .sd-sek-h) ; 400 : 14, 500 : 9. P0 (styles.js:9386-9388) écrit que 900 « n'est PAS une graisse de texte » ; HAUT §1.3 demande 400–500 pour le corps. Résultat : aucune hiérarchie par la graisse, tout crie au même niveau — c'est le « grossier ».
**gravite**: haute
**ou**: src/styles.js (sel.mjs : 82 sélecteurs 900) ; docs/DESIGN-PREMIUM.md:52-56 ; docs/DESIGN-KONZEPT-HAUT-2026-11.md:11

### [3]
**titre**: Les deux doctrines de la maison se contredisent sur les graisses
**detail**: P0 : --fw-text 600 / --fw-stark 800 / --fw-zahl 900. HAUT : 400–500 corps, 600 Bedienung, 650–700 titres et chiffres, 800/900 exceptions. hautDeGamme.js applique 650 (33 usages) sous .shell, styles.js applique 800 ailleurs : un même .sec-t pèse 650 au bureau et 800 sur l'app MA.
**gravite**: moyenne
**ou**: docs/DESIGN-PREMIUM.md:50-56 vs docs/DESIGN-KONZEPT-HAUT-2026-11.md:11 ; src/styles/hautDeGamme.js:65 vs src/styles.js:423

### [4]
**titre**: Capitales espacées généralisées : 219 règles uppercase et 106/113 titres Sec en VERSALIEN dans la clé
**detail**: 191 text-transform:uppercase dans styles.js (176 sélecteurs : .lbl, .wchip, .st-chip, .kf-chip, .side-grp-h, th de tableaux, dt de fiches, étiquettes de cartes…) + 28 couches ; les titres de section sont écrits EN CAPITALES dans la clé tt (« HEUTE IM EINSATZ », « WARNUNGEN & KONFLIKTE ») — la clé EST le texte, donc la casse ne se corrige pas en CSS (HAUT §4.3 le note : « Wortlaut-Änderung »). 49 valeurs distinctes de letter-spacing (px ET em mélangés, de -1.8px à 9px).
**gravite**: haute
**ou**: src/styles.js (sel.mjs) ; src/legacy/App.jsx <Sec t=…> ; docs/DESIGN-KONZEPT-HAUT-2026-11.md:56

### [5]
**titre**: Le thème sombre est peint à la main : 68 % des hex de la feuille sont des reprises [data-theme=dark]
**detail**: 1 009 hex sous dark (220 distincts) ; 648 règles sombres sans aucun jeton ; 437 hex valent exactement un jeton P0 sombre (#1B222D = --flaeche 99×, #28323F = --linie 70×, #232C39 = --flaeche-hoch 29×, #D9A05B = --st-warn 29×, #E39A96 = --st-gefahr 28×, #242E3B, #161C26, #E4EAF2, #8FD19E, #26221A…). Les 572 autres sont des teintes hors palette (#9AA6B4 47, #151B24 26, #2A3442 25, #D8DFE9 21, #303C4C 21, #E4C98D 21, #E7EDF5, #4A3A1E, #C4CEDA, #93A0AF…) : un second thème sombre non nommé. Ombres sombres à alpha .50 (styles.js:5673) alors que P0 §3 dit que « l'ombre ne se voit plus » en sombre.
**gravite**: haute
**ou**: src/styles.js (977 occurrences [data-theme=dark]) ; dark.mjs

### [6]
**titre**: 178 dégradés, sur les éléments mêmes que la doctrine interdit
**detail**: P0 §1.1 « pas de dégradé décoratif », HAUT §1.1 « Keine Verläufe auf Bedienelementen » ; la feuille en pose sur .btn-prim (134), .btn-dark (111), .sec-h (1227/2182), .kpi, .side-nav button.on, .tabbar button.on, .mainbar, .k2-head, .seg2 button.on (dark), .lang-sel, .ui-tgl… hautDeGamme.js les recouvre pour .shell mais ils restent servis (poids, flash avant cascade, et l'app MA hors .shell les garde). Le plafond 178 est figé par ÉGALITÉ dans p2.phasec-premium.test.js:951.
**gravite**: moyenne
**ou**: src/styles.js:111,134,1227-1228,2182 ; grad.mjs ; src/__tests__/p2.phasec-premium.test.js:951

### [7]
**titre**: Trois vocabulaires de rayons et 62 valeurs littérales
**detail**: --r/--r2 (81 : 14/18 ; redéfinis 1208 : 16/20), --r-s/m/l 10/14/20 + --r-knopf 13 + --r-voll (5605, 9360), --hg-r-* 20/16/12/12/999 (hautDeGamme.js:32). Un bouton vaut 12 (134), 13 (1240, --r-knopf) ou 12 (--hg-r-knopf) selon la règle gagnante ; une carte 14 (--r-m), 16 (--r2) ou 20 (--hg-r-karte). 400 déclarations en px littéral (10/12/8/14/9/11/13/16/20/22…).
**gravite**: moyenne
**ou**: src/styles.js:81,1208,5605,9360-9361 ; src/styles/hautDeGamme.js:32

### [8]
**titre**: Trois vocabulaires d'ombres et 203 ombres littérales distinctes
**detail**: --sh/--sh2 écrits trois fois (81, 1209, 2167) avec des valeurs différentes ; --sh-1/2/3 (5610) ; --hg-sh-1/2/3 en color-mix (hautDeGamme.js:37). 360 box-shadow littérales dans styles.js (rgba d'or à .38, rgba(0,0,0,.18) sur .sec-n…). Les couches en rajoutent 143 distinctes (dispoTeam, zentraleV2, kopfPremium : « ombre portée en trois couches, halo d'or diffus »).
**gravite**: moyenne
**ou**: src/styles.js:81,1209-1210,2167-2169,5610-5612,5671-5673 ; src/styles/hautDeGamme.js:37-46 ; src/styles/kopfPremium.js:9-12

### [9]
**titre**: Quatre jeux d'icônes SVG qui se recopient, deux traits, deux tailles
**detail**: I (28, 1,8/18 px), LinienIcon (52, copie de I + 24, 1,8/20 px), DtIcon (12, 1,75/18 px), StartIcon (16, 1,75/20 px) : haken/check, zurueck ×3, plus ×2, chat/nachricht ×3, doc/datei/dokument, clock/uhr, users/leute/team, pin/ort dessinés plusieurs fois avec des géométries légèrement différentes. Aucun jeton de taille d'icône.
**gravite**: moyenne
**ou**: src/legacy/App.jsx:829-858 ; src/modules/gemeinsam/LinienIcon.jsx:66 ; src/modules/dispoteam/components/DtIcon.jsx:20 ; src/modules/smart/components/StartIcon.jsx:26

### [10]
**titre**: 2 863 emoji dans l'interface, dont 282 dans des boutons et 268 dans des toasts
**detail**: 213 glyphes distincts (✓ 472, ⚠ 214, ✕ 99, ✎ 78, 🔒 77, 🗑 72, 📎 54, ⛔ 53, 🚗 52, 📅 49, 🛠 47, 📄 44…) rendus par la police d'emoji du système : couleur, taille et dessin changent entre Windows (Segoe UI Emoji), Android (Noto) et iOS (Apple Color Emoji) ; ils ignorent currentColor et le thème sombre, et cassent la ligne d'Inter. SecIkone.jsx ne traite que les têtes de section (73) ; les 33 boutons qui COMMENCENT par un glyphe (« ✓ Speichern », « ✕ Ablehnen », « ⚠ … »), 57 cellules de tableau, 17 <option>, 62 infobulles et les 268 toasts (« ✓ » + texte) restent en emoji. Le propriétaire les a nommés « grossier » (LinienIcon.jsx:4, StartIcon.jsx:3-4, menueZentralen.js:17).
**gravite**: haute
**ou**: emoji2.mjs ; src/legacy/App.jsx (503) ; src/modules/verwaltung/components/VerwaltungBereich.jsx (165) ; FuhrparkBereich.jsx (112) ; LnManagementView.jsx (101)

### [11]
**titre**: L'espace : 44 % en px dur, et aucun pas de section
**detail**: 2 156 padding/gap/margin en px contre 1 987 en --sp-* ; --sp-6 (32) 2 usages, --sp-7 (48) 0 : la doctrine P0 §3 « --sp-5 et au-delà entre deux sections » n'est pas appliquée, la densité est uniforme (tout à 8/12 px), ce qui fait lire les écrans comme un seul bloc. Valeurs hors grille de 4 (5, 9, 11, 13, 14, 18, 22, 26 px) fréquentes (.content padding 22px 26px 80px).
**gravite**: moyenne
**ou**: src/styles.js:291,5603 ; mess.mjs

### [12]
**titre**: Largeur de lecture : .content s'étire à 1440 → 2160 → 2560 px sans colonne de mesure
**detail**: --lese (76ch) n'est appliqué que 39 fois sur des sous-blocs ; les tableaux et formulaires s'étirent sur toute la largeur. L'app MA est bridée à 520 px au bureau (styles.js:789) alors que la Dispo n'a aucune mesure — deux logiques de largeur.
**gravite**: basse
**ou**: src/styles.js:291,789,17806-17812 ; --lese styles.js:9389

### [13]
**titre**: Piles de redéfinitions : .btn-prim 23 écritures, .sec-h 16, .kpi 11, .sec-t ≥ 8
**detail**: Chaque vague (P0, 444, 453, dunkel, hautDeGamme, kopfPremium…) a reposé la règle plus bas au lieu de la corriger ; la dernière gagne mais toutes sont servies et parsées ; le dessin réel d'un composant n'est lisible qu'au navigateur. 13 % de la feuille sont des reprises sombres.
**gravite**: moyenne
**ou**: src/styles.js:134,892,1240,1310,2151,3773 (.btn-prim) ; 421,1161,1227,2182 (.sec-h) ; HAUT §4.6 le signale

### [14]
**titre**: 1 360 styles en ligne échappent aux jetons et au thème
**detail**: App.jsx 437 (49 typographiques, 9 couleurs hex en dur), modules 923 ; fontWeight 700/800 en ligne 33 fois. Invisibles aux bancs CSS et au thème sombre.
**gravite**: basse
**ou**: src/legacy/App.jsx ; src/modules/**/*.jsx

### [15]
**titre**: Police : font-weight 300 hors plage déclarée, pas de réglage optique
**detail**: inter.css déclare 400 900 ; deux règles de couches demandent 300 (rendu synthétisé ou 400). Aucune font-feature-settings (cv/ss) ni font-optical-sizing ; tabular-nums posé 279 fois au cas par cas au lieu d'un jeton de classe.
**gravite**: basse
**ou**: public/fonts/inter.css:36,44 ; src/styles/*.js (font-weight:300 ×2)

### [16]
**titre**: Points de rupture : 67 expressions @media distinctes
**detail**: 620, 430, 560, 820, 640, 390, 760, 1020, 600, 540, 520, 420, 900, 1900, 2400… Le même téléphone (390–430) traverse quatre seuils ; la densité et la taille changent par à-coups.
**gravite**: moyenne
**ou**: src/styles.js (sel.mjs : 449 blocs)

## opportunites

### [1]
**titre**: Une seule échelle : les six rôles --t-* deviennent l'unique API, --fs-* n'est plus cité que par eux
**detail**: Réécrire par script les 1 279 font-size:var(--fs-*) de styles.js et les 248 des couches vers le rôle équivalent (fs-md→t-text, fs-sm→t-klein, fs-xxs→t-mikro, fs-lg→t-kopf, fs-2xl→t-titel, fs-3xl→t-display ; fs-xs/3xs/xl/4xl/5xl à arbitrer : soit deux rôles de plus — t-fein, t-gross — soit un arrondi). Retirer --sx-t-* et remplacer les 16 clamp() par des rôles (ou un clamp écrit avec var(--t-display)). Remplacement 1:1 ligne-neutre (valeurs identiques au repos).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: sert P0 §2 (« six tailles ») et le banc p0:263 (« les six tailles citent l'échelle ») ; contrainte : 104 tests lisent styles.js mot pour mot (styles-zitate-verankert) → remplacements 1:1 sans insertion

### [2]
**titre**: Trancher la doctrine des graisses et l'appliquer : 400 corps lu, 500 interface, 600 fort, 700 titres et chiffres ; 800/900 réservés à la marque (wordmark) et aux compteurs
**detail**: Redéfinir les trois jetons (--fw-text, --fw-stark, --fw-zahl) suffit pour 473 déclarations ; convertir les 135 « 900 » et 249 « 800 » littéraux vers les jetons (la digue 444 ne peut que baisser → aligner PLAFOND_900 et sim5:254). Déclarer deux jetons de plus (--fw-lesen 400, --fw-ui 500). Inter variable rend 650 proprement si on le veut comme HAUT.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: P0 styles.js:9386-9388 (« 900 n'est PAS une graisse de texte ») ; Wortlaut 444 (« polices … uniformes dans tout l'app ») ; contrainte : agenten-11-09-material-pastille-lettre-par-lettre.test.js:89 cite `.wchip{…font-weight:900…}` et styles-zitate-verankert:213 cite `.wm-fn{font-weight:900…}` → ces deux lignes à garder ou bancs à régler dans le même commit

### [3]
**titre**: Titres de section en Satzschreibung sans toucher aux clés : une casse de rendu dans ttSatz/Sec
**detail**: Les 106 clés « HEUTE IM EINSATZ » restent (la clé EST le texte, bancs la citent) ; Sec rend le titre via une fonction titelSatz() qui met la première lettre en capitale et le reste en minuscules sauf sigles connus (LN, RE, AU, KW, PDF, QR, Σ) et noms propres ; CSS : .sec-t 15 px/600/−.005em sans uppercase. Alternative purement CSS impossible (pas de text-transform:sentence). Expliciter que c'est une décision de Wortlaut à faire valider par Wilfrid.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: HAUT §4.3 le recommande et le qualifie de Wortlaut-Änderung ; menus sacrés n°60 non concernés (titres de section, pas d'entrées de menu) ; bancs citant `<Sec t="…"` dans le JSX restent verts ; risque : traductions tt (5 langues) qui portent la clé en capitales

### [4]
**titre**: Un vocabulaire d'interlettrage à trois jetons
**detail**: --ls-eng −.01em (titres/chiffres), --ls-text 0, --ls-etikett .08em (étiquettes micro en capitales) ; remplacer les 49+34 valeurs distinctes. Les 20 « letter-spacing:0 » et 15 « text-transform:none » sont des correctifs de correctifs qui disparaissent.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: HAUT §2 (« Laufweite : Etiketten +0,06…0,11 em, Zahlen −0,025 em ») ; contrainte : lauf4/harmonie-sombre-wochenplan.test.js:121 cite `.wm-dh .wm-d{…letter-spacing:.14em…}` mot pour mot

### [5]
**titre**: Généraliser SecIkone à TOUTE l'interface : un composant <Zeichen> qui mappe le glyphe d'entête d'un libellé vers LinienIcon
**detail**: Étape 1 (déjà faite) : têtes de section. Étape 2 : Btn/boutons — intercepter un libellé qui commence par un glyphe de la table (✓ ✕ ⚠ 🗑 ✎ 📎 🔒 …) et rendre <LinienIcon/> + texte ; 33 boutons App.jsx/modules, puis les 268 toasts (préfixe « ✓ », « ⚠ ») via la fonction toast elle-même ; étape 3 : cellules de tableau et <option> (les <option> ne peuvent pas porter de SVG → texte seul ou préfixe typographique). Au téléphone comme au bureau : même trait. Ne RIEN perdre : la table reste la source de sens, le glyphe reste dans la clé.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: sert « tout est grossier … on doit facilement se repérer » (LinienIcon.jsx:4-5), « ça c'est affreux » (menueZentralen.js:17), « soft, premium » (zentraleV2.js:134) ; contraintes : 28 tests citent un emoji pictographique et 15 citent ✓/✕/⚠ dans le SOURCE (toContain sur le JSX) → si la clé/chaîne reste dans le code et seul le RENDU change, ils restent verts ; 4 tests citent `<Sec n="emoji"` (déjà compatibles via SecIkone)

### [6]
**titre**: DROLE_IC : garder les 15 emoji comme DONNÉE, ajouter un DROLE_LINIE (nom LinienIcon) en parallèle, comme zentralen.js (ic + linie)
**detail**: Les bancs audit.kommunikation-rechte.test.js:34,39 exigent une icône truthy et unique par profil — pas un emoji en particulier ; agenten-finition-app-reste-der-welle.test.js:42 cite littéralement `DROLE_IC[session?.drole||KEIN_PROFIL]||"🚫"` dans App.jsx → laisser cette expression en repli et rendre la ligne par-dessus. Ajouter 15 noms au trait (krone, koffer, ziel, kompass, chart, euro, fuel, truck, ausweis, box, check, lineal, haus, auto, suche) ; vérifier l'unicité au banc.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: n°43 (une icône par profil, jamais deux fois la même) ; Wortlaut 286 (quinze profils) ; zentralen.js suit déjà ce modèle (ic + linie)

### [7]
**titre**: Fusionner les quatre jeux d'icônes en un seul LinienIcon (I, DtIcon, StartIcon deviennent des alias), trait 1,75, tailles par jeton --ic-s 16 / --ic-m 18 / --ic-l 20
**detail**: LinienIcon contient déjà les 28 de I ; ajouter les 10 de DtIcon et 12 de StartIcon manquants sous leur nom allemand, exporter I = Object.fromEntries(noms→<LinienIcon/>) pour ne pas toucher les 112 usages. Un seul dessin par sens (check, zurueck, plus, chat, doc, clock, users, pin).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: DtIcon.jsx:1-2 (« überall dieselbe Linie »), LinienIcon.jsx:2-3 (« le MÊME dessin que le menu ») ; contrainte : bancs citant `I.cockpit` etc. dans NAVG (menus sacrés) restent verts si I garde ses clés

### [8]
**titre**: Thème sombre dessiné par jetons : remplacer les 437 hex sombres à valeur exacte par leur jeton, puis nommer les 10 teintes sombres récurrentes hors palette
**detail**: Script : table valeur→jeton (#1B222D→var(--flaeche), #28323F→var(--linie), #232C39→var(--flaeche-hoch), #161C26→var(--flaeche-tief), #E4EAF2→var(--tinte), #D9A05B→var(--st-warn), #E39A96→var(--st-gefahr), #8FD19E→var(--st-ok), #26221A→var(--akzent-weich), #242E3B→var(--linie-weich), #3A4656→var(--linie-stark), #9AA4B2→var(--tx-muted)…). Les 572 autres : #9AA6B4 (=C.nachtText, 47×), #151B24, #2A3442, #D8DFE9, #303C4C, #E4C98D, #E7EDF5, #4A3A1E, #C4CEDA, #93A0AF → soit rabattus sur un jeton voisin, soit nommés (--nacht-*). Puis supprimer les reprises sombres rendues redondantes quand la règle claire parle déjà en jetons. Abaisser plafond p2:928 et PLAFOND_HEX dans le même commit.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: « tout doit vraiment être en dark mode, raffiné et premium » (dunkel.js:3), « le dark mode doit être parfait » (dispoTeam.js:3-4), « très très bien fait » (maWoche.js:64) ; contrainte : p0:243 « le sombre n'ajoute que DEUX valeurs neuves » → nommer de nouvelles teintes sombres contredit ce banc, préférer rabattre

### [9]
**titre**: Retirer les dégradés des éléments de commande et des têtes ; ne garder que .app-bg, le wordmark/--gold du rail et --voile-fin
**detail**: .btn-prim (134), .btn-dark (111), .sec-h (1227, 2182), .kpi, .side-nav button.on, .tabbar button.on, .seg2 button.on, .lang-sel, .ui-tgl, .pw-* : passer en aplat de jeton (hautDeGamme.js:94 montre déjà le résultat au bureau). ~100 dégradés en moins ; plafond 178 → ~75 (p2:951 et p0:818 à régler).
**cout**: petit
**risque_regression**: moyen
**respecte_wortlaut**: P0 §1.1, §8.4 (plafond qui ne monte jamais) ; HAUT §1.1 ; « plus soft, plus premium » (zentraleV2.js:134) ; ATTENTION kopfPremium.js (05.11, « trop plat, poussez au maximum ») réintroduit volontairement rail d'or + halo sur les Köpfe : à préserver comme exception assumée de la marque

### [10]
**titre**: Un seul vocabulaire de rayons (5) et d'ombres (3) : --r-s/m/l/knopf/voll et --sh-1/2/3 ; --r/--r2/--sh/--sh2/--hg-* deviennent des alias
**detail**: Alias : --r→var(--r-m), --r2→var(--r-l), --sh→var(--sh-2), --sh2→var(--sh-3), --hg-r-karte→var(--r-l), --hg-r-kachel→16 (décider : --r-m 14 ou --r-l 20), --hg-r-feld/knopf→var(--r-s)/--r-knopf, --hg-sh-*→--sh-* (réécrire --sh-* en color-mix(var(--tinte)) pour qu'une seule déclaration serve les deux thèmes, alpha ≤ .30 en sombre). Convertir les 400 rayons px et 360 ombres littérales. Les 2 jetons kopfPremium (ombre 3 couches) restent l'exception des Köpfe.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: P0 §3 (« Cinq rayons… Trois élévations… Aucune ombre plus lourde que --sh-3 ») ; HAUT §2 ; contrainte : p0:286 et p2 lisent les valeurs des jetons --r-s 10/--r-m 14/--r-l 20

### [11]
**titre**: L'espace sur la grille de 4 : convertir les 2 156 px vers --sp-*, introduire --sp-6/7 entre sections et un rythme vertical par écran
**detail**: Script sûr pour les multiples de 4 (4/8/12/16/24/32/48) ; les valeurs 5/9/11/13/14/18/22/26 (≈30 %) demandent un arbitrage visuel (arrondir au pas le plus proche). Poser .sec + .sec en --sp-5 (bureau) / --sp-4 (téléphone), .content padding en --sp-5/--sp-6. Au téléphone : « aérer » (Wortlaut 447) mais « la carte est trop espacée pour rien, ça fait grossier » (ma-start.js:486) → densité intérieure --sp-3, respiration ENTRE groupes.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: P0 §1.2 et §3 ; Wortlaut 447 (aérer au téléphone) ; ma-start.js:486 ; contrainte : bancs qui mesurent des hauteurs (44 px --tap, 32 px compact sous min-width:621px, wortlaut-444)

### [12]
**titre**: Quatre points de rupture nommés comme constantes du gabarit (BP.tel 430, BP.gross 620, BP.tablette 820, BP.bureau 1020) à la place de 67 expressions
**detail**: Une media query ne lit pas var() ; le gabarit JS peut interpoler ${BP.tel}. Remplacer 390/420/520/540/560/600/640 par les quatre seuils (arbitrage par écran). Réduit les à-coups de densité et de taille sur un même téléphone.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Wortlaut 444 (« version mobile comme desktop … uniforme ») ; contrainte : wortlaut-444 et p0 citent min-width:621px / max-width:640px littéralement

### [13]
**titre**: Une mesure de lecture pour la Dispo : .content en grille 12 colonnes bornée (--gitter-spalten existe, styles.js:9390) et --lese pour tout bloc de prose
**detail**: Au-delà de 1440 px, poser les sections sur une grille 12 colonnes à gouttière --sp-5 plutôt que d'étirer à 2560 px ; les tableaux gardent la pleine largeur, les cartes de texte prennent --lese (76ch). .maapp : passer 520 → 560/600 px au bureau pour l'aligner sur une colonne de la grille.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: P0 styles.js:9386-9390 (« une colonne de texte plus large que 76 signes se relit mal ») ; p2:799 vérifie max-width var(--lese) sur des classes nommées

### [14]
**titre**: Police : déclarer la plage réelle (100 900) ou bannir 300 ; activer tabular-nums par jeton de rôle (--t-zahl) ; font-feature-settings 'cv11' (a simple) et 'ss01' au choix de la marque
**detail**: Vérifier l'axe wght des deux woff2 (fonttools) avant d'élargir la plage ; rendre les chiffres tabulaires par défaut dans .tbl td, .kpi b, .wchip via un seul jeton de classe plutôt que 279 déclarations.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: P0 §1.4 (« Un chiffre se lit en chiffres tabulaires ») ; HAUT §1.4 (« tabellarische Ziffern überall ») ; inter.css reste auto-hébergée (audit 12.09.2026, LG München)

### [15]
**titre**: Rabattre les piles de redéfinitions sans toucher aux lignes citées : une couche finale « Konsolidiert » + analyseur qui marque les écritures mortes
**detail**: scripts/design-haut/regeln.cjs sait quelles règles gagnent ; produire la liste des 23 .btn-prim / 16 .sec-h / 11 .kpi mortes, les vider en remplacement 1:1 (ligne conservée, corps vide ou commentaire) pour rester ligne-neutre, et porter le dessin final dans une seule règle de la couche finale. Gain : lisibilité, poids, prévisibilité des deux thèmes.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: HAUT §4.6 (« Alte Schichten abbauen … zeilenneutral ») ; charte du menu règle 2.1 (fonte des écritures mortes, 08.10.2026) ; contrainte forte : styles-zitate-verankert (ancrage par ligne) et 104 tests lisant le texte

### [16]
**titre**: Sortir les 1 360 styles en ligne typographiques/chromatiques vers des classes à jetons
**detail**: Prioriser les 49 typographiques et 9 couleurs hex d'App.jsx et les 24 fontWeight des modules ; le reste (layout) peut rester. Les rend sensibles au thème et au cran utilisateur.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: P0 §8.1 (couleur en dur → jeton) ; aucun banc ne mesure les styles en ligne (angle mort)

## contraintes
- Plafonds par ÉGALITÉ : src/__tests__/p2.phasec-premium.test.js:928 hex toBe(1742) (source styles.js après `export const css=`), :942 !important toBe(99), :951 dégradés toBe(178) (css construit) — tout abaissement doit changer le banc dans le même commit (DESIGN-PREMIUM §11 « un plafond vit à deux endroits »).
- Digues qui ne peuvent que baisser : wortlaut-444-dispo-uniformitaet.test.js:28-30,93-95 (font-weight:900 ≤135, hex ≤3843, rgba( ≤601 sur css construit) ; sim5-baustellenchat-rangee.test.js:254 (900 ≤135) ; sim5-unterkunft-el-prime.test.js:370.
- p0.design-premium.test.js : les 24 jetons déclarés dans les DEUX thèmes (:181), aucun ancien jeton renommé (:192), palette CLAIRE = couleurs de C (:219), le sombre n'ajoute que DEUX valeurs neuves #9CC0EA/#16212E (:243), six tailles --t-* citant --fs-* (:263), deux graisses + 900 nommée exception (:280), trois interlignes/--lese/12 colonnes (:286), contrastes ≥4,5 sur quatre surfaces (:297-335), cibles 44 px (:701), aucun !important >105 (:668), aucune couleur en dur dans le bloc P0 (:682), aucun dégradé neuf (:818), reduced-motion (:828), papier blanc à l'impression (:850).
- Ancrage par ligne : styles-zitate-verankert.test.js (insertion au-dessus d'une ligne citée rougit ; remplacement 1:1 d'une ligne non citée passe) ; 104 tests lisent le texte de styles.js ; 9 citations `styles.js:NNN` dans src/__tests__ ; HAUT §4.6 et qualitaet.js imposent le « zeilenneutral » (styles.js ligne à ligne, nouveautés dans les couches).
- Règles citées MOT POUR MOT par des bancs : `.wchip{font-size:var(--fs-xxs);font-weight:900;padding:3px 8px;border-radius:9px;text-transform:uppercase;letter-spacing:…` (agenten-11-09-material-pastille-lettre-par-lettre.test.js:89) ; `.kf-chip{…text-transform:uppercase` et `.wm-ci em{…text-transform:uppercase` (agenten-11-09-rezept-pruefungsschein-funktion.test.js:577-585) ; `.lbl` doit porter text-transform:uppercase (v10.be-km-plancher-in-kapitaelchen.test.js:153) ; `.wm-dh .wm-d{font-size:var(--fs-xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--tx-body)}` (lauf4/harmonie-sombre-wochenplan.test.js:121) ; `.wm-fn{font-weight:900;color:var(--tx-gold)…` (styles-zitate-verankert.test.js:213) ; `.table-scroll .tbl td.b:first-child` fest #fff (banc messung-k1843, cité qualitaet.js:27-31) ; `.kst-feld>input` (banc u5).
- Emoji cités par les bancs : 28 fichiers de test citent un emoji pictographique et 15 citent ✓/✕/⚠ dans un toContain/toMatch sur le SOURCE JSX (ex. `toast("✓ " + tt("Fahrzeug gespeichert")` bugs947/l07:64 ; `<Sec n="🔐" t="TEAM & ROLLEN"` audit-perf-20261104/konten-erst-in-sicht.test.js:19 ; `<option …>🛏 {b}</option>` n480:79) → la chaîne doit rester dans le code ; seul le RENDU peut changer.
- DROLE_IC (src/lib/roles.js:61) : 15 profils (Wortlaut 286), icône truthy et UNIQUE par profil (audit.kommunikation-rechte.test.js:34,39 — n°43), KEIN_PROFIL sans icône (agenten-finition…:54), expression littérale `DROLE_IC[session?.drole||KEIN_PROFIL]||"🚫"` exigée dans App.jsx (agenten-finition-app-reste-der-welle.test.js:42).
- Menus sacrés (n°60) : aucune entrée NAVG retirée/renommée ; les icônes de menu sont déjà I.* (App.jsx:3426-3520) et LinienIcon pour les Zentralen (App.jsx:5361) ; menueZentralen.js:3-7 (« tu n'as pas le droit de modifier un accès »).
- La clé tt EST le texte : 106 titres <Sec t> sont en capitales dans la clé ; changer leur casse est une décision de Wortlaut (HAUT §4.3), pas de CSS ; ttSatz (App.jsx:885, X16) est le point de passage du rendu.
- Identité à conserver : navy #0C1826/#1A2738 + or #B0893C/#D4BC85 + ivoire #FAF8F4 + Inter (tokens.js:6-25, FONT_STACK) ; la palette claire ne bouge pas d'un ton (P0 §4) ; l'identité Geist/gris froid a été rejetée par le propriétaire (contexte du lot — non retrouvé dans le dépôt : HYPOTHÈSE de contexte).
- Barres : aucun transform/position fixe/z-index/filtre dans les couches premium (hautDeGamme.js:22-26, dispoTeam.js, menueZentralen.js:8) ; la barre latérale ne suit pas le thème (--coque-*, DESIGN-PREMIUM §12).
- Police auto-hébergée obligatoire (public/fonts/inter.css, audit 12.09.2026, LG München I 3 O 17493/20 ; CSP font-src 'self') ; 24 piles au choix et 9 crans 80–200 % (ui-schrift.js) → toute taille doit rester en var(--fs/--t) pour suivre le cran.
- Le --fs-* au téléphone (≤640 px) et sur .maapp (621–1024 px) est relevé à 11/11.5/12/13/14 (styles.js:4588, 21108 ; EXT-11 banc ext11 6 « aucune taille nouvelle »).
- Cibles au pouce 44 px (--tap) partout au téléphone ; hauteurs compactes 32 px seulement sous min-width:621px (wortlaut-444).
- kopfPremium.js (05.11, « trop plat, poussez au maximum, mais élégant et lisible ») : l'exception assumée du rail d'or et de l'ombre en trois couches sur les Köpfe — ne pas l'aplatir sans décision du propriétaire.

## citations_proprietaire

### [1]
**mot_pour_mot**: le compte mitarbeiter et dispo doit etre egalement etre redesigner ...version mobile comme dektop..tout doit etre premium chic et beau...les tailles , polices couleurs , beautée doivent etre uniforme dans tout l app
**ou**: src/__tests__/wortlaut-444-dispo-uniformitaet.test.js:2-5
**date**: 08.10.2026
**statut**: Wortlaut 444 — banc avec digue (900 ≤135, hex ≤3843, rgba ≤601)

### [2]
**mot_pour_mot**: tout doit vraiment être en dark mode, raffiné et premium
**ou**: src/styles/dunkel.js:3
**date**: 03.11.2026
**statut**: appliqué par couche (105 reprises, jetons seuls)

### [3]
**mot_pour_mot**: tout doit être très beau … vraiment haut de gamme, dans chaque module, chaque écran
**ou**: src/styles/hautDeGamme.js:3-4 ; docs/DESIGN-KONZEPT-HAUT-2026-11.md
**date**: 03.11.2026
**statut**: appliqué pour .shell (Dispo bureau) ; concept HAUT

### [4]
**mot_pour_mot**: extrêmement premium, raffiné, agréable ; le dark mode doit être parfait — hors du commun … facile de s'y retrouver
**ou**: src/styles/dispoTeam.js:3-4
**date**: 03.11.2026
**statut**: appliqué (Dispo-Team)

### [5]
**mot_pour_mot**: très très beau, très premium, raffiné, fin … attention aux couleurs et à la police … réorganise tous les menus sans rien oublier
**ou**: src/styles/lnModul.js:32-33
**date**: 03.11.2026
**statut**: appliqué (module LN)

### [6]
**mot_pour_mot**: au niveau du desktop ça doit être plus soft, plus premium ; au mobile c est surchargé
**ou**: src/styles/zentraleV2.js:134-135 ; src/__tests__/p2.phasec-premium.test.js:926-927
**date**: 03.11.2026
**statut**: appliqué (barre du haut : boutons ronds sans cadre ni ombre ; plafonds hex 1746→1742, dégradés 180→178, !important 100→99)

### [7]
**mot_pour_mot**: trop plat, poussez au maximum, mais élégant et lisible
**ou**: src/styles/kopfPremium.js:3-4
**date**: 05.11.2026
**statut**: appliqué (Köpfe : rail d'or, ombre 3 couches, halo)

### [8]
**mot_pour_mot**: ça c'est affreux
**ou**: src/styles/menueZentralen.js:17-19 (lune et clé en emoji, sélecteur blanc sur bleu nuit, « Profil wechseln » coupé)
**date**: 03.11.2026
**statut**: appliqué (pied de barre, trois lignes)

### [9]
**mot_pour_mot**: tout est grossier … mal aligné … on doit facilement se repérer
**ou**: src/modules/gemeinsam/LinienIcon.jsx:4-5 ; src/modules/gemeinsam/SecIkone.jsx:4-5
**date**: 03.11.2026
**statut**: appliqué partiellement (Zentralen + têtes de section au trait ; 2 863 emoji restent ailleurs)

### [10]
**mot_pour_mot**: les emojis colorés que le propriétaire a nommés « grossier »
**ou**: src/modules/smart/components/StartIcon.jsx:3-4 (paraphrase du fichier)
**date**: 03.11.2026
**statut**: appliqué (Startseite)

### [11]
**mot_pour_mot**: la carte est trop espacée pour rien, ça fait grossier
**ou**: src/styles/ma-start.js:486
**date**: 01.11.2026
**statut**: appliqué (.mcard compact)

### [12]
**mot_pour_mot**: j'aime le vert, jaune, or, rouge
**ou**: src/styles/ma-start.js:496
**date**: 01.11.2026
**statut**: appliqué (couleurs des cartes MA)

### [13]
**mot_pour_mot**: les jours en noir
**ou**: src/styles/ma-start.js:500
**date**: 01.11.2026
**statut**: appliqué (.mday-date fond --tinte)

### [14]
**mot_pour_mot**: où est la carte premium
**ou**: src/styles/ma-start.js:466
**date**: 01.11.2026
**statut**: appliqué (Schichtkarte)

### [15]
**mot_pour_mot**: le dark mode doit être très très bien fait
**ou**: src/styles/maWoche.js:64
**date**: 03.11.2026
**statut**: appliqué (MA Woche)

### [16]
**mot_pour_mot**: tout le profil du Mitarbeiter haut de gamme
**ou**: src/styles/maWoche.js:68
**date**: 03.11.2026
**statut**: appliqué (MA Woche)

### [17]
**mot_pour_mot**: plus imposant — des chiffres importants selon le profil
**ou**: src/styles/startseite.js:117
**date**: 02.11.2026
**statut**: appliqué (Startseite hotfix)

### [18]
**mot_pour_mot**: il ne doit plus y avoir trop de menus à cliquer … réorganiser selon les profils et selon les accès ; tu n'as pas le droit de modifier un accès
**ou**: src/styles/menueZentralen.js:3-5
**date**: 03.11.2026
**statut**: appliqué (menu par Zentralen, n°60 respecté)

### [19]
**mot_pour_mot**: Css problem.. corrige tous
**ou**: src/styles/cssSweep0411.js:2
**date**: 04.11.2026
**statut**: appliqué (sweep)

### [20]
**mot_pour_mot**: css problème … on doit pouvoir scroller / oui la page doit défiler directement / un voile blanc cache le bas
**ou**: src/styles/scrollFein.js:2,50,88 ; src/styles/modulPremium.js:173
**date**: 03.11.2026
**statut**: appliqué (défilement)

### [21]
**mot_pour_mot**: dégradé de fin de liste aux jetons
**ou**: docs/DESIGN-PREMIUM.md:265 (Wortlaut 443) ; styles.js --voile-fin
**date**: 07.10.2026
**statut**: appliqué (le 183e dégradé, légitime)

### [22]
**mot_pour_mot**: Wortlaut 374 : le bordeaux de la Schicht incomplète et les teintes du Wochenplan en lignes, en jetons (le plafond des couleurs en dur de la feuille ne monte pas)
**ou**: src/styles/tokens.js:11-13
**date**: 07.10.2026
**statut**: appliqué (C.bordeaux*, C.wm*)

### [23]
**mot_pour_mot**: Aucun dégradé décoratif neuf … Plafond de 178 … Un plafond ne monte pas
**ou**: docs/DESIGN-PREMIUM.md:258-266 (§8)
**date**: 29.09–03.11.2026
**statut**: doctrine P0, bancs p0:818 et p2:951