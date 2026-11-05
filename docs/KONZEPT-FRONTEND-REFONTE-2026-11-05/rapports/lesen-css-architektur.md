**dimension**: Architecture CSS et jetons (src/styles.js, src/styles/*.js, tokens, cascade, thème sombre, bancs)
**resume**: FAIT MESURÉ : la feuille de l'app est UNE chaîne JS construite au chargement : src/styles.js (21 440 lignes, 1 487 855 octets sur disque) expose `css` = un gabarit (lignes 81-21384) + ${SIGNATUR_QUER_CSS}${UK_BEDARF_CSS} (l.21386) + TABLET_CSS + QUALITAET_CSS (l.21440) ; QUALITAET_CSS (src/styles/qualitaet.js:19-178) enchaîne 25 couches de plus, dont BREITE_FEIN_CSS qui en englobe 2 (cssSweep0411, tutorialSeite) ; kopfPremium.js et wochenplanPremium.js sont importés mais DÉBRANCHÉS (breiteFein.js:43-45, « 05.11 : débranché (le propriétaire ne l'a pas retenu ; refonte front-end en cours) »). Le CSS construit pèse 1 783 174 caractères (24 541 lignes, 12 166 blocs, 39 580 déclarations, 10 280 sélecteurs distincts), 35 % de commentaires (624 175 car.) ; un plugin Vite (scripts/lib/css-kommentare.mjs) les retire au build : 1 158 999 octets servis, ~192 Ko gzip, injectés une fois dans <style id="josan-app-stil"> (src/hooks/useAppStil.js). Les jetons vivent à TROIS niveaux : la palette JS `C` (tokens.js:6-25, 42 hex, interpolée `${C.x}` dans 2 486+ règles — donc FIGÉE au build, insensible au thème) ; les jetons de « matière » posés par couches successives dans styles.js (:root à l.81, 826, 1208, 2166, 5601, 11124, 20198, 20905, 21195 : --r/--r2 définis DEUX fois avec des valeurs différentes, 14→16 px ; --sh/--sh2 trois fois ; --gold deux fois) ; et le bloc P0 ANKER-P0-SPRACHE (l.9311-9842) qui pose les 24 jetons de rôle clair/sombre (--grund, --flaeche*, --tinte, --linie*, --akzent*, --fokus, --st-*, --nacht-*) plus @media print qui les remet en clair. 165 propriétés personnalisées déclarées, 173 citées, 15 citées jamais déclarées (--muted, --slate, --line, --line-soft, --text, --tc, --c-gold…), 7 déclarées jamais citées (--t-display inclus). Le thème sombre fonctionne par DEUX mécanismes concurrents : les jetons (448 var() dans les règles sombres) et 1 031 blocs `[data-theme=dark] .x` (1 814 déclarations) qui écrivent 1 254 couleurs hex EN DUR ; 1 703 sélecteurs clairs portent une couleur littérale, ~1 038 n'ont aucune reprise sombre directe — c'est la raison mesurable pour laquelle « un dark mode complet » est difficile : chaque `${C.x}` est une règle que le thème n'atteint jamais (docs/DESIGN-PREMIUM.md §0, « un jeton corrigé ne corrige que ce qui le cite »). La cascade est gouvernée par l'ORDRE (dernière couche gagne à spécificité égale) et par la spécificité : les couches récentes se donnent une classe de plus (.shell = coque Dispo, App.jsx:5219 ; .maapp pour l'app MA) pour égaler `[data-theme=dark] .x` (0,2,0) et gagner par position ; les reprises sombres de styles.js à 2 classes battent encore toute règle à 1 classe écrite après. Les sélecteurs de base sont redéfinis en rafale : .mainbar 17 fois, .btn-ghost 17, .linkbtn 14, .content 13, .btn-prim 12, .modal 11, .sec 10, .kpi 10, .sec-h 9 (css construit, hors commentaires). Plafonds tenus par bancs à l'unité : couleurs hex du gabarit = 1 742 (p2.phasec-premium:916, toBe), !important = 99 (toBe), dégradés = 178 (toBe), hex du css construit ≤ 3 843 (wortlaut-444, mesuré 3 839 : 4 de marge), rgba ≤ 601 (583), font-weight:900 ≤ 135 (135 : marge ZÉRO). 10 bancs épinglent 21 440 lignes pour styles.js (23 épinglent 22 520 pour App.jsx), 7 citent des numéros de ligne styles.js:NNN, 16 lisent la source, 48 importent `css`. 548 @media sur 40 seuils distincts (620 px ×118, 430 ×73, 640 ×40, 560 ×39, 820 ×34) alors que la doctrine n'en nomme que trois (430/1020 P0, 620 K1, 640 ui-schrift). L'échelle de police est une double lecture : FS_SKALA (11 crans 9-30 px) recalculée par fsVariablen à 9 crans 80-200 % et 24 polices (ui-schrift.js:33-70), avec une marche téléphone < 640 px (TELEFON_FS, l.372) ; mais 2 309 font-size dont 47 valeurs distinctes, et la feuille porte 10 graisses (600 ×117, 650 ×35, 700 ×285, 800 ×259, 900 ×135) contre 3 nommées par P0. 78 rayons distincts (dont 999px ×125 à côté de var(--r-voll) ×136), 309 ombres distinctes (874 déclarations), 43 z-index distincts jusqu'à 10 100, 38 position:fixed, 30 backdrop-filter, 0 @layer, 6 @container, 414 color-mix (couches récentes). HYPOTHÈSE de lecture : l'architecture actuelle est un empilement archéologique (V11, V15_1, P0-P3, Wortlaut 300-560, r363, K1, LAUF 4, 03-05.11) où chaque ordre du propriétaire a ajouté une couche sans jamais retirer la précédente, et où les bancs gèlent les lignes plutôt que les rendus.

## inventaire

### [1]
**element**: Palette JS « C » (Atelier) : navy shell #0C1826/#13233A/#1B324E, or prim #B0893C / primSoft #D4BC85 / primPale #F4EBD6 / primDeep #8F7434, ivoire paper #FAF8F4, card #FFF, line #EAE5DB, 5 statuts, bordeaux, teintes Wochenplan (wm*), teintes nuit (nacht*)
**ou**: src/styles/tokens.js:6-25
**fait**: 42 hex hors commentaires ; interpolée `${C.x}` dans le gabarit → valeurs figées au build, le thème ne les atteint pas. Lignes 23 et 24 citées par des bancs (styles-zitate-verankert TRACES).

### [2]
**element**: FONT_STACK (Inter + système), FONT_MONO, FS_SKALA (11 crans 9→30 px : --fs-3xs…--fs-5xl), SEITE_SKALA (--side-w 280 / --side-w-eng 236 / --side-w-max 320)
**ou**: src/styles/tokens.js:31-51
**fait**: Seule source des tailles ; ré-exportée par styles.js:7 pour les anciens importeurs. Les 3 largeurs de menu suivent le cran de police (clauses 441/443/459).

### [3]
**element**: :root de base (--r 14px, --r2 18px, --sh, --sh2, --jf, --jf-mono, --fs-*, --side-w*)
**ou**: src/styles.js:81-84
**fait**: Premier :root. --r et --sh sont REDÉFINIS à l.1208 (--r:16px, --r2:20px, autres ombres) : la première définition est morte.

### [4]
**element**: :root V11 (--gold dégradé, --navy dégradé, --sh/--sh2 reprise, scrollbar, :focus-visible rgba)
**ou**: src/styles.js:1208-1220
**fait**: --gold et --navy sont des DÉGRADÉS (linear-gradient 135°) : jetons de « matière de marque » ; --navy est repris par zentraleV2/dispoTeam comme scène bleu nuit identique dans les 2 thèmes.

### [5]
**element**: :root V15 (--gold redéfini 3 arrêts #CBA75F/#B0893C/#8C6C2B, --sh/--sh2 redéfinis) + .app-bg ivoire + [data-theme=dark] .app-bg
**ou**: src/styles.js:2166-2176
**fait**: Troisième définition de --sh/--sh2, deuxième de --gold ; dégradé de fond .app-bg à 3 couches (2 radial + 1 linear) — l'un des 2 dégradés « non décoratifs » tolérés par DESIGN-PREMIUM §8.4.

### [6]
**element**: Premier bloc sombre historique : [data-theme=dark]{color-scheme:dark} + ~35 reprises `[data-theme=dark] .x{…}` toutes en hex (#141922, #1B222D, #28323F…), 4 !important sur th/td
**ou**: src/styles.js:1664-1700
**fait**: Les valeurs sombres de P0 (--grund #141922, --flaeche #1B222D…) sont les MÊMES hex que celles écrites ici en dur 7 700 lignes plus haut : le sombre a été dessiné en dur d'abord, nommé ensuite. `[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}` : filtre global encore actif, neutralisé pastille par pastille (P0 l.9700, dunkel.js).

### [7]
**element**: Jetons de matière (05.09.2026) : --sp-1..7 (4/8/12/16/24/32/48), --r-s 10 / --r-m 14 / --r-l 20, --sh-1/2/3 teintés encre, --tr 170ms / --tr-slow 220ms, --bd, --ring, --tap 44
**ou**: src/styles.js:5601-5640
**fait**: La grille de 4 px et les 3 élévations citées par DESIGN-PREMIUM §3 ; cohabitent avec --r/--r2/--sh/--sh2 plus anciens (deux systèmes de rayons et d'ombres).

### [8]
**element**: Bloc ANKER-P0-SPRACHE (clause 228, 29.09.2026) : :root des jetons de rôle clair (--grund, --flaeche, --flaeche-hoch, --flaeche-tief, --tinte, --linie, --linie-weich, --linie-stark, --schleier, --akzent, --akzent-weich, --akzent-tinte, --akzent-tx #6F5926, --auf-akzent, --tc-aufhellung, --fokus, --st-{ok,warn,gefahr,info,neutral}(-fl), --st-voll-tx, --nacht-creme/elfenbein/gold/dunst), typographie de rôle (--t-display…--t-mikro, --fw-text 600/--fw-stark 800/--fw-zahl 900, --lh-eng/text/lesen), --lese 76ch, --gitter-spalten 12, --r-voll, --r-knopf 13, --tr-fix 120ms, --tr-ein 200ms, --sicher-*
**ou**: src/styles.js:9357-9467
**fait**: 24 jetons de rôle ; chaque valeur claire cite C (sauf #E2D9C8, #221A08, #E7EEF6, #6F5926). --t-display est déclaré et jamais cité (mesuré).

### [9]
**element**: Bloc sombre P0 : [data-theme=dark]{--grund #141922, --flaeche #1B222D, --flaeche-hoch #232C39, --flaeche-tief #161C26, --tinte #E4EAF2, --linie #28323F, --akzent = C.primSoft, --akzent-tx = C.primSoft, --st-* sombres, --st-voll-tx var(--grund)}
**ou**: src/styles.js:9468-9497
**fait**: Seules 2 valeurs neuves (--st-info #9CC0EA, --st-info-fl #16212E) ; --nacht-* non redéfinis (posés sur le navy, identique dans les 2 thèmes).

### [10]
**element**: @media print{:root,[data-theme=dark]{…24 jetons remis en clair + --tx-body/--tx-muted}}
**ou**: src/styles.js:9501-9517
**fait**: Le papier reste blanc depuis le sombre ; la garde charte 4B lit le DERNIER retour d'impression.

### [11]
**element**: Composants normés P0 : .btn-danger, .wchip.{green,amber,red,blue,slate}, .card/.card.hoch/.card-kopf, .tbl td.num/.zahl, .tbl-wrap thead th, .field/.field-hilfe/.field-fehler, .modal>.m-actions sticky, .empty-tat/.empty-grund, .schirm-kopf/.schirm-sub/.schirm-akt, .raster (12 col) + .sp-3/4/6/8/12, .karten, .mobbar, .aktionen-unten ; media 1020/430/370 en FIN de bloc
**ou**: src/styles.js:9520-9842
**fait**: .card est défini 1 fois et cité 6 fois dans styles.js : la carte normée n'a pas remplacé .sec (26 occurrences de sélecteur, 10 définitions dans le css construit).

### [12]
**element**: Blocs ancrés nommés (== ANKER-x == … ---- fin ANKER-x ----) : MA-A/B, P0-SPRACHE, P2-PHASEC, P1-SCHIRME, P3-COQUE, Z5, Z2, D2-AUFGABE, D3, D4, D5-MENUE, D5-MAPPE, S4, S1, W2, E3, F1, E4, E1, E2, F2, 269, W3, W4, W7, L5, D2-LANGE-LISTEN, A14
**ou**: src/styles.js:5787-21296 (grep -n 'ANKER-')
**fait**: ≈28 blocs d'ancre + 51 blocs « WORTLAUT n » + 150 marqueurs « ---- fin » : l'unité d'organisation du gabarit est l'ORDRE du propriétaire, pas le composant ni l'écran.

### [13]
**element**: Jetons de la coque P3 : --coque-tinte (#FFF), --coque-tinte-2 (#9AA0A8), --coque-titel (#D4BC85), --coque-fokus (#D4BC85), --mobbar-h, --mobbar-raum
**ou**: src/styles.js:11124-11160
**fait**: Identiques dans les 2 thèmes car la barre latérale est un navy fixe (DESIGN-PREMIUM §12) ; le banc p3.coque vérifie qu'ils NE basculent PAS.

### [14]
**element**: --voile-fin (dégradé de fin de liste, Wortlaut 443) et recette de défilement commune ; --h-lange-liste min(60vh,560px) EXT-22 ; --kurve-* (coins de l'écran ≥1021 px, .app-bg::after fixed z-index 40)
**ou**: src/styles.js:20198-20215, 21195-21205, 20905-20920
**fait**: Trois « systèmes » de défilement borné coexistent (Wortlaut 442/443, EXT-22, breiteFein ROLL) ; breiteFein.js remet mask-image:none sur la Bilanz : la couche la plus récente défait la précédente.

### [15]
**element**: Fin de la chaîne : `+TABLET_CSS+QUALITAET_CSS` ; inclusions internes ${SIGNATUR_QUER_CSS}${UK_BEDARF_CSS}
**ou**: src/styles.js:21386 et :21440
**fait**: Les 2 inclusions internes arrivent AVANT les blocs Wortlaut 512/517 et avant toutes les couches de qualitaet.js.

### [16]
**element**: Chaîne QUALITAET_CSS (ordre = cascade) : MA_START + MATERIAL_UX + Q1-Q14 + WOCHENPLAN + STARTSEITE + LN_ZENTRALE + LN_MODUL + MODUL_PREMIUM + MENUE_ZENTRALEN + DUNKEL + MA_WOCHE + HAUT_DE_GAMME + MA_PREMIUM + MITTEILUNGEN + ZENTRALE_V2 + STARTSEITE_FEIN + STARTSEITE_REAL + MA_PLAN_FEIN + SCROLL_FEIN + SCROLL_FEIN_VOILE + DISPO_TEAM + BAUSTELLEN_CHAT + MITTEILUNGEN_CHAT + BREITE_FEIN(= CSS_SWEEP_0411 + TUTORIAL_SEITE + propre)
**ou**: src/styles/qualitaet.js:19-21 (imports) et :178 (concaténation)
**fait**: L'ordre des imports (l.21) ne correspond PAS à l'ordre de concaténation (l.178) : DUNKEL est 7e, HAUT_DE_GAMME 9e ; il faut lire la ligne 178 pour savoir qui gagne.

### [17]
**element**: COUCHE styles/tablet.js — R35 3.5, 27.10.2026, tablette 768-1180 px (cibles 44 px, matrice table.loehne)
**ou**: src/styles/tablet.js:1-58
**fait**: 58 l., 0 hex, 0 !important, 0 dégradé, 2 @media, branchée (styles.js:21440). Pas de citation du propriétaire (ordre R35).

### [18]
**element**: COUCHE styles/signatur-quer.js — B-04 v2, 31.10.2026, signature en paysage plein écran (.dka-pad, max-height 500 px)
**ou**: src/styles/signatur-quer.js:1-88
**fait**: 88 l., 0 hex, 0 !important, 1 @media ; branchée à styles.js:21386 (ligne épinglée « r35 ⑥ », styles.js:7).

### [19]
**element**: COUCHE styles/unterkunft-bedarf.js — r363.6 K1-UNTERKUNFT-NAVI, vue Bedarf (.ukb-*)
**ou**: src/styles/unterkunft-bedarf.js:1-82
**fait**: 82 l., 0 hex (importe C pour .ukb-kw), 14 [data-theme=dark], 1 @media (≤560) ; branchée à styles.js:21386.

### [20]
**element**: COUCHE styles/ma-start.js — r363.6 K1-MA-PREMIUM, 31.10.2026, le plan du Mitarbeiter (.maapp .next-card…)
**ou**: src/styles/ma-start.js:1-506
**fait**: 506 l. (la plus grosse couche), 0 hex, 0 !important, 9 @media ; `.maapp .next-card:is(.today…` redéfini 24 fois dans le css construit (sélecteur le plus répété de toute la feuille) ; --ma-nacht = C.shell2. Ordre : « plus premium, plus raffiné, plus beau … donner envie ».

### [21]
**element**: COUCHE styles/material-ux.js — r3638 K1-BAU-MATUX, 01.11.2026, carte du radar, Erfahrung compacte
**ou**: src/styles/material-ux.js:1-75
**fait**: 75 l., 0 hex, 0 !important, 2 @media ; color-mix bordeaux/or.

### [22]
**element**: COUCHE styles/qualitaet.js propre (Q1-Q14) — r363.5/6 K1-CSS-AUDIT, 31.10.2026
**ou**: src/styles/qualitaet.js:22-176
**fait**: 17 hex hors commentaires (`${C.paper}`, #F5F3F0, #FAFAFA, #12171F, #1B222D… pour --tbl-grund zebra/hover) : la SEULE couche moderne qui écrit encore des couleurs ; recouvre volontairement `.table-scroll .tbl td.b:first-child` de styles.js (« même spécificité, position postérieure : celle-ci gagne »).

### [23]
**element**: COUCHE styles/wochenplan.js — r363.6 K1-PLAN-SCHIRM-2, 31.10.2026, Wochenplan au téléphone (.wm, .main:has(.wm)>.mainbar)
**ou**: src/styles/wochenplan.js:1-287
**fait**: 287 l., 0 hex, 0 !important, 8 dark, 4 @media. Ordre : « tu dois t'arranger à ce que le planificateur puisse utiliser son téléphone et planifier confortablement sur son téléphone ».

### [24]
**element**: COUCHE styles/startseite.js — r363.8 K1-BAU-START, 01.11.2026, Startseite chaleureuse (.start-held, .start-kachel, .start-aufgaben)
**ou**: src/styles/startseite.js:1-156
**fait**: 156 l., 0 hex, 4 @media ; lumières par filter:blur pour ne pas monter le plafond des dégradés. Ordre : « L'écran d'accueil sur le tél est très très moche… même sur le desktop … chaleureux … très belle, très très rafraîchissante … trop morose ».

### [25]
**element**: COUCHE styles/lnZentrale.js — 02.11.2026, LN-Zentrale + PDF-Seiten
**ou**: src/styles/lnZentrale.js:1-30
**fait**: 30 l., 0 hex, 1 @media ; motif « styles.js bleibt zeilengenau (Invariante 21440) ».

### [26]
**element**: COUCHE styles/lnModul.js — 03.11.2026, module LN (Bereiche, Kopf, visionneuse)
**ou**: src/styles/lnModul.js:1-122
**fait**: 122 l., 0 hex, 3 @media, color-mix. Ordre : « très très beau, très premium, raffiné, fin … ».

### [27]
**element**: COUCHE styles/modulPremium.js — 03.11.2026, Material / Material-QR / Zentralen / Kraftstoff / Unterkunft / Fahrgemeinschaften / Projekte / Papierkorb
**ou**: src/styles/modulPremium.js:1-184
**fait**: 184 l., 0 hex, 5 @media ; interdit chez elle position fixe/sticky, z-index, transform (banc ln-navigation-bleibt-fest). Ordre : « restructure et optimise le module matériel et matériel QR sans rien oublier … premium, beau ».

### [28]
**element**: COUCHE styles/menueZentralen.js — 03.11.2026, menu par Zentralen + pied de la barre (.side .side-foot)
**ou**: src/styles/menueZentralen.js:1-73
**fait**: 73 l., 0 hex, 1 @media ; seule couche moderne qui touche .side. Ordres : « il ne doit plus y avoir trop de menus à cliquer … tu n'as pas le droit de modifier un accès » ; « ça c'est affreux » (lune/clé emoji) ; « rien que les Zentralen ont le droit d'y être ».

### [29]
**element**: COUCHE styles/dunkel.js — 03.11.2026, le sombre relu écran par écran (67 écrans Geschäftsführung)
**ou**: src/styles/dunkel.js:1-45
**fait**: 45 l., 48 `[data-theme=dark]`, 0 hex, 100 % jetons ; traite les symptômes (.kf-zahl, .totrow2, .st-big, .geld-banner…) sans toucher la cause (`${C.x}` figé). Ordre : « tout doit vraiment être en dark mode, raffiné et premium ».

### [30]
**element**: COUCHE styles/maWoche.js — 03.11.2026, calendrier semaine MA
**ou**: src/styles/maWoche.js:1-79
**fait**: 79 l., 0 hex, 2 @media. Ordres : « le dark mode doit être très très bien fait » ; « tout le profil du Mitarbeiter haut de gamme ».

### [31]
**element**: COUCHE styles/hautDeGamme.js — 03.11.2026, couche GLOBALE des primitives Dispo (.shell .sec/.kpi/.tbl/.btn-*/.wchip/.inp/.seg/.okrow/.toast/.nav-faden) + jetons --hg-* (rayons 20/16/12/999, ombres color-mix, --hg-ring, --hg-tr 170ms)
**ou**: src/styles/hautDeGamme.js:1-176
**fait**: 176 l., 82 sélecteurs .shell, 0 hex, 8 dark, 2 @media ; doctrine « SPÉCIFICITÉ SAINE : .shell = une classe de plus que la brique nue, égale [data-theme=dark] .x et gagne par position ». Introduit un 3e système de rayons/ombres (--hg-*) à côté de --r/--sh et --r-s/--sh-1. Ordre : « tout doit être très beau … vraiment haut de gamme, dans chaque module, chaque écran ».

