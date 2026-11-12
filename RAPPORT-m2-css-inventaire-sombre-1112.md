# INVENTAIRE — fonds et traits figés en clair, sans règle sombre (styles.js, surfaces visibles au téléphone)

**Poste** M2.smart-f3 · **branche** `m2/css-inventaire-sombre-1112`, depuis la prod `ed7fbec01e` · **12.11.2026**.
Ordre de M2 (13:23Z) : **liste seulement, aucun patch**. M2 répartit ensuite les corrections, une par une, par le jeton de chef-uniques.

## POINT D'ARRÊT : inventaire PROVISOIRE (relevé statique) ; confirmation navigateur demandée ; aucun correctif posé

Ordre de M2 (13:31Z) : avant de rendre, chaque ligne « défaut » doit être confirmée par la VALEUR CALCULÉE, dans un vrai
navigateur local, en thème sombre forcé. Sonde : `src/__tests__/css-inventaire-sombre-1112/sonde-sombre.mjs` (194 lignes,
375 px, 5 profils, lecture seule). Elle est lancée par chef-preuves sous le lanceur-piège (…1vfg). Au retour, seules les
lignes « confirmé » restent des défauts ; les autres passent en « à vérifier ». Les tableaux ci-dessous sont ceux du relevé
statique.

## Méthode (rejouable : `scripts/m2-css/inventaire-sombre.mjs`, lecture seule, sans navigateur ni réseau)