### [32]
**element**: COUCHE styles/maPremium.js — 03.11.2026, app MA hors heute/plan (.macontent[data-ma-tab])
**ou**: src/styles/maPremium.js:1-132
**fait**: 132 l., 0 hex, 5 dark. Ordre : « que l'application soit addictive, très belle, agréable, qu'on ait envie d'y rester … au niveau des collaborateurs qui vont au chantier ».

### [33]
**element**: COUCHE styles/mitteilungen.js — 03.11.2026, Mitteilungen-Zentrale (.mz-*)
**ou**: src/styles/mitteilungen.js:1-113
**fait**: 113 l., 0 hex, 16 dark, 2 @media ; masque des frères par CSS (display:none) sans retirer du DOM (n°60).

### [34]
**element**: COUCHE styles/zentraleV2.js — 03.11.2026, les Zentralen « changement spectaculaire » : scène bleu nuit + or (--navy, --nacht-*) pour .mod-kopf/.ln-kopf/.zentrale, cartes Bereiche
**ou**: src/styles/zentraleV2.js:1-192
**fait**: 192 l., 201 sélecteurs .shell (le plus préfixé), 0 hex, 1 @media. Ordre : « les finitions ne sont pas raffinées … les écritures débordent le cadre … je veux un changement spectaculaire ».

### [35]
**element**: COUCHE styles/startseiteFein.js — 03.11.2026, Startseite affinée (recouvre startseite.js à spécificité égale)
**ou**: src/styles/startseiteFein.js:1-111
**fait**: 111 l., 0 hex, 3 @media ; « Hängt hinter STARTSEITE_CSS : dieselbe Spezifität gewinnt ». Ordre : « plus raffinées, plus soft, plus premium, plus professionnelles … vraiment premium, haut de gamme ».

### [36]
**element**: COUCHE styles/startseiteReal.js — design/lage-real 03.11.2026, Lage (Dispo) + Heute (MA) : raster 4/8, lignes 56 px, icônes 40 px, typo 12/800 versal, 15, 22-40
**ou**: src/styles/startseiteReal.js:1-244
**fait**: 244 l., 0 hex, 4 @media ; TROISIÈME couche sur la même page d'accueil (startseite → startseiteFein → startseiteReal). Ordre : « Regarde comment tout est grossier et mal aligné … on peut et on doit facilement se repérer … très très beau … facile à utiliser ».

### [37]
**element**: COUCHE styles/maPlanFein.js — 03.11.2026, le plan MA re-posé (2 zones ≥1100 px, tête de jour, carte, 3 boutons)
**ou**: src/styles/maPlanFein.js:1-250
**fait**: 250 l., 0 hex, 5 dark, 7 @media ; se déclare « letzte Feuille der Kaskade, nach STARTSEITE_FEIN » — ce n'est plus vrai (8 couches la suivent).

### [38]
**element**: COUCHE styles/scrollFein.js (SCROLL_FEIN_CSS + SCROLL_FEIN_VOILE_CSS) — 03.11.2026, défiler sans couper (Projekte, Planungsassistent, Register, voile du bas, Papierkorb)
**ou**: src/styles/scrollFein.js:1-102
**fait**: 102 l., 0 hex, 1 @media. Ordres : « css problème … on doit aussi pouvoir scroller » ; « un voile blanc cache le bas … on doit pouvoir scroller ».

### [39]
**element**: COUCHE styles/dispoTeam.js — 03.11.2026, Dispo-Team (présence, messages, recommandations), avatars, fenêtres
**ou**: src/styles/dispoTeam.js:1-208
**fait**: 208 l., 0 hex, 25 dark, 3 @media, radii 8/12/16/24 propres. Ordre : « extrêmement premium, raffiné, agréable ; le dark mode doit être parfait » — « hors du commun … facile de s'y retrouver ».

### [40]
**element**: COUCHE styles/baustellenChat.js — 04.11.2026, liste des fils (.bc-*)
**ou**: src/styles/baustellenChat.js:1-45
**fait**: 45 l., 0 hex, 2 @media. Ordre : « ce n'est pas beau du tout cette fenêtre, ça doit être optimisé et hyper méga mieux designé ».

### [41]
**element**: COUCHE styles/mitteilungenChat.js — 04.11.2026, chat MsgsView + Schwarzes Brett (.mc-*, --mc-hoehe)
**ou**: src/styles/mitteilungenChat.js:1-112
**fait**: 112 l., 0 hex, 1 @media ; même ordre que baustellenChat.

### [42]
**element**: COUCHE styles/cssSweep0411.js — 04.11.2026, Wirtschafts-Alarme, lucarne, barre du haut téléphone, survol .drow.klickbar sombre
**ou**: src/styles/cssSweep0411.js:1-56
**fait**: 56 l., 0 hex, 1 dark, 4 @media ; branchée EN TÊTE de BREITE_FEIN_CSS. Ordre : « Css problem.. corrige tous les problèmes de css version desktop et mobile ».

### [43]
**element**: COUCHE styles/tutorialSeite.js — 05.11.2026, tutoriel intégré phase 2 (.tut-anstoss, pulse, visite)
**ou**: src/styles/tutorialSeite.js:1-52
**fait**: 52 l., 0 hex, 3 @media ; 2e dans BREITE_FEIN_CSS. Ordre : « un tutoriel qui vit sur chaque écran et qui peut être activable sur chaque écran ».

### [44]
**element**: COUCHE styles/breiteFein.js propre — 04.11.2026, Wochenbilanz scroll, QM-Übersicht largeur (container query), largeur des Schirme (.qmu .ef .nk .amp .lage .sx .ja-gross .konto-schirm → largeur de .content)
**ou**: src/styles/breiteFein.js:1-100
**fait**: 100 l., 0 hex, 2 @media ; DERNIÈRE couche servie (gagne à poids égal). Ordres : « On doit pouvoir scroller ici. Bref tous les écrans de Wochenbilanz doivent être scrollables. » ; « pourquoi l'écran ne prend-il pas toute la largeur de l'entête ? » ; « le CSS doit être amélioré » ; « tous les écrans doivent bien s'élargir et bien prendre la largeur ».