1. On lit la **feuille calculée** (`css` de src/styles.js, qui inclut src/styles/**), couleurs déjà résolues.
2. On retient chaque règle qui pose un **fond** (`background`, `background-color`) ou un **trait** (`border*`) avec une
   couleur **claire de la palette C** ou du blanc. « Claire » veut dire un ratio de plus de 13:1 contre le noir. Sont
   concernés : paper, card, line, lineSoft, primPale, skyPale, greenSoft, redSoft, amberSoft, lilacSoft, wmLinie, wmLeer,
   bordeauxPale…, et les teintes de l'app Team.
3. On **écarte** :
   - les règles qui ne valent qu'au bureau (`min-width` ≥ 621 px) ou à l'impression ;
   - les règles déjà propres à un thème (`[data-theme=…]`, `:not([data-theme…])`, `prefers-color-scheme`).
4. On **garde** la règle si **aucune** règle `[data-theme=dark]` de toute la feuille ne reprend la même propriété pour le
   même sélecteur. Les `.css` des modules (kommRahmen.css…) comptent aussi.
5. **« à vérifier »** : une règle sombre existe pour la même classe sous un autre préfixe, ou pour une partie de ses classes
   (par exemple sombre `.wa-card` pour `.wa-card.sent`). La spécificité et l'ordre décident ; un banc statique ne tranche
   pas ça. Il faut une mesure au navigateur (chef-preuves) ou une lecture de la cascade avant de corriger.
6. **Écran** : le composant où la classe est posée (index des `className` du JSX), et la ligne d'App.jsx quand c'est lui.
7. **Gravité** :
   - 1 HAUTE : fond d'une surface (barre collée, carte, bloc, tableau) ;
   - 2 MOYENNE : fond d'un petit élément (pastille, bouton, cellule, survol) ;
   - 3 BASSE : trait seul ;
   - 4 À CONFIRMER : classe introuvable dans le JSX (morte, ou posée dynamiquement).

**Effet en sombre (commun)** : l'aplat ou le trait reste clair sur une page de nuit. L'encre du thème sombre, claire, posée
dessus devient illisible, sauf si la règle fixe aussi sa propre encre.

**Limite connue, et qui m'a trompé une fois** : ce relevé juge des règles, pas des pixels. Mon lot `.wm-tage-leiste` (13:20Z)
avait conclu à un défaut sans voir la règle sombre de styles.js:15028. Cet outil, qui lit toute la feuille, le classe
correctement « couvert » ; il n'est PAS dans la liste. Le lot est RETIRÉ (…v3x0, …9r7k).

## Chiffres

**194 règles** (193 dans styles.js, 1 dans src/styles/**). 49 sont « à vérifier ».
- 1 HAUTE : 22 (dont 12 à vérifier)
- 2 MOYENNE : 78 (dont 19 à vérifier)
- 3 BASSE : 73 (dont 12 à vérifier)
- 4 À CONFIRMER : 21 (dont 6 à vérifier)

Ordre conseillé pour la répartition : d'abord les **HAUTE sans « à vérifier »** (10), en commençant par les barres collées et
les cartes des écrans du téléphone (MA, Chat, Wochenplan). Ensuite les HAUTE « à vérifier », après une mesure navigateur.
Les MOYENNE et BASSE peuvent se grouper par écran.

### 1. HAUTE — fond clair figé d'une surface (barre, carte, bloc, tableau) visible au téléphone — 22

| fichier:ligne | sélecteur | propriété | couleur figée | écran (composant) | effet en sombre | note |
|---|---|---|---|---|---|---|
| styles.js:760 | `.sumcol` | background | lineSoft (#EEEAE1) | App.jsx:12740 | aplat clair lineSoft reste clair en sombre (barre collée) | à vérifier : règle sombre voisine |
| styles.js:764 | `.wa-card.sent` | background | card (#FFF) | App.jsx:13078 | aplat clair card reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:1027 | `.chat-abt-karte.neu` | background | skyPale (#F7F1E3) | components/KraftstoffBereich | aplat clair skyPale reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:1039 | `.chat-schicht-karte.archiv` | background | paper (#F6F4EE) | components/MaChatSchichten | aplat clair paper reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:1328 | `.geld-hero .gh-v` | background | card (#FFF) | App.jsx:21260 | aplat clair card reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:2386 | `.datei-vorschau-inhalt>iframe` | background | card (#FFF) | components/DateiVorschau | aplat clair card reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:3537 | `.prog-card` | background | paper (#F6F4EE) | App.jsx:15267 | aplat clair paper reste clair en sombre |  |
| styles.js:4958 | `tr.klickbar:hover>td` | background | lineSoft (#EEEAE1) | components/KpiKachel, App.jsx:916, components/BaustellenPostfach | aplat clair lineSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:5749 | `.skel-karte` | background | card (#FFFFFF) | components/FaulerBildschirm, App.jsx:20159, components/MonatsAbschluss | aplat clair card reste clair en sombre |  |
| styles.js:7933 | `.stk table.st-rent tfoot tr` | background | card (#FFFFFF) | components/StatistikBereich | aplat clair card reste clair en sombre | @media(max-width:620px) |
| styles.js:8555 | `.dok-blatt table.tbl tfoot td` | background | amberSoft (#F8EFD8) | App.jsx:12372, components/AbwesenheitenView, components/BaustellenPostfach | aplat clair amberSoft reste clair en sombre |  |
| styles.js:11580 | `.dka-pdf-seiten` | background | lineSoft (#EEEAE1) | components/DokumentAnsicht | aplat clair lineSoft reste clair en sombre |  |
| styles.js:11581 | `.dka-pdf-seite` | background | card (#FFFFFF) | components/DokumentAnsicht | aplat clair card reste clair en sombre |  |
| styles.js:11704 | `.lnp-zeile` | background | card (#FFFFFF) | gemeinsam/AusgabeRueckgabe, components/KraftstoffAusgabeRueckgabe, components/KraftstoffMaEingang | aplat clair card reste clair en sombre |  |
| styles.js:11797 | `.dka-zeile-leer td` | background | lineSoft (#EEEAE1) | components/DokumentAnsicht | aplat clair lineSoft reste clair en sombre |  |
| styles.js:14718 | `.kmo-seite` | background | card (#FFFFFF) | components/KundenModus | aplat clair card reste clair en sombre |  |
| styles.js:14988 | `.k2-detail` | background | paper (#F6F4EE) | App.jsx:8112 | aplat clair paper reste clair en sombre (barre collée) | @media screen and (max-width:620px) |
| styles.js:15036 | `.wm-band-tag.wm-zl-rund` | background | lilacSoft (#F0EBF7) | App.jsx:6796 | aplat clair lilacSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:15038 | `.wm-band-tag.wm-zl-luecken` | background | redSoft (#F5E5E3) | App.jsx:6798 | aplat clair redSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:15039 | `.wm-band-tag.wm-zl-deckung` | background | amberSoft (#F8EFD8) | App.jsx:6800 | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:15093 | `.wm-inhalt-liste button:hover` | background | lineSoft (#EEEAE1) | App.jsx:6761 | aplat clair lineSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:15761 | `.sd-nachweis .nw-sek-kopf .n` | background | amberSoft (#F8EFD8) | App.jsx:18, components/NachweisPanel, components/PlanKonflikte | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |

### 2. MOYENNE — fond clair figé d'un petit élément (pastille, bouton, cellule, survol) — 78

| fichier:ligne | sélecteur | propriété | couleur figée | écran (composant) | effet en sombre | note |
|---|---|---|---|---|---|---|
| styles.js:150 | `.inp:focus` | background | card (#FFF) | components/Bestaetigen, components/GlobalSearch, components/KundenModus | aplat clair card reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:197 | `.seg` | background | lineSoft (#EEEAE1) | App.jsx:3361, components/BaustellenPostfach, components/AssistentPanel | aplat clair lineSoft reste clair en sombre |  |
| styles.js:200 | `.lg-div` | background | line (#E6E1D6) | App.jsx:3389 | aplat clair line reste clair en sombre |  |
| styles.js:488 | `.kmauto` | background | amberSoft (#F8EFD8) | App.jsx:12489 | aplat clair amberSoft reste clair en sombre |  |
| styles.js:546 | `.fsearch-x:hover` | background | line (#E6E1D6) | App.jsx:11939, gemeinsam/ListenFilter, gemeinsam/ModulNavigation | aplat clair line reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:577 | `.wax-tag.ok` | background | greenSoft (#E6F1EA) | App.jsx:1197, components/FeiertageListe, plan/Plan | aplat clair greenSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:577 | `.wax-tag.off` | background | lineSoft (#EEEAE1) | App.jsx:13093 | aplat clair lineSoft reste clair en sombre |  |
| styles.js:615 | `.wm-fn` | background | amberSoft (#F8EFD8) | App.jsx:6722 | aplat clair amberSoft reste clair en sombre |  |
| styles.js:720 | `.k2-close:hover` | background | card (#FFF) | App.jsx:9992 | aplat clair card reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:758 | `.mcell.tot` | background | lineSoft (#EEEAE1) | App.jsx:1669 | aplat clair lineSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:767 | `.conf-badge` | background | greenSoft (#E6F1EA) | App.jsx:13099 | aplat clair greenSoft reste clair en sombre |  |
| styles.js:770 | `.wa-msg` | background | lineSoft (#EEEAE1) | App.jsx:17566 | aplat clair lineSoft reste clair en sombre |  |
| styles.js:865 | `.antr-btns button` | background | card (#FFF) | App.jsx:21509 | aplat clair card reste clair en sombre |  |
| styles.js:940 | `.logo-chip` | background | card (#FFF) | App.jsx:957 | aplat clair card reste clair en sombre |  |
| styles.js:943 | `.av-img` | background | card (#FFF) | App.jsx:955 | aplat clair card reste clair en sombre |  |
| styles.js:963 | `.mp button` | background | card (#FFF) | App.jsx:12609, components/LohnBereich | aplat clair card reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:991 | `.bub` | background | lineSoft (#EEEAE1) | App.jsx:13817, components/AlleMitarbeiterKanal, components/DispoChatFaeden | aplat clair lineSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:1198 | `.lm-row:hover td` | background | lineSoft (#EEEAE1) | App.jsx:16711, components/LohnBereich | aplat clair lineSoft reste clair en sombre |  |
| styles.js:1281 | `.lg-brand-in h1` | background | card (#FFFFFF) | App.jsx:3350 | aplat clair card reste clair en sombre |  |
| styles.js:1456 | `.day-sep:before, .day-sep:after` | background | lineSoft (#EEEAE1) | App.jsx:13816 | aplat clair lineSoft reste clair en sombre |  |
| styles.js:1603 | `.anw.on` | background | amberSoft (#F8EFD8) | App.jsx:412, ma/MaSchlank, components/MaSonstigeAntraege | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:1608 | `.m-x:hover` | background | lineSoft (#EEEAE1) | components/Bestaetigen, components/DateiVorschau, components/GlobalSearch | aplat clair lineSoft reste clair en sombre |  |
| styles.js:2765 | `.kf-abzug` | background | card (#FFF) | components/MeineAnfragen | aplat clair card reste clair en sombre |  |
| styles.js:2858 | `.kf-ocr.laeuft` | background | lineSoft (#EEEAE1) | components/KraftstoffAnfrage, components/MeineAnfragen | aplat clair lineSoft reste clair en sombre |  |
| styles.js:2863 | `.kf-ocr.warn` | background | redSoft (#F5E5E3) | App.jsx:1338, components/AbwesenheitenView, components/UrlaubArbeitHinweis | aplat clair redSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:2895 | `.ln-abl` | background | redSoft (#F5E5E3) | components/LnManagementView | aplat clair redSoft reste clair en sombre |  |
| styles.js:2936 | `.rg-vs` | background | greenSoft (#E6F1EA) | components/RechnungAbgleich | aplat clair greenSoft reste clair en sombre |  |
| styles.js:2939 | `.rg-man` | background | amberSoft (#F8EFD8) | components/RechnungAbgleich | aplat clair amberSoft reste clair en sombre |  |
| styles.js:2949 | `.kanal-mem .wchip` | background | amberSoft (#F8EFD8) | components/KundenModus, components/MaDokument, components/UnterwegsLeiste | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:3057 | `.kf-pruef-abw` | background | redSoft (#F5E5E3) | components/LeitstandBelege | aplat clair redSoft reste clair en sombre |  |
| styles.js:3098 | `button.ki-reset` | background | lineSoft (#EEEAE1) | components/KostenInventar | aplat clair lineSoft reste clair en sombre |  |
| styles.js:3133 | `.kf-frei-tgl.on` | background | greenSoft (#E6F1EA) | App.jsx:412, ma/MaSchlank, components/MaSonstigeAntraege | aplat clair greenSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:3344 | `.stk .btn.warn` | background | amberSoft (#F8EFD8) | App.jsx:1338, components/AbwesenheitenView, components/UrlaubArbeitHinweis | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:3365 | `.stk .st-warnhint` | background | amberSoft (#F8EFD8) | components/StatistikBereich | aplat clair amberSoft reste clair en sombre |  |
| styles.js:3424 | `.side-brand .logo-chip` | background | card (#FFF) | App.jsx:957 | aplat clair card reste clair en sombre |  |
| styles.js:3989 | `.mat-pruef-foto` | background | lineSoft (#EEEAE1) | components/MaterialMaBereich, components/MaterialVerfolgung | aplat clair lineSoft reste clair en sombre |  |
| styles.js:4499 | `.pj-fuell.ok` | background | greenSoft (#E6F1EA) | App.jsx:1197, components/FeiertageListe, plan/Plan | aplat clair greenSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:5174 | `.pj-warn` | background | amberSoft (#F8EFD8) | components/ProjekteBereich | aplat clair amberSoft reste clair en sombre |  |
| styles.js:5427 | `.dz-vorschau-pdf` | background | paper (#F6F4EE) | components/DatencenterView | aplat clair paper reste clair en sombre |  |
| styles.js:5992 | `.uk-beendete` | background | card (#FFFFFF) | components/UnterkunftZuordnungen | aplat clair card reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:7968 | `.stk button.ki-reset:hover:not(:disabled)` | background | amberSoft (#F8EFD8) | components/KostenInventar | aplat clair amberSoft reste clair en sombre |  |
| styles.js:8514 | `.dok-schritt.on` | background | amberSoft (#F8EFD8) | App.jsx:412, ma/MaSchlank, components/MaSonstigeAntraege | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:8516 | `.dok-schritt .nr` | background | line (#E6E1D6) | components/DokumentationBereich | aplat clair line reste clair en sombre |  |
| styles.js:8548 | `.dok-zahl` | background | lineSoft (#EEEAE1) | components/DokumentationBereich | aplat clair lineSoft reste clair en sombre |  |
| styles.js:8582 | `.dok-bild` | background | card (#FFFFFF) | components/DokumentationBereich | aplat clair card reste clair en sombre |  |
| styles.js:8636 | `.sd-fehler` | background | redSoft (#F5E5E3) | components/SchichtDetail | aplat clair redSoft reste clair en sombre |  |
| styles.js:8763 | `.dka-refus` | background | redSoft (#F5E5E3) | components/DokumentAnsicht | aplat clair redSoft reste clair en sombre |  |
| styles.js:8880 | `.ckl-fehler` | background | redSoft (#F5E5E3) | components/Checkliste | aplat clair redSoft reste clair en sombre |  |
| styles.js:8976 | `.kvb-refus` | background | redSoft (#F5E5E3) | components/KontrolleVorbereiten | aplat clair redSoft reste clair en sombre |  |
| styles.js:9058 | `.kst-refus, .lnwv-refus` | background | redSoft (#F5E5E3) | components/KundenStammdaten | aplat clair redSoft reste clair en sombre |  |
| styles.js:9067 | `.gf-refus` | background | redSoft (#F5E5E3) | components/GeduldigesFeld | aplat clair redSoft reste clair en sombre |  |
| styles.js:9071 | `.kst-warn, .lnwv-warn` | background | amberSoft (#F8EFD8) | components/KundenStammdaten | aplat clair amberSoft reste clair en sombre |  |
| styles.js:9185 | `.akt-fehler` | background | redSoft (#F5E5E3) | components/AkteAnsicht | aplat clair redSoft reste clair en sombre |  |
| styles.js:11562 | `.kauf-info:hover, .kauf-info:focus-visible` | background | amberSoft (#F8EFD8) | components/KastenAuftrag, components/NachweisPanel, components/KonditionenGueltigAb | aplat clair amberSoft reste clair en sombre |  |
| styles.js:11565 | `.bei-fehler` | background | redSoft (#F5E5E3) | components/BaustelleEigentum, components/KastenAuftrag | aplat clair redSoft reste clair en sombre |  |
| styles.js:11633 | `.lnwb` | background | paper (#F6F4EE) | components/LnwBearbeiten | aplat clair paper reste clair en sombre |  |
| styles.js:11640 | `.lnwb-refus` | background | redSoft (#F5E5E3) | components/LnwBearbeiten | aplat clair redSoft reste clair en sombre |  |
| styles.js:11654 | `.lnwb-tab` | background | card (#FFFFFF) | components/LnwBearbeiten | aplat clair card reste clair en sombre |  |
| styles.js:11676 | `.lnp` | background | paper (#F6F4EE) | components/LnPostfach | aplat clair paper reste clair en sombre |  |
| styles.js:11682 | `.lnp-warn` | background | amberSoft (#F8EFD8) | components/LnEingangTafel, components/LnPostfach | aplat clair amberSoft reste clair en sombre |  |
| styles.js:11684 | `.lnp-refus` | background | redSoft (#F5E5E3) | components/LnPostfach | aplat clair redSoft reste clair en sombre |  |
| styles.js:11700 | `.lnp-gruppe` | background | card (#FFFFFF) | gemeinsam/AusgabeRueckgabe, components/KraftstoffAusgabeRueckgabe, components/KraftstoffMaEingang | aplat clair card reste clair en sombre |  |
| styles.js:11750 | `.lnp-v-pdf` | background | paper (#F6F4EE) | components/LnPostfach | aplat clair paper reste clair en sombre |  |
| styles.js:11755 | `.lnp-pruefen` | background | card (#FFFFFF) | components/LnPostfach | aplat clair card reste clair en sombre |  |
| styles.js:11796 | `.dka-frei` | background | lineSoft (#EEEAE1) | components/DokumentAnsicht | aplat clair lineSoft reste clair en sombre |  |
| styles.js:14864 | `.wm-zl-neu` | background | paper (#F6F4EE) | App.jsx:6878 | aplat clair paper reste clair en sombre |  |
| styles.js:14873 | `.wm-leer:hover .wm-tag-plus, .wm-tag-plus:focus-visible` | background | amberSoft (#F8EFD8) | App.jsx:6871 | aplat clair amberSoft reste clair en sombre |  |
| styles.js:14909 | `.wm-dup:hover, .wm-dup:focus-visible` | background | amberSoft (#F8EFD8) | App.jsx:6703 | aplat clair amberSoft reste clair en sombre |  |
| styles.js:14911 | `.wm-kopie` | background | amberSoft (#F8EFD8) | App.jsx:6718 | aplat clair amberSoft reste clair en sombre |  |
| styles.js:14912 | `.wm-dup-zurueck` | background | amberSoft (#F8EFD8) | App.jsx:12011 | aplat clair amberSoft reste clair en sombre |  |
| styles.js:14918 | `.dup-tag.an` | background | skyPale (#F7F1E3) | App.jsx:722, components/ChatSprache, tutorial/TutorialSpieler | aplat clair skyPale reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:14931 | `.ueb-posten.an` | background | skyPale (#F7F1E3) | App.jsx:722, components/ChatSprache, tutorial/TutorialSpieler | aplat clair skyPale reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:14954 | `.wm-zl-plus:hover, .wm-zl-plus:focus-visible` | background | amberSoft (#F8EFD8) | App.jsx:6819 | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:14977 | `.wm-tag-knopf` | background | card (#FFFFFF) | App.jsx:6773 | aplat clair card reste clair en sombre | à vérifier : règle sombre voisine · @media screen and (max-width:620px) |
| styles.js:15097 | `.k2-nurtag` | background | amberSoft (#F8EFD8) | App.jsx:10042 | aplat clair amberSoft reste clair en sombre |  |
| styles.js:15725 | `.sd-zahl` | background | amberSoft (#F8EFD8) | components/SchichtDetail | aplat clair amberSoft reste clair en sombre |  |
| styles.js:19065 | `.k2-zwilling:hover` | background | amberSoft (#F8EFD8) | App.jsx:9975 | aplat clair amberSoft reste clair en sombre |  |
| styles/unterkunft-bedarf.js:31 | `.ukb-kw` | background | amberSoft (#F8EFD8) | components/UnterkunftBedarf | aplat clair amberSoft reste clair en sombre |  |

### 3. BASSE — trait (bordure) clair figé — 73

| fichier:ligne | sélecteur | propriété | couleur figée | écran (composant) | effet en sombre | note |
|---|---|---|---|---|---|---|
| styles.js:439 | `.tbl td` | border-bottom | lineSoft (#EEEAE1) | App.jsx:12372, components/AbwesenheitenView, components/BaustellenPostfach | trait clair lineSoft en sombre |  |
| styles.js:447 | `.km` | border | line (#E6E1D6) | App.jsx:7751 | trait clair line en sombre |  |
| styles.js:449 | `.dayname` | border-bottom | lineSoft (#EEEAE1) | App.jsx:12405, components/DispoChatFaeden, components/VerlaufView | trait clair lineSoft en sombre | à vérifier : règle sombre voisine |
| styles.js:481 | `.hinweis-row` | border-bottom | line (#E6E1D6) | — (classe absente du JSX) | trait clair line en sombre |  |
| styles.js:485 | `.addr-row` | border-bottom | line (#E6E1D6) | — (classe absente du JSX) | trait clair line en sombre |  |
| styles.js:490 | `.daychips` | border-bottom | lineSoft (#EEEAE1) | — (classe absente du JSX) | trait clair lineSoft en sombre |  |
| styles.js:494 | `.edday` | border-bottom | lineSoft (#EEEAE1) | — (classe absente du JSX) | trait clair lineSoft en sombre |  |
| styles.js:497 | `.ed-in` | border | line (#E6E1D6) | — (classe absente du JSX) | trait clair line en sombre |  |
| styles.js:625 | `.wm-add:hover` | border-color | sky (#E4D3A6) | — (classe absente du JSX) | trait clair sky en sombre | à vérifier : règle sombre voisine |
| styles.js:651 | `.k2` | border | line (#E6E1D6) | App.jsx:9888 | trait clair line en sombre |  |
| styles.js:765 | `.wa-head` | border-bottom | lineSoft (#EEEAE1) | — (classe absente du JSX) | trait clair lineSoft en sombre |  |
| styles.js:773 | `.antrag-row` | border-bottom | lineSoft (#EEEAE1) | App.jsx:13534 | trait clair lineSoft en sombre |  |
| styles.js:847 | `.mc-acc` | border-top | line (#E6E1D6) | App.jsx:21122 | trait clair line en sombre |  |
| styles.js:865 | `.antr-btns button` | border | line (#E6E1D6) | App.jsx:21509 | trait clair line en sombre |  |
| styles.js:889 | `.modal-h` | border-bottom | lineSoft (#EEEAE1) | components/Bestaetigen, components/GlobalSearch, components/MaSearch | trait clair lineSoft en sombre |  |
| styles.js:963 | `.mp button` | border | line (#E6E1D6) | App.jsx:12609, components/LohnBereich | trait clair line en sombre | à vérifier : règle sombre voisine |
| styles.js:1379 | `.lg-lang` | border | line (#E6E1D6) | — (classe absente du JSX) | trait clair line en sombre |  |
| styles.js:1391 | `.bst-r` | border-top | lineSoft (#EEEAE1) | App.jsx:16995 | trait clair lineSoft en sombre |  |
| styles.js:1492 | `.fl-lang:hover` | border-color | line (#E6E1D6) | — (classe absente du JSX) | trait clair line en sombre |  |
| styles.js:2722 | `.kfs-umweg` | border | line (#E6E1D6) | components/KraftstoffAnfrage | trait clair line en sombre |  |
| styles.js:2726 | `.kfs-hr` | border-top | line (#E6E1D6) | components/KraftstoffAnfrage | trait clair line en sombre |  |
| styles.js:2765 | `.kf-abzug` | border | line (#E6E1D6) | components/MeineAnfragen | trait clair line en sombre |  |
| styles.js:2958 | `.kanal-compose` | border-top | line (#E6E1D6) | components/SakraKanal | trait clair line en sombre |  |
| styles.js:2966 | `.kanal-mitglied` | border-bottom | lineSoft (#EEEAE1) | components/SakraKanal | trait clair lineSoft en sombre |  |
| styles.js:3045 | `.kf-lt-form` | border-top | line (#E6E1D6) | components/SonstigeAntraegeBereich, components/AblehnungKorrigieren, components/DurchfuehrungBoard | trait clair line en sombre |  |
| styles.js:3132 | `.kf-frei-tgl` | border | line (#E6E1D6) | components/LeitstandBelege | trait clair line en sombre |  |
| styles.js:3157 | `.fp-hist` | border-top | line (#E6E1D6) | components/FuhrparkBereich | trait clair line en sombre |  |
| styles.js:3201 | `.td-seg` | border | line (#E6E1D6) | components/TeamleiterBereich, components/TodoEcke | trait clair line en sombre |  |
| styles.js:3267 | `.td-thread` | border-top | line (#E6E1D6) | components/TeamleiterBereich, components/TodoEcke | trait clair line en sombre |  |
| styles.js:3299 | `.dg-gesamt` | border | line (#E6E1D6) | components/DiagnoseView | trait clair line en sombre |  |
| styles.js:3345 | `.stk .btn.ghost` | border-color | line (#E6E1D6) | gemeinsam/ModulKopf, components/FeiertageListe, components/LohnBereich | trait clair line en sombre | à vérifier : règle sombre voisine |
| styles.js:3537 | `.prog-card` | border | line (#E6E1D6) | App.jsx:15267 | trait clair line en sombre |  |
| styles.js:3989 | `.mat-pruef-foto` | border | line (#E6E1D6) | components/MaterialMaBereich, components/MaterialVerfolgung | trait clair line en sombre |  |
| styles.js:4869 | `.wax-tage` | border | line (#E6E1D6) | App.jsx:13120 | trait clair line en sombre |  |
| styles.js:4871 | `.wax-tagz` | border-top | line (#E6E1D6) | App.jsx:13123 | trait clair line en sombre |  |
| styles.js:4874 | `.wax-tagst` | border | line (#E6E1D6) | App.jsx:13125 | trait clair line en sombre |  |
| styles.js:4901 | `.dist-korr-b` | border | line (#E6E1D6) | components/DistanzKorrektur | trait clair line en sombre |  |
| styles.js:4902 | `.dist-korr-z` | border-bottom | line (#E6E1D6) | components/DistanzKorrektur | trait clair line en sombre |  |
| styles.js:4916 | `.side-foot>.fuss-warte` | border | sky (#E4D3A6) | — (classe absente du JSX) | trait clair sky en sombre |  |
| styles.js:4933 | `.pf-korb` | border-top | line (#E6E1D6) | components/BaustellenPostfach | trait clair line en sombre |  |
| styles.js:5003 | `.uk-beendete` | border | line (#E6E1D6) | components/UnterkunftZuordnungen | trait clair line en sombre | à vérifier : règle sombre voisine |
| styles.js:5327 | `.stk .st-pausch-kopf` | border-bottom | lineSoft (#EEEAE1) | components/StatistikBereich | trait clair lineSoft en sombre |  |
| styles.js:5377 | `.ma-an-f>.linkbtn` | border | line (#E6E1D6) | components/SignaturPad, App.jsx:3093, components/MonatsAbschluss | trait clair line en sombre | à vérifier : règle sombre voisine · @media(max-width:560px) |
| styles.js:5425 | `.dz-vorschau-bild` | border | line (#E6E1D6) | — (classe absente du JSX) | trait clair line en sombre |  |
| styles.js:5427 | `.dz-vorschau-pdf` | border | line (#E6E1D6) | components/DatencenterView | trait clair line en sombre |  |
| styles.js:7055 | `.wm-slot:disabled:hover` | border-color | line (#E6E1D6) | App.jsx:6882 | trait clair line en sombre | à vérifier : règle sombre voisine |
| styles.js:8515 | `.dok-schritt.done` | border-color | greenSoft (#E6F1EA) | — (classe absente du JSX) | trait clair greenSoft en sombre | à vérifier : règle sombre voisine |
| styles.js:8550 | `.dok-blatt .tbl-wrap` | border | line (#E6E1D6) | App.jsx:16021, components/GateSweepTafel, components/DokumentationBereich | trait clair line en sombre |  |
| styles.js:8579 | `.dok-absatz` | border-left | lineSoft (#EEEAE1) | components/DokumentationBereich | trait clair lineSoft en sombre |  |
| styles.js:8582 | `.dok-bild` | border | lineSoft (#EEEAE1) | components/DokumentationBereich | trait clair lineSoft en sombre |  |
| styles.js:8662 | `.iv-summe td` | border-top | line (#E6E1D6) | components/ImportVorschau | trait clair line en sombre |  |
| styles.js:9131 | `.kst-tab tr` | border-bottom | line (#E6E1D6) | components/KundenStammdaten | trait clair line en sombre | @media(max-width:430px) |
| styles.js:11531 | `.bei-seg` | border | line (#E6E1D6) | components/BaustelleEigentum, components/KastenAuftrag | trait clair line en sombre |  |
| styles.js:11581 | `.dka-pdf-seite` | border | line (#E6E1D6) | components/DokumentAnsicht | trait clair line en sombre |  |
| styles.js:11618 | `.dka-sammel` | border-top | line (#E6E1D6) | components/DokumentAnsicht | trait clair line en sombre |  |
| styles.js:11633 | `.lnwb` | border | line (#E6E1D6) | components/LnwBearbeiten | trait clair line en sombre |  |
| styles.js:11654 | `.lnwb-tab` | border | line (#E6E1D6) | components/LnwBearbeiten | trait clair line en sombre |  |
| styles.js:11658 | `.lnwb-zeile` | border-top | line (#E6E1D6) | components/LnwBearbeiten | trait clair line en sombre |  |
| styles.js:11676 | `.lnp` | border | line (#E6E1D6) | components/LnPostfach | trait clair line en sombre |  |
| styles.js:11700 | `.lnp-gruppe` | border | line (#E6E1D6) | gemeinsam/AusgabeRueckgabe, components/KraftstoffAusgabeRueckgabe, components/KraftstoffMaEingang | trait clair line en sombre |  |
| styles.js:11704 | `.lnp-zeile` | border | line (#E6E1D6) | gemeinsam/AusgabeRueckgabe, components/KraftstoffAusgabeRueckgabe, components/KraftstoffMaEingang | trait clair line en sombre |  |
| styles.js:11716 | `.lnp-form` | border-top | line (#E6E1D6) | components/KorrekturGrundFeld, components/LnPostfach, components/LnPruefDialog | trait clair line en sombre |  |
| styles.js:11750 | `.lnp-v-pdf` | border | line (#E6E1D6) | components/LnPostfach | trait clair line en sombre |  |
| styles.js:11759 | `.lnp-uebergang, .lnp-pruefen` | border | line (#E6E1D6) | components/LnPostfach | trait clair line en sombre |  |
| styles.js:11761 | `.lnp-referenz` | border | line (#E6E1D6) | components/LnPostfach | trait clair line en sombre |  |
| styles.js:14711 | `.kmo-block` | border | line (#E6E1D6) | components/KundenModus | trait clair line en sombre |  |
| styles.js:14718 | `.kmo-seite` | border | line (#E6E1D6) | components/KundenModus | trait clair line en sombre |  |
| styles.js:14917 | `.dup-tag` | border | line (#E6E1D6) | App.jsx:11968 | trait clair line en sombre |  |
| styles.js:14926 | `.ueb-gruppe` | border | line (#E6E1D6) | App.jsx:12045 | trait clair line en sombre |  |
| styles.js:14977 | `.wm-tag-knopf` | border | line (#E6E1D6) | App.jsx:6773 | trait clair line en sombre | à vérifier : règle sombre voisine · @media screen and (max-width:620px) |
| styles.js:15036 | `.wm-band-tag.wm-zl-rund` | border-color | lilacSoft (#F0EBF7) | App.jsx:6796 | trait clair lilacSoft en sombre | à vérifier : règle sombre voisine |
| styles.js:15038 | `.wm-band-tag.wm-zl-luecken` | border-color | redSoft (#F5E5E3) | App.jsx:6798 | trait clair redSoft en sombre | à vérifier : règle sombre voisine |
| styles.js:15039 | `.wm-band-tag.wm-zl-deckung` | border-color | amberSoft (#F8EFD8) | App.jsx:6800 | trait clair amberSoft en sombre | à vérifier : règle sombre voisine |

### 4. À CONFIRMER — classe introuvable dans le JSX (morte, ou posée dynamiquement) — 21

| fichier:ligne | sélecteur | propriété | couleur figée | écran (composant) | effet en sombre | note |
|---|---|---|---|---|---|---|
| styles.js:481 | `.hinweis-row` | background | amberSoft (#F8EFD8) | — (classe absente du JSX) | aplat clair amberSoft reste clair en sombre |  |
| styles.js:485 | `.addr-row` | background | amberSoft (#F8EFD8) | — (classe absente du JSX) | aplat clair amberSoft reste clair en sombre |  |
| styles.js:497 | `.ed-in` | background | card (#FFF) | — (classe absente du JSX) | aplat clair card reste clair en sombre |  |
| styles.js:1379 | `.lg-lang` | background | card (#FFF) | — (classe absente du JSX) | aplat clair card reste clair en sombre |  |
| styles.js:1474 | `0%` | background | amberSoft (#F8EFD8) | — (classe absente du JSX) | aplat clair amberSoft reste clair en sombre | @keyframes tr-fokus |
| styles.js:2700 | `.kfs-dot.done i` | background | greenSoft (#E6F1EA) | — (classe absente du JSX) | aplat clair greenSoft reste clair en sombre |  |
| styles.js:2723 | `.kfs-umweg.miss` | background | amberSoft (#F8EFD8) | — (classe absente du JSX) | aplat clair amberSoft reste clair en sombre |  |
| styles.js:3420 | `.side-wordmark b, .side-brand b` | background | card (#FFFFFF) | — (classe absente du JSX) | aplat clair card reste clair en sombre |  |
| styles.js:4500 | `.pj-fuell.warnung` | background | amberSoft (#F8EFD8) | — (classe absente du JSX) | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:4501 | `.pj-fuell.ueber` | background | redSoft (#F5E5E3) | — (classe absente du JSX) | aplat clair redSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:4916 | `.side-foot>.fuss-warte` | background | sky (#E4D3A6) | — (classe absente du JSX) | aplat clair sky reste clair en sombre |  |
| styles.js:5175 | `.pj-warn.ueber` | background | redSoft (#F5E5E3) | — (classe absente du JSX) | aplat clair redSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:5425 | `.dz-vorschau-bild` | background | paper (#F6F4EE) | — (classe absente du JSX) | aplat clair paper reste clair en sombre |  |
| styles.js:8515 | `.dok-schritt.done` | background | greenSoft (#E6F1EA) | — (classe absente du JSX) | aplat clair greenSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:8549 | `.dok-zahl.voll` | background | greenSoft (#E6F1EA) | — (classe absente du JSX) | aplat clair greenSoft reste clair en sombre |  |
| styles.js:9109 | `.lnwv-empf.lnwv-empf-offen` | background | amberSoft (#F8EFD8) | — (classe absente du JSX) | aplat clair amberSoft reste clair en sombre | à vérifier : règle sombre voisine |
| styles.js:11660 | `.lnwb-zeile-leer` | background | lineSoft (#EEEAE1) | — (classe absente du JSX) | aplat clair lineSoft reste clair en sombre |  |
| styles.js:14945 | `.wm-spur.s-F` | background | greenSoft (#E6F1EA) | — (classe absente du JSX) | aplat clair greenSoft reste clair en sombre |  |
| styles.js:14946 | `.wm-spur.s-T` | background | skyPale (#F7F1E3) | — (classe absente du JSX) | aplat clair skyPale reste clair en sombre |  |
| styles.js:14947 | `.wm-spur.s-S` | background | amberSoft (#F8EFD8) | — (classe absente du JSX) | aplat clair amberSoft reste clair en sombre |  |
| styles.js:14980 | `.wm-tag-knopf.we` | background | lineSoft (#EEEAE1) | — (classe absente du JSX) | aplat clair lineSoft reste clair en sombre | à vérifier : règle sombre voisine · @media screen and (max-width:620px) |