### [45]
**element**: COUCHE DÉBRANCHÉE styles/kopfPremium.js — 05.11.2026, Modulköpfe « éclatants » (.shell .mod-kopf/.ln-kopf/.zentrale : arête d'or, rail, 3 anneaux, gemme)
**ou**: src/styles/kopfPremium.js:1-120 ; breiteFein.js:43
**fait**: 120 l., 85 .shell, 0 hex, 2 dark, 3 @media ; importée mais NON concaténée (« le propriétaire ne l'a pas retenu ; refonte front-end en cours »). Ordre : « trop plat, poussez au maximum, mais élégant et lisible ».

### [46]
**element**: COUCHE DÉBRANCHÉE styles/wochenplanPremium.js — 05.11.2026, Wochenplan Detail/Normal (hauteur naturelle, subgrid, rôle à chasse fixe, liseré d'état)
**ou**: src/styles/wochenplanPremium.js:1-149 ; breiteFein.js:45
**fait**: 149 l., 0 hex, 3 @media ; importée mais non concaténée (même motif). Ordre : « comment peux-tu optimiser ce tableau ? le rendre bien plus premium, hyper méga beau, confortable à la planification ».

### [47]
**element**: Injection : <style id="josan-app-stil"> posé une fois dans <head> (PERF 03.11) ; AuthGate a sa propre feuille (7 164 car., AuthGate.jsx:1045) ; index.html porte --jf/--jf-mono + #boot0 avec hex en dur (#EFE6CE, #C29A4B, #9AA6B5)
**ou**: src/hooks/useAppStil.js:1-45 ; src/AuthGate.jsx:1045 ; index.html:33-73
**fait**: src/index.css (2 169 o) et src/App.css (2 891 o) existent mais ne sont importés nulle part (grep main.jsx/router.jsx/App.jsx : 0).

### [48]
**element**: Bascule du thème : r.dataset.theme = u.theme==='dunkel' ? 'dark' : 'light' sur la racine ; fsVariablen pose --fs-* et --side-w* EN LIGNE sur la racine (un style en ligne bat toute règle)
**ou**: src/legacy/App.jsx:931 ; src/lib/ui-schrift.js:95-109, 126-130
**fait**: Les @media(max-width:640px) de la feuille qui relèvent --fs-* ne gagnent pas contre le style en ligne : d'où la marche TELEFON_FS recalculée en JS (ui-schrift.js:371-399, une écoute matchMedia).

### [49]
**element**: Échelle de police réglable : SCHRIFT_STUFEN [80,90,100,110,125,140,160,180,200], 24 polices locales (SCHRIFTEN), plancher 7 px, TELEFON_FS planchers 11/11.5/12/13/14
**ou**: src/lib/ui-schrift.js:33-70, 372
**fait**: Wortlaut 202 (12.09.2026) ; les documents imprimés/PDF gardent leurs valeurs en dur.

### [50]
**element**: Plugin build : scripts/lib/css-kommentare.mjs retire les /* … */ des template strings (AST) ; banc r355-css-kommentare-build
**ou**: vite.config.js:3,36 ; scripts/lib/css-kommentare.mjs:1-30
**fait**: ≈579 Ko de commentaires mesurés au 28.10 (624 Ko aujourd'hui) ne partent pas au paquet ; 1,16 Mo de CSS restent servis (192 Ko gzip).

### [51]
**element**: Résolveur de cascade hors ligne (postcss, spécificité, largeur, thème ; ignore ~ et +) — outil des bancs de design
**ou**: src/__tests__/_kaskade.js:1-256
**fait**: Un banc n'est pas un navigateur (DESIGN-PREMIUM §11) ; la preuve d'écran vient de scripts/design-haut/messen.cjs (15 écrans × clair/sombre × 1440/390, Playwright) et scripts/r363/css-qualitaet-bank.mjs (8 types de défauts pixel).

### [52]
**element**: Document de référence docs/DESIGN-PREMIUM.md (13 sections : principes, échelle typo, grille 4 px, 24 rôles de couleur + 30 contrastes prouvés, composants normés, téléphone, ordinateur, 9 interdits/plafonds, classes fantômes, méthode des blocs, ce que le banc prouve, coque --coque-*, ancres + loupe)
**ou**: docs/DESIGN-PREMIUM.md:1-372
**fait**: §8 : plafond couleurs « 1 742 aujourd'hui » (lu par p0.design-premium:1006 via regex sur le doc), !important 99, dégradés 178 ; §10.3 « aucune variable n'est renommée ni retirée ».

### [53]
**element**: docs/DESIGN-KONZEPT-HAUT-2026-11.md (9 principes : calme, 1 geste/écran, Inter 400-700, chiffres héros, --hg-* ; §4.6 « Alte Schichten abbauen : styles.js trägt für .sec/.kpi/.btn-* 5–8 übereinanderliegende Reprisen (111–1365, 1669–2216, 5698–6110, 18901…) »)
**ou**: docs/DESIGN-KONZEPT-HAUT-2026-11.md:1-60
**fait**: Concept de la couche hautDeGamme ; vers du jour (tagesvers.js) écrit mais « Nicht eingebunden (Entscheid der Koordination 03.11.) ».

## mesures

### [1]
**quoi**: Longueur du CSS construit (chaîne `css`)
**valeur**: 1 783 174 caractères ; 24 541 lignes ; 1 158 999 hors commentaires (35,0 % de commentaires = 624 175 car.) ; gzip 460 873 avec / 191 802 sans commentaires
**commande**: cd /home/user/josan-app && node -e "import('/home/user/josan-app/src/styles.js').then(m=>console.log(m.css.length))"

### [2]
**quoi**: styles.js : lignes / octets
**valeur**: 21 440 lignes ; 1 487 855 octets
**commande**: wc -l src/styles.js ; du -b src/styles.js

### [3]
**quoi**: Couleurs hex littérales dans styles.js (source, commentaires compris)
**valeur**: 1 831
**commande**: grep -oE '#[0-9A-Fa-f]{3,8}\b' src/styles.js | wc -l

### [4]
**quoi**: Couleurs hex selon la formule du banc p2 (gabarit après `export const css=`, hors commentaires)
**valeur**: 1 742 (toBe, p2.phasec-premium.test.js:916)
**commande**: voir p2.phasec-premium.test.js:869-916

### [5]
**quoi**: Couleurs hex dans le css construit
**valeur**: 3 839 avec commentaires (plafond wortlaut-444 : 3 843 → marge 4) ; 3 746 hors commentaires ; 495 valeurs hex distinctes
**commande**: node -e … (c.match(/#[0-9A-Fa-f]{3,8}\b/g)).length

### [6]
**quoi**: !important
**valeur**: 153 occurrences dans la source (commentaires compris) ; 99 hors commentaires dans le css construit (toBe 99, p2:942 ; ≤105 p0:671) ; 0 dans les 30 couches hors commentaires
**commande**: grep -o '!important' src/styles.js | wc -l ; node -e … ohneKommentare

### [7]
**quoi**: Dégradés (linear/radial/conic)
**valeur**: 178 (toBe 178, p2:955) ; 0 dans les couches
**commande**: grep -oE '(linear|radial|conic)-gradient' src/styles.js | wc -l

### [8]
**quoi**: rgba( dans le css construit
**valeur**: 583 (plafond 601, wortlaut-444)
**commande**: node -e … /rgba?\(/g

### [9]
**quoi**: font-weight:900
**valeur**: 135 (plafond 135, wortlaut-444 : marge ZÉRO)
**commande**: node -e … /font-weight:900/g

### [10]
**quoi**: Répartition des graisses (css construit hors commentaires)
**valeur**: 300:1, 400:15, 500:14, 600:117, 650:35, 700:285, 750:3, 800:259, 850:1, 900:135 → 10 graisses pour 3 nommées (--fw-text 600, --fw-stark 800, --fw-zahl 900)
**commande**: node -e … /font-weight:\s*(\d+)/g

### [11]
**quoi**: Règles sombres
**valeur**: 1 260 `[data-theme=dark]` dans styles.js ; 1 413 dans le css construit ; 1 031 blocs sombres hors commentaires = 1 814 déclarations ; 1 254 hex en dur dans ces règles contre 448 var() ; 899 sélecteurs distincts repris en sombre
**commande**: grep -o '\[data-theme=dark\]' src/styles.js | wc -l ; node -e … blocs

### [12]
**quoi**: Sélecteurs clairs portant une couleur littérale (hex/rgba) sans reprise sombre directe
**valeur**: 1 703 sélecteurs clairs à couleur littérale ; ~1 038 (61 %) sans `[data-theme=dark] <même sélecteur>` (approximation : la reprise peut passer par un parent)
**commande**: node -e … (script sur blocs, cf. transcript)

### [13]
**quoi**: Propriétés portant des couleurs littérales (hors déclarations de jetons)
**valeur**: background 1 318, color 1 232, border-color 418, border 332, box-shadow 188, border-left-color 89, border-left 86, border-bottom 79, border-top 57, outline 47
**commande**: node -e … perProp

### [14]
**quoi**: @media
**valeur**: 471 dans styles.js, 548 dans le css construit ; 40 seuils distincts (hors commentaires) : 620 ×118, 430 ×73, 640 ×40, 560 ×39, 820 ×34, 621 ×24, 760 ×19, 390 ×15, 900 ×13, 1020 ×13, 600 ×9, 420 ×8, 1100 ×6, 520 ×6, 1024 ×5, 1900 ×5, 540 ×5, 641 ×4, 1021 ×4 … + 340, 360, 370, 379, 431, 480, 561, 616, 700, 720, 721, 759, 768, 899, 980, 1000, 1180, 1280, 1400, 1500, 2400
**commande**: node -e … /\((max|min)-width:(\d+)px\)/g

### [15]
**quoi**: Autres @media
**valeur**: prefers-reduced-motion 30 blocs ; print 17 ; hover:none 8 ; hover:hover 4 ; pointer:coarse 2 ; max-height:500 landscape 3
**commande**: node -e … freq des @media

### [16]
**quoi**: Sélecteurs redéfinis (css construit hors commentaires, sélecteur exact)
**valeur**: 10 280 sélecteurs distincts ; 159 définis ≥5 fois ; .maapp .next-card:is(.today… 24, :root 18, .btn-ghost 17, .mainbar 17, .linkbtn 14, .maapp 14, .content 13, .btn-prim 12, .mainbar-t 11, .modal 11, .kpi 10, .sec 10, .tabbar button 10, .sec-h 9, .side-foot 8, .inp 8, .lbl 8, .btn-dark 8, [data-theme=dark] 8
**commande**: node -e … sels

### [17]
**quoi**: Occurrences du sélecteur dans styles.js (toute position) / définitions exactes en début de ligne
**valeur**: .tbl 275 / 1 ; .inp 162 / 2 ; .btn-ghost 76 / 5 ; .wchip 70 / 3 ; .modal 69 / 3 ; .btn-prim 66 / 4 ; .sec-h 60 / 5 ; .mainbar 40 / 5 ; .kpi 34 / 6 ; .content 33 / 1 ; .sec-b 31 / 1 ; .sec 26 / 4 ; .side 15 / 1 ; .seg 13 / 2 ; .card 6 / 1
**commande**: grep -cE '^\.sec\{' src/styles.js ; grep -oE '(^|[ ,}])\.sec([ .:>,\[{])' src/styles.js | wc -l

### [18]
**quoi**: Propriétés personnalisées
**valeur**: 165 déclarées, 173 citées ; 15 citées jamais déclarées : --tc --ruf-oben --muted --c-gold --sig-h --slate --c-line --blr-breite --t-basis --wm-kopf-oben --text --line --line-soft --x --sig-quer-min-b ; 7 déclarées jamais citées : --t-display --coque-linie --coque-flaeche-2 --anteil --hg-schatten-stark --sx-t-lg --mpl-rand-weich
**commande**: node -e … Set des --x: et var(--x

### [19]
**quoi**: Blocs :root dans styles.js
**valeur**: 9 (l.81, 826, 1208, 2166, 5601, 9357, 11124, 20198, 20905, 21195) ; [data-theme=dark]{} à l.1664, 2437, 5667, 9468, 20912 ; 18 :root dans le css construit
**commande**: grep -noE '^(:root|\[data-theme=dark\])\{' src/styles.js

### [20]
**quoi**: font-size
**valeur**: 2 309 déclarations, 47 valeurs distinctes, 10 littérales (0, 56px, 42px, 38px, 44px, 72px, 1.1em) → l'échelle --fs-* est quasi partout
**commande**: node -e … /font-size:/

### [21]
**quoi**: border-radius
**valeur**: 78 valeurs distinctes : var(--r-s) 295, var(--r-m) 189, var(--r-voll) 136, 999px 125, 12px 113, 10px 104, 0 83, 8px 64, 50% 63, 14px 63, var(--r-l) 50, 9px 37, 11px 35, 16px 34, 13px 25, 20px 20, var(--r2) 19, 18px 16
**commande**: node -e … /border-radius:/

### [22]
**quoi**: box-shadow / transition / durées
**valeur**: 874 box-shadow (309 valeurs distinctes) ; 330 transition ; durées : .15s 113, .13s 47, .12s 31, .2s 25, .18s 24, .16s 20, .14s 14, .4s 13, 120ms 9 → les jetons --tr/--tr-fix/--tr-ein sont minoritaires
**commande**: node -e … /box-shadow:/ /transition:/ /(\.\d+s|\d+ms)/

### [23]
**quoi**: z-index / fixed / sticky / filtres
**valeur**: 119 z-index, 43 valeurs distinctes (1→10 100 ; 9 500-10 100 pour voiles/modales) ; position:fixed 38, sticky 61 ; filter 53, backdrop-filter 30 ; 55 @keyframes ; 0 @layer ; 6 @container ; 414 color-mix ; 179 :has( ; 127 :is( ; 1 @supports
**commande**: node -e …

### [24]
**quoi**: Bancs qui épinglent la feuille
**valeur**: 10 fichiers de test exigent 21 440 lignes (k1sig/signatur-hinweise, ext28/d2-ansichten, ui-bilanz-qm-breite, k1-ukn/ukn-bedarf, r3638/dokumente-ma-lesen, r3638/dokumente-frisch, ext08-tarif-matrix, w2-wochenplan-datumsleiste-fixiert, r3638-startseite-warm, r355-css-waisen-kommentare) ; 23 exigent 22 520 pour App.jsx ; 7 citent styles.js:NNN (8 lignes distinctes, gelées dans styles-zitate-verankert TRACES) ; 16 lisent la source ; 48 importent `css` ; 108 mentionnent styles
**commande**: grep -rl 21440 src/__tests__ | wc -l ; grep -rhoE 'styles\.js:[0-9]+' src/__tests__ | sort -u | wc -l

### [25]
**quoi**: Inline styles JSX
**valeur**: 1 484 `style={{` dans src (447 dans App.jsx) ; 712 classes distinctes dans className="…" d'App.jsx
**commande**: grep -rhoE 'style=\{\{' src --include=*.jsx | wc -l

### [26]
**quoi**: Couches : lignes / hex / !important / dégradés hors commentaires
**valeur**: toutes à 0/0/0 sauf qualitaet.js 17 hex et tokens.js 42 hex ; les grep bruts (ex. ma-start 6 !important) comptent la phrase « aucun !important » des en-têtes
**commande**: for f in src/styles/*.js; do node -e …; done

### [27]
**quoi**: Préfixe .shell
**valeur**: zentraleV2 201, kopfPremium 85 (débranché), hautDeGamme 82, styles.js 1 (App.jsx:5219 pose la div .shell ; .maapp vit hors d'elle)
**commande**: grep -oE '\.shell[ .>:\[]' f | wc -l

## problemes

### [1]
**titre**: La palette C est interpolée au build : 1 700+ règles claires portent une couleur figée que le thème sombre n'atteint jamais
**detail**: FAIT : `${C.x}` et hex littéraux dans 1 703 sélecteurs clairs ; ~1 038 sans reprise sombre directe ; 1 254 hex en dur dans les 1 031 blocs sombres. Chaque correction du sombre (dunkel.js, LAUF 4 phase D) est une reprise symptôme par symptôme. DESIGN-PREMIUM §0 le nomme (« un jeton corrigé ne corrige que ce qui le cite »). Un thème sombre « parfait » (ordre du 03.11) exige mécaniquement que les règles citent --grund/--flaeche/--tinte au lieu de C.paper/C.card/C.ink.
**gravite**: haute
**ou**: src/styles.js (partout) ; src/styles.js:1664-1700 ; src/styles/dunkel.js

### [2]
**titre**: Trois systèmes de jetons de matière superposés (rayons, ombres, cadences)
**detail**: --r 14→16 / --r2 (l.81, l.1208), --r-s/--r-m/--r-l (l.5601), --hg-r-karte/kachel/feld/knopf/pille (hautDeGamme) ; --sh/--sh2 (3 définitions), --sh-1/2/3, --hg-sh-1/2/3 ; --tr/--tr-slow/--tr-fix/--tr-ein/--hg-tr. Résultat mesuré : 78 rayons distincts, 309 ombres distinctes, 113 transitions à .15s contre 9 à 120ms. §10.3 interdit de retirer une variable : les systèmes s'empilent.
**gravite**: haute
**ou**: src/styles.js:81, 1208, 2166, 5601 ; src/styles/hautDeGamme.js:31-48

### [3]
**titre**: La cascade est gouvernée par la position dans une chaîne de 30 concaténations dont l'ordre n'est lisible qu'à qualitaet.js:178
**detail**: L'ordre des imports (l.21) diffère de l'ordre de concaténation (l.178) ; maPlanFein.js:13 se croit « dernière de la cascade » alors que 8 couches la suivent ; breiteFein (dernière) défait le mask-image des recettes Wortlaut 442/EXT-22 ; startseite → startseiteFein → startseiteReal : trois couches pour la même page, chacune recouvrant la précédente à spécificité égale. Aucun @layer (0 mesuré) : seule la position arbitre.
**gravite**: haute
**ou**: src/styles/qualitaet.js:21,178 ; src/styles/breiteFein.js:56 ; src/styles/maPlanFein.js:13

### [4]
**titre**: Les sélecteurs de base sont redéfinis 10 à 17 fois ; les reprises sombres à 2 classes battent toute règle neuve à 1 classe
**detail**: .mainbar 17, .btn-ghost 17, .btn-prim 12, .modal 11, .sec 10, .kpi 10 définitions exactes dans le css construit ; `[data-theme=dark] .sec{background:#1B222D…}` (l.1669) a spécificité (0,2,0) : toute couche qui veut peindre .sec avec un jeton doit s'armer d'un préfixe (.shell, .maapp) — doctrine hautDeGamme:14-20. Le concept HAUT §4.6 compte « 5–8 übereinanderliegende Reprisen » pour .sec/.kpi/.btn-* aux lignes 111-1365, 1669-2216, 5698-6110, 18901.
**gravite**: haute
**ou**: src/styles.js:1669 ; src/styles/hautDeGamme.js:14-20 ; docs/DESIGN-KONZEPT-HAUT-2026-11.md:§4.6

### [5]
**titre**: Les bancs gèlent la FORME du fichier (21 440 lignes, numéros de ligne, texte littéral) plutôt que le rendu
**detail**: 10 bancs exigent 21 440 lignes, 7 citent styles.js:NNN, 16 lisent la source, u5/messung-k1843 lisent « la vieille ligne mot pour mot » (qualitaet.js:30-33 : la règle de styles.js reste écrite pour le banc et est recouverte juste après). Conséquence : toute règle nouvelle va dans une nouvelle couche au lieu de corriger la source (« zeilenneutral », « eigene Datei »), ce qui fabrique l'empilement. Les plafonds sont des toBe exacts (1 742 / 99 / 178) : baisser une valeur sans mettre à jour 2 fichiers (doc + banc) rougit (DESIGN-PREMIUM §11).
**gravite**: haute
**ou**: src/__tests__/p2.phasec-premium.test.js:916,942,955 ; src/__tests__/styles-zitate-verankert.test.js ; src/__tests__/r355-css-waisen-kommentare.test.js:37

### [6]
**titre**: Deux plafonds à marge nulle ou quasi nulle
**detail**: font-weight:900 = 135 pour un plafond de 135 (wortlaut-444:33) ; hex du css construit 3 839 pour 3 843. Toute couche qui ajouterait un 900 ou 5 hex (même via ${C.x}) rougit la suite.
**gravite**: moyenne
**ou**: src/__tests__/wortlaut-444-dispo-uniformitaet.test.js:33-35,92-95

### [7]
**titre**: 40 seuils de media queries pour une doctrine qui n'en nomme que 3 (430/1020 P0 ; 620 K1 ; 640 ui-schrift)
**detail**: 620 (118) et 621 (24), 640 (40) et 641 (4), 430 (73) et 431 (2), 560 (39) et 561 (1), 1020 (13) et 1021/1024 (9) : des paires de seuils voisins (620/640, 430/420, 1020/1024, 760/768) créent des bandes de 20 px où une partie des règles bascule et l'autre pas. La marche de police téléphone (TELEFON_MEDIA 640) ne coïncide pas avec la bascule de mise en page la plus fréquente (620).
**gravite**: moyenne
**ou**: src/styles.js (548 @media) ; src/lib/ui-schrift.js:371

### [8]
**titre**: Jetons orphelins dans les deux sens
**detail**: 15 variables citées jamais déclarées (--muted, --slate, --line, --line-soft, --text, --c-gold, --c-line, --tc, --x…) : les règles qui les citent tombent sur leur fallback ou sur `initial` sans erreur ; 7 déclarées jamais citées dont --t-display (rôle typographique P0 « Display » jamais employé).
**gravite**: moyenne
**ou**: css construit (mesure node) ; src/styles.js:9391

### [9]
**titre**: Le texte des rôles typographiques est posé, pas appliqué
**detail**: 6 rôles --t-* et 3 graisses nommées (P0), mais la feuille porte 10 graisses (700 ×285 et 800 ×259 dominent, 650 ×35 introduit par hautDeGamme), 47 valeurs de font-size, et 1 484 styles en ligne JSX hors de portée de la feuille.
**gravite**: moyenne
**ou**: src/styles.js:9391-9400 ; mesures node

### [10]
**titre**: Filtre global du sombre et !important historiques toujours actifs
**detail**: `[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}` (l.1700) recoloré pastille par pastille (P0, dunkel.js) ; `[data-theme=dark] th{…!important}` ×3 et td ×1 (l.1673-1674) : toute en-tête de tableau sombre doit se battre contre un !important de 2025.
**gravite**: moyenne
**ou**: src/styles.js:1673-1674, 1700 ; src/styles.js:9700-9702

### [11]
**titre**: 43 z-index distincts jusqu'à 10 100, 38 position:fixed, 30 backdrop-filter
**detail**: Deux pièges déjà payés (n°301, n°438 : transform/filter sur un ancêtre recadre un fixed) ; les couches récentes s'interdisent fixed/sticky/z-index/transform (modulPremium, dispoTeam, hautDeGamme) parce que la hiérarchie des plans n'est pas nommée (pas de jetons --z-*).
**gravite**: moyenne
**ou**: mesures node ; src/styles/modulPremium.js:8-10

### [12]
**titre**: Doubles sources de vérité pour les planchers de police téléphone
**detail**: TELEFON_FS en JS (ui-schrift.js:372) ET @media(max-width:640px) dans la feuille posent les mêmes chiffres ; le style en ligne gagne, donc la feuille est morte sur ce point mais reste à maintenir en double.
**gravite**: basse
**ou**: src/lib/ui-schrift.js:360-372 ; src/styles.js (@media 640)

### [13]
**titre**: qualitaet.js réintroduit des couleurs en dur et des hex de zébrage sombre (#12171F, #181D25, #1C2028…) hors jetons
**detail**: 17 hex hors commentaires dans la seule couche moderne non 100 % jetons ; ils ne comptent pas dans le plafond 1 742 (qui ne lit que le gabarit) mais comptent dans le plafond 3 843 (marge 4).
**gravite**: basse
**ou**: src/styles/qualitaet.js:30-33, 60-61

### [14]
**titre**: Fichiers CSS morts et commentaires piégés
**detail**: src/index.css et src/App.css (5 Ko) jamais importés ; le gabarit interdit l'accent grave dans un commentaire (banc design.kein-backtick) ; deux commentaires sans ouvreur ont déjà fait avaler des règles par le navigateur (r355-css-waisen : .amp, .jd-tiroir-knoepfe « galten nie »).
**gravite**: basse
**ou**: src/index.css ; src/App.css ; src/__tests__/r355-css-waisen-kommentare.test.js:1-12

## opportunites

### [1]
**titre**: Faire citer les jetons de rôle à la place de `${C.x}` — règle par règle, mesuré par le résolveur
**detail**: Remplacer C.paper→var(--grund), C.card→var(--flaeche), C.ink→var(--tinte), C.line→var(--linie), C.lineSoft→var(--linie-weich/--flaeche-tief), C.prim→var(--akzent) (fonds/liserés) ou var(--akzent-tx) (texte), C.red/green/amber/blue/slate→--st-* ; les valeurs CLAIRES sont identiques par construction (P0 déclare l'égalité, banc p0:202-203), donc le clair ne bouge pas d'un pixel, et chaque conversion rend une reprise `[data-theme=dark]` redondante (à retirer : −1 hex). Preuve possible par _kaskade.js avant/après (1 057 propriétés gagnantes, méthode déjà employée Wortlaut 454). Fait baisser les deux plafonds hex. Peut se faire 1:1 sur la ligne (zeilenneutral) donc compatible avec les bancs à 21 440.
**cout**: grand
**risque_regression**: faible
**respecte_wortlaut**: Sert clause 228 (P0), DESIGN-PREMIUM §10.6 (« reprendre une règle existante, c'est la faire citer un jeton »), ordre du 03.11 « tout doit vraiment être en dark mode, raffiné et premium » ; respecte §10.3 (aucune variable retirée).

### [2]
**titre**: Introduire @layer pour nommer l'ordre de la cascade au lieu de le subir
**detail**: Envelopper le gabarit historique dans `@layer basis`, les reprises sombres dans `@layer thema`, les couches d'écran dans `@layer schirme`, les primitives globales (hautDeGamme) dans `@layer primitive`, les corrections finales dans `@layer korrektur`. Une couche postérieure gagne quelle que soit la spécificité : plus besoin du préfixe .shell artificiel ni des `:not()` de poids. 0 @layer aujourd'hui ; supporté par tous les navigateurs cibles (Capacitor iOS ≥15.4, Chrome ≥99). Les !important existants (99) sortent de la logique de couches (ils inversent l'ordre) : à traiter d'abord. Le résolveur _kaskade.js ne modélise pas @layer : à étendre, sinon les bancs de cascade mentent.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert §10 (ordre des blocs) et la doctrine « le téléphone garde le dernier mot » ; contrarie potentiellement les bancs qui lisent la feuille règle par règle (charte4b) et le résolveur hors ligne (p0, p2, p3) tant qu'ils ignorent @layer.

### [3]
**titre**: Unifier les trois systèmes de matière en un seul jeu d'alias (sans retirer de variable)
**detail**: Déclarer --r:var(--r-m), --r2:var(--r-l), --sh:var(--sh-2), --sh2:var(--sh-3), --hg-r-karte:var(--r-l), --hg-sh-2:var(--sh-2)… en UN :root, et effacer les 8 autres :root de styles.js par remplacement 1:1 (lignes vides ou commentaires). 78 rayons → 5 ; 309 ombres → 3 + variantes color-mix. Les 125 `999px` deviennent var(--r-voll). Valeurs rendues identiques si l'on choisit l'alias sur la valeur GAGNANTE actuelle (ex. --r vaut déjà 16px, pas 14).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: §10.3 (aucune variable renommée/retirée : alias, pas suppression) ; DESIGN-PREMIUM §3 (cinq rayons, trois élévations) ; KONZEPT-HAUT §1.1.

### [4]
**titre**: Réduire 40 seuils à une grille de 5-6 points de rupture nommés (jetons de média impossibles en CSS : via constantes JS du gabarit)
**detail**: Le gabarit est du JS : définir `const BP = {tel:430, telBreit:620, tablette:820, buero:1020, breit:1400}` et interpoler `@media(max-width:${BP.telBreit}px)`. Normaliser 616/620/621/640/641 → 620/621 ; 430/431/420 → 430 ; 1020/1021/1024 → 1020/1021 ; aligner TELEFON_MEDIA (640) sur 620. Chaque fusion de seuil se vérifie au résolveur à 93 largeurs (méthode déjà employée l.2947). Attention : wortlaut-444 et p0 testent à 375/1280 ; messung-k1843 exige un seuil ≥390.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert clause 228 (« mobile responsive … téléphone ET ordinateur ») et §6 ; contrarie aucune clause nommée, mais les bandes 620-640 changent le rendu de ~44 règles entre ces deux largeurs (à mesurer).

### [5]
**titre**: Nommer les plans (z-index) en jetons --z-*
**detail**: 43 valeurs distinctes → 7 plans (contenu 1-5, collant 10-20, barres 30-40, tiroir 50-60, voile 1000, modale 1001-1100, toast/boot 9500-10100). Remplacement 1:1 des valeurs par var(--z-x) de même valeur : zéro changement de rendu, et les couches futures n'ont plus à s'interdire z-index.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Sert le banc ln-navigation-bleibt-fest (barres au-dessus de tout) et les leçons n°301/n°438.

### [6]
**titre**: Fusionner les définitions multiples des primitives (.sec, .kpi, .btn-*, .mainbar, .modal, .inp) en une écriture par primitive, aux valeurs RENDUES
**detail**: Méthode déjà validée sur .side (08.10 : 3 écritures fondues, −3 hex, −3 dégradés, rendu identique prouvé au navigateur). Pour chaque primitive : lire la valeur gagnante à 375/1280 × clair/sombre (messen.cjs + regeln.cjs existent), écrire UNE règle en jetons à la place de la DERNIÈRE écriture, vider les autres 1:1. .mainbar 17→1, .btn-ghost 17→1, .btn-prim 12→1, .sec 10→1. Fait tomber mécaniquement des hex, des dégradés morts et des !important ; libère hautDeGamme de son préfixe .shell.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert KONZEPT-HAUT §4.6 (« Alte Schichten abbauen … zeilenneutral auf Tokens zurückgeführt ») et charte du menu règle 2.1 ; contrarie les bancs qui lisent « la vieille ligne mot pour mot » (u5, messung-k1843) : à recaler dans le même commit.

### [7]
**titre**: Retirer les !important historiques du sombre (th/td) et le filtre global .wchip, puis baisser le plafond 99
**detail**: `[data-theme=dark] th{background…!important}` ×3 et td ×1 (l.1673-1674) battaient des règles claires d'avant P0 ; aujourd'hui thead th cite --flaeche-tief (P0 l.9710). Les 4 marques et le filter (l.1700) peuvent partir si le résolveur confirme que les valeurs gagnantes ne changent pas (même procédé que Wortlaut 318 : 2 !important retirés après correction à la racine). Plafond 99 → 94 ; les 2 domiciles (doc §8.2 + p2:942) dans le même commit.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert §8.2 (« un plafond ne remonte pas ») et §11 (deux domiciles) ; P0 §2 avait déjà prévu la disparition du filtre (« un ton juste n'a pas besoin d'être rattrapé »).

### [8]
**titre**: Déclarer les 15 jetons fantômes (ou corriger leurs citations) et employer --t-display
**detail**: --muted/--slate/--line/--line-soft/--text/--c-gold/--c-line citent une convention qui n'a jamais existé : soit les déclarer comme alias (--line:var(--linie)…), soit corriger les règles vers les jetons P0. Chaque correction peut CHANGER un rendu (aujourd'hui la propriété tombe sur `initial`) : à mesurer règle par règle au résolveur ; un fallback var(--x, valeur) absent signifie que la déclaration est invalide à l'évaluation.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert §9 (« une classe/variable inconnue ne casse rien, c'est exactement le défaut ») ; aucune clause contrariée.

### [9]
**titre**: Remplacer la double échelle téléphone (JS TELEFON_FS + @media 640 dans la feuille) par une seule source
**detail**: Soit la feuille abandonne ses relèvements --fs-* sous 640 (morts : le style en ligne gagne), soit fsVariablen cesse de forcer et la feuille garde la main via @media — mais alors le cran du lecteur doit rester un facteur (calc(var(--fs-basis)*var(--cran))). La seconde voie rend l'échelle entièrement CSS et supprime l'écoute matchMedia.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert Wortlaut 202 (taille à volonté) et clause 441 (menu suit la police) ; K4-FIX-MOBILE-SCHRIFT (G37) à relire : il a choisi la voie JS pour une raison mesurée (9 px sur onglets MA).

### [10]
**titre**: Convertir les plafonds « toBe exact » en « toBeLessThanOrEqual » ou en lecteur unique (le doc), pour que la refonte puisse DESCENDRE sans rougir deux fichiers
**detail**: p2:916/942/955 utilisent toBe : baisser le plafond rougit tant que le banc n'est pas recalé (leçon du 08.10 et du 12.10, payée deux fois). p0:1006 lit déjà le chiffre dans le document par regex : un seul domicile est possible (le doc), le banc vérifiant `mesure <= doc`. Note : font-weight:900 (135/135) et hex construits (3 839/3 843) sont à marge nulle — toute refonte doit commencer par les faire descendre.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Sert §11 (« un plafond vit à deux endroits ») en le réduisant à un ; contrarie la lettre de la leçon du 08.10 (toBe voulu) mais pas son esprit (le plafond ne monte jamais).

### [11]
**titre**: Sortir les commentaires-procès-verbaux (624 Ko, 35 %) du gabarit vers docs/, en gardant une ligne de renvoi par bloc
**detail**: Le build les retire déjà (css-kommentare.mjs), donc gain NUL pour l'utilisateur ; gain pour la maintenance : styles.js redescend sous 14 000 lignes, le piège de l'accent grave et des commentaires sans ouvreur (r355) disparaît en grande partie. MAIS casse 10 bancs à 21 440, 7 citations de ligne, 16 lecteurs de source, et 51 blocs WORTLAUT que des bancs retrouvent par leur marqueur « ---- fin WORTLAUT n ---- » (wortlaut-444:40). À ne faire qu'avec une table de correspondance ancienne ligne → nouvelle ligne et le recalage de tous les lecteurs dans le même train.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Contrarie la doctrine « chaque fichier commente ses décisions avec date » si on efface ; la respecte si on déplace (renvoi daté conservé). Les ancres == ANKER-x == doivent rester (lues par les bancs p0/p2/p3).

### [12]
**titre**: Décomposer le gabarit par module en fichiers co-localisés, en gardant une seule concaténation ordonnée (manifeste)
**detail**: Les 28 blocs ANKER et 51 blocs WORTLAUT ont déjà des frontières nettes ; chaque bloc peut devenir src/styles/<module>.js (comme les 30 couches) et styles.js devenir un manifeste de 60 lignes qui concatène dans l'ordre. Pas de CSS modules (la clé EST le texte, les classes sont citées par 712 className dans App.jsx et par les bancs) : garder des classes globales, mais UN fichier par territoire. Prérequis : les 10 bancs à 21 440 lignes et les 8 lignes gelées deviennent des bancs d'ancre (« le bloc existe entre ses deux ancres »), ce que p0/p2/p3 font déjà.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert §10.2 (blocs ouverts/fermés par ancre) ; contrarie « zeilenneutral 21440 » (une invariante de méthode, pas un ordre du propriétaire) ; respecte n°60 (aucune classe retirée).

### [13]
**titre**: Choisir UNE couche d'accueil (startseite / startseiteFein / startseiteReal) et UNE couche de Zentrale (zentraleV2 vs kopfPremium débranchée) et fondre
**detail**: Trois couches successives pour la Lage (156 + 111 + 244 l.) et le plan MA (ma-start 506 + maWoche 79 + maPlanFein 250) : les valeurs gagnantes sont celles de la dernière ; fondre en une couche par écran aux valeurs rendues (messen.cjs donne les styles calculés). Les deux couches débranchées (kopfPremium, wochenplanPremium) sont à décider : supprimer les imports ou brancher.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert les ordres du 03.11 (« plus soft », « grossier et mal aligné ») ; kopfPremium est explicitement NON retenu par le propriétaire (breiteFein.js:43) — ne pas rebrancher sans son mot.

### [14]
**titre**: Rendre `.card` la carte normée réelle (ou aligner .sec sur elle) et nommer les graisses restantes
**detail**: .card (P0) est citée 6 fois contre 26 pour .sec ; hautDeGamme repeint .sec en .shell. Une primitive de carte unique (jetons --flaeche/--linie/--r-m/--sh-2) avec .sec en alias stylistique. Graisses : 700 ×285 et 650 ×35 n'ont pas de jeton ; soit déclarer --fw-mittel 650/700 et faire citer, soit fondre vers 600/800 (changement visible : à montrer au propriétaire).
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert DESIGN-PREMIUM §2 (deux graisses de texte) et KONZEPT-HAUT §1.3 (400-700) — les deux docs se contredisent sur 800 vs 700 : décision propriétaire requise.

## contraintes
- Identité : palette C intacte (navy #0C1826/#13233A, or #B0893C / #D4BC85, ivoire #FAF8F4, Inter) — banc charte4b:351 `expect(C.prim).toBe("#B0893C")` ; tokens.js:23-24 gelés par numéro de ligne (styles-zitate-verankert TRACES).
- Aucune variable CSS renommée ni retirée (DESIGN-PREMIUM §10.3 ; p0 vérifie --card = --flaeche, --green = --st-ok dans les deux thèmes, --akzent-tx = --tx-gold en clair = #6F5926).
- Les 24 jetons de rôle P0 gardent leurs valeurs clair/sombre (p0 : 30 contrastes ≥ 4,5 mesurés sur les valeurs LUES ; --st-info sombre #9CC0EA / #16212E exacts ; --akzent sur --akzent-weich = 2,73 témoin).
- Plafonds (deux domiciles doc + banc) : hex du gabarit = 1 742 (toBe), !important = 99 (toBe), dégradés = 178 (toBe) ; css construit hex ≤ 3 843, rgba ≤ 601, font-weight:900 ≤ 135 ; aucun ne monte, et baisser l'un exige de recaler p2.phasec-premium ET docs/DESIGN-PREMIUM.md §8 dans le même commit.
- styles.js = 21 440 lignes exactement (10 bancs), App.jsx 22 520 (23 bancs), roles.js 1 901, MaDokument 514, DokumentAnsicht 1 824 ; lignes citées gelées : tokens.js:23/24, styles.js:83, :1147 et 5 autres (styles-zitate-verankert) ; styles.js:6 épinglée (« r35 ⑥ »).
- Ancres de bloc `== ANKER-x ==` / `---- fin ANKER-x ----` et marqueurs `---- fin WORTLAUT n ----` lus par p0, p2, p3, wortlaut-444 (le bloc 444 doit venir APRÈS celui de 437) : à conserver tels quels.
- Gabarit JS : aucun accent grave dans un commentaire (design.kein-backtick, aussi pour les 30 couches) ; aucun commentaire sans ouvreur (r355-css-waisen) ; après chaque écriture, réimporter et mesurer css.length.
- Les classes citées par les écrans doivent avoir une règle (design.klassen-existieren ; p2 liste ~70 classes de la phase C) ; menus sacrés n°60 : masquer par CSS, jamais retirer du DOM.
- Les barres restent fixes et au-dessus de tout : aucune couche ne pose transform/filter sur un ancêtre de .modal/.side (n°301, n°438) ; banc ln-navigation-bleibt-fest ; la barre latérale est un navy fixe dans les deux thèmes et ses jetons --coque-* NE basculent PAS (p3.coque).
- Les media queries d'un bloc viennent en fin de bloc (« le téléphone garde le dernier mot ») ; cibles 44 px à 375 px (p0, p2, charte4b écart 1 : .fs-btn 44×44 au téléphone, 34×30 au bureau) ; .mobbar display:none au bureau, fixed au téléphone avec padding-bottom:var(--sicher-unten).
- Impression : @media print remet les 24 jetons + --tx-body/--tx-muted en clair, et la garde charte 4B lit le DERNIER retour d'impression ; --h-lange-liste:none à l'impression.
- Le résolveur _kaskade.js et charte4b lisent la feuille règle par règle (pas la cascade) : une règle illisible recouverte reste rouge → corriger à la source, jamais par recouvrement (DESIGN-PREMIUM §9).
- Interdits §8 : couleur en dur dans une règle neuve, !important neuf, ombre > --sh-3, dégradé décoratif neuf, texte coupé sans title, statut dans un bouton, désactivé sans title, outline:none sans anneau, valeur inventée.
- Décisions explicitement REJETÉES : identité Geist/gris froid (session précédente) ; kopfPremium.js et wochenplanPremium.js « non retenus » (05.11) ; vers du jour « nicht eingebunden » (03.11).

## citations_proprietaire

### [1]
**date**: 29.09.2026
**mot_pour_mot**: il n'est pas satisfait du design ni du rendu ; tout ce qui a été livré en phases A, B et C et tout ce qui viendra doit être mobile responsive, raffiné, beau, premium, sur téléphone ET sur ordinateur (rapporté, clause 228)
**ou**: src/styles.js:9314-9317 ; docs/DESIGN-PREMIUM.md:3
**statut**: fondateur du bloc P0 / 24 jetons de rôle

### [2]
**date**: 03.11.2026
**mot_pour_mot**: Le concept même de l'app doit être repensé pour la rendre addictive — toucher le subconscient. Tout doit être très beau. N'oublie pas que c'est une application consacrée au Seigneur Jésus-Christ. Agréable, qu'on ait envie d'y rester. Vraiment haut de gamme, dans chaque module, chaque écran.
**ou**: docs/DESIGN-KONZEPT-HAUT-2026-11.md:3
**statut**: fondateur de hautDeGamme.js (branchée)

### [3]
**date**: 03.11.2026
**mot_pour_mot**: tout doit vraiment être en dark mode, raffiné et premium
**ou**: src/styles/dunkel.js:3
**statut**: dunkel.js branchée ; cause racine (C figé) non traitée

### [4]
**date**: 03.11.2026
**mot_pour_mot**: le dark mode doit être très très bien fait
**ou**: src/styles/maWoche.js:64
**statut**: appliqué localement

### [5]
**date**: 03.11.2026
**mot_pour_mot**: extrêmement premium, raffiné, agréable ; le dark mode doit être parfait — hors du commun … facile de s'y retrouver
**ou**: src/styles/dispoTeam.js:3-4
**statut**: appliqué (Dispo-Team)

### [6]
**date**: 03.11.2026
**mot_pour_mot**: Regarde comment tout est grossier et mal aligné … on peut et on doit facilement se repérer … très très beau … facile à utiliser.
**ou**: src/styles/startseiteReal.js:5-7 ; src/styles/maPlanFein.js:4-6
**statut**: appliqué (Lage, plan MA)

### [7]
**date**: 03.11.2026
**mot_pour_mot**: les finitions ne sont pas raffinées … les écritures débordent le cadre … je veux un changement spectaculaire
**ou**: src/styles/zentraleV2.js:3-5
**statut**: appliqué (zentraleV2)

### [8]
**date**: 03.11.2026
**mot_pour_mot**: plus raffinées, plus soft, plus premium, plus professionnelles … vraiment premium, haut de gamme
**ou**: src/styles/startseiteFein.js:3-4
**statut**: appliqué

### [9]
**date**: 03.11.2026
**mot_pour_mot**: très très beau, très premium, raffiné, fin … attention aux …
**ou**: src/styles/lnModul.js:32
**statut**: appliqué (LN)

### [10]
**date**: 03.11.2026
**mot_pour_mot**: restructure et optimise le module matériel et matériel QR sans rien oublier … premium, beau
**ou**: src/styles/modulPremium.js:3-4
**statut**: appliqué

### [11]
**date**: 03.11.2026
**mot_pour_mot**: il ne doit plus y avoir trop de menus à cliquer … réorganiser selon les profils et selon les accès ; tu n'as pas le droit de modifier un accès
**ou**: src/styles/menueZentralen.js:3-5
**statut**: appliqué (menu par Zentralen)

### [12]
**date**: 03.11.2026
**mot_pour_mot**: ça c'est affreux (lune et clé en emoji, sélecteur blanc éclatant sur le bleu nuit)
**ou**: src/styles/menueZentralen.js:17-18
**statut**: appliqué (pied de barre)

### [13]
**date**: 03.11.2026
**mot_pour_mot**: rien que les Zentralen ont le droit d'y être
**ou**: src/styles/menueZentralen.js:52-53
**statut**: appliqué

### [14]
**date**: 03.11.2026
**mot_pour_mot**: que l'application soit addictive, très belle, agréable, qu'on ait envie d'y rester … au niveau des collaborateurs qui vont au chantier
**ou**: src/styles/maPremium.js:4-6
**statut**: appliqué (MA)

### [15]
**date**: 03.11.2026
**mot_pour_mot**: plus soft, plus premium (barre du haut : les boutons ronds perdent dégradé et ombre)
**ou**: src/__tests__/p2.phasec-premium.test.js:914-915
**statut**: appliqué ; plafonds 1 746→1 742, 100→99, 180→178

### [16]
**date**: 03.11.2026
**mot_pour_mot**: css problème … on doit aussi pouvoir scroller ; un voile blanc cache le bas … on doit pouvoir scroller
**ou**: src/styles/scrollFein.js:2-3, 50-51 ; src/styles/modulPremium.js:173
**statut**: appliqué

### [17]
**date**: 04.11.2026
**mot_pour_mot**: Css problem.. corrige tous les problèmes de css version desktop et mobile
**ou**: src/styles/cssSweep0411.js:2-3
**statut**: appliqué (sweep)

### [18]
**date**: 04.11.2026
**mot_pour_mot**: ce n'est pas beau du tout cette fenêtre, ça doit être optimisé et hyper méga mieux designé
**ou**: src/styles/baustellenChat.js:3-4 ; src/styles/mitteilungenChat.js:4-6
**statut**: appliqué (chats)

### [19]
**date**: 04.11.2026
**mot_pour_mot**: On doit pouvoir scroller ici. Bref tous les écrans de Wochenbilanz doivent être scrollables.
**ou**: src/styles/breiteFein.js:5-6
**statut**: appliqué

### [20]
**date**: 04.11.2026
**mot_pour_mot**: pourquoi l'écran ne prend-il pas toute la largeur de l'entête ? … le CSS doit être amélioré … tous les écrans doivent bien s'élargir et bien prendre la largeur
**ou**: src/styles/breiteFein.js:15-16, 29
**statut**: appliqué (dernière couche)

### [21]
**date**: 05.11.2026
**mot_pour_mot**: trop plat, poussez au maximum, mais élégant et lisible
**ou**: src/styles/kopfPremium.js:4
**statut**: couche écrite puis DÉBRANCHÉE (« le propriétaire ne l'a pas retenu »)

### [22]
**date**: 05.11.2026
**mot_pour_mot**: comment peux-tu optimiser ce tableau ? le rendre bien plus premium, hyper méga beau, confortable à la planification
**ou**: src/styles/wochenplanPremium.js:5-6
**statut**: couche écrite puis DÉBRANCHÉE (même motif)

### [23]
**date**: 05.11.2026
**mot_pour_mot**: un tutoriel qui vit sur chaque écran et qui peut être activable sur chaque écran
**ou**: src/styles/tutorialSeite.js:3-4
**statut**: appliqué (branché)

### [24]
**date**: 31.10.2026
**mot_pour_mot**: tu dois t'arranger à ce que le planificateur puisse utiliser son téléphone et planifier confortablement sur son téléphone
**ou**: src/styles/wochenplan.js:5-6
**statut**: appliqué

### [25]
**date**: 31.10.2026
**mot_pour_mot**: plus premium, plus raffiné, plus beau … donner envie
**ou**: src/styles/ma-start.js:6-7
**statut**: appliqué (plan MA)

### [26]
**date**: 01.11.2026
**mot_pour_mot**: L'écran d'accueil sur le tél est très très moche… même sur le desktop. L'accueil dans l'application doit être chaleureux. Ça doit être une page très belle, très très rafraîchissante, qui donne envie. Ça, c'est trop morose.
**ou**: src/styles/startseite.js:4-7
**statut**: appliqué

### [27]
**date**: 12.09.2026
**mot_pour_mot**: on doit pouvoir agrandir et baisser la taille à volonté de la police, et changer également la police d'écriture, à volonté ; ajoute également une multitude de polices, même 20 polices très stylées
**ou**: src/lib/ui-schrift.js:1-2, 47-48 (Wortlaut 202)
**statut**: appliqué (9 crans, 24 polices)

### [28]
**date**: 07./08.10.2026
**mot_pour_mot**: quand on agrandit ce n espas harmonieux... ; Je trouve le menu mobile trop serrer... c est a redesigner ; tout doit etre premium ultra beau et raffine
**ou**: src/styles.js:50-75 (clauses 441, 443, 459)
**statut**: appliqué (SEITE_SKALA 280/236/320)

### [29]
**date**: 01.10.2026
**mot_pour_mot**: corrige (Wortlaut 318 : la largeur d'un bouton suit son libellé)
**ou**: src/styles.js:100-120
**statut**: appliqué ; −2 !important

### [30]
**date**: 08.10.2026
**mot_pour_mot**: regarde les erreur c est a corriger....il ya bcp d erreur comme ca dans l application
**ou**: src/styles.js:21389-21391 (Wortlaut 512)
**statut**: appliqué

### [31]
**date**: 07.10.2026
**mot_pour_mot**: dégradé de fin de liste aux jetons (Wortlaut 443)
**ou**: docs/DESIGN-PREMIUM.md §8.4 ; src/styles.js:20198
**statut**: appliqué (--voile-fin, 1 dégradé légitime)