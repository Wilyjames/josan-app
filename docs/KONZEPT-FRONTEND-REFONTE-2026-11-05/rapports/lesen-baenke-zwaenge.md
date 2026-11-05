**dimension**: Bancs (tests vitest + scripts de mesure d'écran) et contraintes techniques qui épinglent le front : ce qui est mesuré, ce qui est épinglé, ce qui doit rester vert pour une refonte non régressive
**resume**: FAIT MESURÉ : le dépôt porte 4 331 fichiers *.test.js(x) et ~45 154 appels it()/test(); vite.config.js fixe testTimeout 20 000 ms, maxWorkers 4 (garde n°285) et pose avant chaque banc la serrure réseau (setup-netzsperre.mjs : toute sortie hors localhost échoue immédiatement). La feuille est un gabarit JS : src/styles.js l.80 `export const css=\`` … l.21440 `\`+TABLET_CSS+QUALITAET_CSS;` ; QUALITAET_CSS (src/styles/qualitaet.js, 178 lignes) enchaîne 22 couches et DOIT finir par BREITE_FEIN_CSS (ui-bilanz-qm-breite.test.jsx:31) ; le css construit mesure 1 783 174 caractères (1 158 999 sans commentaires), ~12 754 règles, 526 @media, 99 !important, 3 839 hex, 593 rgba(), 135 font-weight:900. Les bancs de design (p0/p1/p2/p3, charte4b, wortlaut-311/489 et 38 autres) ne rendent aucun pixel : ils résolvent la cascade hors ligne avec src/__tests__/_kaskade.js (postcss ; contexte largeur 375 par défaut, thème via [data-theme=dark], media screen/print, prefers-reduced-motion, pointer:coarse ; combinateurs frères ignorés) et calculent le contraste WCAG sur les valeurs LUES dans la feuille, calibrés sur 2,11 / 2,72 / 2,73. Deux familles d'épingles bloquent une refonte brute : (1) les PLAFONDS EXACTS de p2.phasec-premium.test.js:929-937 (hex dans le corps de styles.js toBe(1742), !important toBe(99), dégradés toBe(178)) relus par p0 (KETTE, l.950-1038) qui exige que docs/DESIGN-PREMIUM.md annonce EXACTEMENT ces trois chiffres ; plus les digues de wortlaut-444-dispo (900 ≤ 135 — AUJOURD'HUI À ZÉRO MARGE —, hex ≤ 3 843 — marge 4 —, rgba ≤ 601) ; (2) le ZEILENNEUTRAL : 40 fichiers de test épinglent App.jsx à 22 520 lignes (ou 22 521 au split), 12 épinglent styles.js à 21 440, 1 épingle qualitaet.js à 178, 8 épinglent roles.js 1901 / MaDokument 514 / DokumentAnsicht 1824 ; 344 fichiers de test lisent App.jsx en texte, 142 lignes de 68 fichiers de test et 430 lignes de 115 scripts (178 dans scripts/v10/lauf4) citent App.jsx:NNNN, 80 citations dans le registre src/diagnose/seiten-abdeckung.json et 29 923 dans docs ; styles-zitate-verankert.test.js gèle 37 citations de styles.js par numéro de ligne. Troisième famille, les épingles L du dessin actuel : 65 fichiers (185 occurrences) attendent une règle CSS mot pour mot (`.sec-b{padding:17px 20px}`, `.sec-h{background:linear-gradient(180deg,#FFFFFF`, `.sec-t` finit `#1A2738`, `.modal-weit` 880 px, `.btn-ghost.sm` padding-left 13 px, `.pa2-koerper.pa2-auf{max-height:86vh`, les cinq jetons du cockpit 489 « ne doit plus changer », `.burger` 44×44, `.shell{grid-template-columns:var(--side-w) 1fr}`, seuils 620/621/1020/1021/1900/2400 px) ; 233 fichiers attendent des `className="…"` littéraux et 229 des `data-anker="…"` littéraux dans les sources JSX ; 429 fichiers rendent des composants par renderToStaticMarkup (4 seulement par testing-library). Les qualités Q à conserver sont nombreuses et automatiques : 24 jetons de rôle déclarés dans les deux thèmes, palette claire = couleurs de C (tokens.js), sombre n'ajoutant que #9CC0EA/#16212E, contrastes ≥ 4,5 sur les quatre surfaces, cibles ≥ 44 px à 375 px (--tap), anneau de focus var(--fokus), reduced-motion, sticky des en-têtes et pieds, listes bornées min(Nvh,Npx) avec overflow, aucune liste native <select> neuve (459), aucune fenêtre système (n°124), police unique Inter (--jf) et échelle FS_SKALA 9…30 px identique dans css et index.html, menus sacrés (audit.menues, d5, 116 fichiers lisent DISPO_ALLOW), 2 813 valeurs data-anker distinctes dans src (216 dans App.jsx ; registre ANCRES-PAR-VUE : 2 803 ancres, 71 vues, 500 introuvables). Les mesures d'écran réelles existent mais hors vitest : scripts/r363/css-qualitaet-bank.mjs (20 écrans, 1440×900 et 390×844, 7 classes de défauts, localhost seul), scripts/design-haut/messen.cjs (15 écrans GF, styles calculés de 22 primitives → stile.json), scripts/responsive-fields-smoke.mjs (7 largeurs 320→1440, 2 thèmes, balisage synthétique). Le build retire ~579 Ko de commentaires (r355-css-kommentare-build) et App.jsx injecte la feuille une seule fois par <AppStil css={css}/> (7 occurrences, perf-0311/css-einmal.test.jsx:44). La nouvelle couche hautDeGamme.js (03.11, 176 lignes, concept DESIGN-KONZEPT-HAUT-2026-11.md) n'est citée que par UN test : elle est le précédent immédiat d'une refonte « dans le même sens » et n'est quasiment pas épinglée. HYPOTHÈSE de méthode qui découle des faits : la refonte est possible sans rougir si elle entre par une couche neuve concaténée sur la ligne 21440 de styles.js (ou en queue de BREITE_FEIN_CSS), aux jetons seulement (0 hex, 0 !important, 0 dégradé neuf), par des composants neufs hors App.jsx, et si chaque épingle L qu'elle veut déplacer est reprise dans le même commit avec son document.

## inventaire

### [1]
**element**: Feuille gabarit : début/fin du literal et chaîne des couches
**ou**: src/styles.js:6 (imports tokens.js, tablet.js, qualitaet.js) ; src/styles.js:80 `export const css=\``; src/styles.js:21440 `\`+TABLET_CSS+QUALITAET_CSS;`
**fait**: FAIT MESURÉ : 21 440 lignes, exports C, FONT_MONO, FONT_STACK, FS_SKALA, SEITE_SKALA, css ; 191 ancres de bloc (`== ANKER-… ==`, `---- fin WORTLAUT N ----`) servent de bornes aux bancs (12 fichiers de test coupent la feuille par ces ancres).

### [2]
**element**: Chaîne QUALITAET_CSS (ordre = concaténation, la dernière gagne à spécificité égale)
**ou**: src/styles/qualitaet.js:20-21 (imports) et :178 (`… + DISPO_TEAM_CSS + BAUSTELLEN_CHAT_CSS + MITTEILUNGEN_CHAT_CSS + BREITE_FEIN_CSS`)
**fait**: FAIT MESURÉ : 178 lignes ; ordre MA_START + MATERIAL_UX + corps + WOCHENPLAN, STARTSEITE, LN_ZENTRALE, LN_MODUL, MODUL_PREMIUM, MENUE_ZENTRALEN, DUNKEL, MA_WOCHE, HAUT_DE_GAMME, MA_PREMIUM, MITTEILUNGEN, ZENTRALE_V2, STARTSEITE_FEIN, STARTSEITE_REAL, MA_PLAN_FEIN, SCROLL_FEIN, SCROLL_FEIN_VOILE, DISPO_TEAM, BAUSTELLEN_CHAT, MITTEILUNGEN_CHAT, BREITE_FEIN. Épingles : ui-bilanz-qm-breite.test.jsx:31 `QUALITAET_CSS.endsWith(BREITE_FEIN_CSS)` ; :36 qualitaet.js = 178 lignes.

### [3]
**element**: Jetons : palette C, SEITE_SKALA, FS_SKALA
**ou**: src/styles/tokens.js:7-24 (C : shell #0C1826, ink #1A2738, body #45505F, prim #B0893C, primPale #F4EBD6, slate #5F656F, card #FFFFFF, line #EAE5DB, green #376E44, red #A2332F…), :42-44 (FS_SKALA 9,10,11,12,13,15,17,19,22,26,30), :48-52 (--side-w 280, --side-w-eng 236, --side-w-max 320)
**fait**: FAIT MESURÉ : 22 fichiers de test lisent tokens.js ; p0 exige que chaque jeton de rôle CLAIR soit une couleur de C (p0:219-239) ; agenten-11-09-side-nav-fixe:70 exige `"--side-w": <nombre>` dans tokens.js.

### [4]
**element**: Sonde de cascade hors ligne
**ou**: src/__tests__/_kaskade.js:25 (postcss), :76 spezifitaet, :149-156 (max-width/min-width, screen/print, prefers-color-scheme, reduced-motion, hover:none/pointer:coarse), :163 resolveur, :168 contexte par défaut {breite:375, thema:'hell', media:'screen', bewegung:'normal', zeiger:'fein'}, :201 jeton() (:root puis [data-theme=dark]), :256 ohneKommentare
**fait**: LECTURE : rend la valeur gagnante et le sélecteur gagnant pour une pile d'ancêtres ; ignore ~ et + (peut crier à tort, jamais taire) ; ne modélise ni nesting CSS ni :is() complexe ; 42 fichiers de test l'importent. charte4b.sweep-29-09 porte son propre moteur (garde non partagée).

### [5]
**element**: P0 · langage de design (jetons, contrastes, primitives)
**ou**: src/__tests__/p0.design-premium.test.js:75-91 (ROLLEN 24 jetons --grund/--flaeche/--flaeche-hoch/--flaeche-tief/--tinte/--linie*/--akzent*/--fokus/--st-*/--st-voll-tx ; ALTBESTAND --tx-body/--tx-muted/--tx-gold/--card/--green/--bd*/--ring/--tap/--sp-1..7/--r-s,m,l/--sh-1..3/--tr/--tr-slow/--jf/--jf-mono), :181-293 jetons, :296-353 contrastes, :359-528 primitives, :671 !important ≤105, :950-1038 KETTE sur docs/DESIGN-PREMIUM.md
**fait**: FAIT MESURÉ (asserts) : chaque rôle déclaré dans les 2 thèmes ; aucun ancien jeton perdu ; alias = rôle (--card=--flaeche, --green=--st-ok, --akzent-tx=--tx-gold=#6F5926 clair) ; palette claire ⊂ C ; sombre n'ajoute que #9CC0EA et #16212E ; 6 tailles --t-* citant --fs-*, décroissantes, distinctes ; --fw-text 600, --fw-stark 800, --fw-zahl 900 ; --lh-eng/text/lesen >1 ; --lese en ch ; --gitter-spalten 12 ; --sicher-* = env(safe-area-inset-*,0px) ; encre ≥4,5 sur 4 surfaces ; statuts ≥4,5 ; or marque 2,73 sur crème (non texte) ; .btn-danger (fond --st-gefahr-fl, encre --st-gefahr, disabled opacity .45 cursor not-allowed) ; .card ; `.card.hoch{background:var(--flaeche-hoch);box-shadow:var(--sh-3)}` littéral ; 5 .wchip ; `[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}` littéral et filter none sur .wchip.ton ; .field .inp ≥44 aux 2 largeurs ; td chiffres right+tabular-nums ; thead sticky non blanc en sombre, fond --flaeche-tief ; zébrage et survol ; pied de modale sticky bottom 0 ; .modal-weit max-width 880 px ; .empty dashed, .empty-tat ≥44 ; .mobbar display none à 1280. KETTE : le document a 11 sections `## n.`, un tableau de ≥14 rôles |`--x`|#hex|#hex| égaux à la feuille, 6 tailles et 7 espacements égaux, les TROIS plafonds annoncés = mesurés, phrases « un banc n'est pas un navigateur », « P4 », aucun tiret long ni liste à tirets.

### [6]
**element**: P1 · écrans phases A/B
**ou**: src/__tests__/p1.schirme-premium.test.js:85-87 ancres P1, :91-92 (0 !important dans le bloc, ≤105 total), :97-105 (0 hex/rgb/hsl/color-mix/gradient dans le bloc, ombres ∈ {none, var(--sh-1|2|3)}), :112 (aucune déclaration de jeton), :125-174 (aucune prose hors commentaire ; media queries en fin de bloc), :196-222 (.fns flex 1 1 220px, min-width min(100%,18ch), --t-klein ; .linkbtn ≥44 et width 100% à 375, outline var(--fokus), hover --akzent-weich), :234-241 (.sd-kopf/.iv-kopf sticky top calc(var(--modal-b-klebt, 0px) * -1)), :264-271 (.sd-x ≥44×44, radius --r-knopf), :294-310 (.sd-mehr radius --r-knopf, hover --sh-2 translateY(-1px), disabled not-allowed), :324-335 (h3 --t-kopf/--fw-stark/--lh-eng ; sous-titres max-width --lese), :341-375 (zones sûres au téléphone, en-tête débordant en négatif, radius 0), :386-398 (.iv-fuss sticky bottom 0, column à 375, .iv-ok ≥44)
**fait**: FAIT MESURÉ : exige du bloc P1 une discipline « jetons seulement » et des valeurs structurelles ; plusieurs valeurs sont du dessin (220px, 18ch, translateY(-1px)).

### [7]
**element**: P2 · phase C et PLAFONDS EXACTS
**ou**: src/__tests__/p2.phasec-premium.test.js:138-200 (6 écrans = surface de .card, encre maison, ≥4,5), :219-257 (5 fermetures 44×44 ; .kst-tag ≥44 ; .lnw-wahl .inp ≥44 ; pieds ≥44), :268-377 (th fond --flaeche / kst, ≥4,5, sticky top 0, -tab-wrap overflow-y auto + max-height ^\d+vh$ + overflow-x auto ; zébrage --flaeche-tief, survol --akzent-weich via :hover ; chiffres right tabular), :385-476 (voile overflow-y auto fixed ; -kopf sticky top calc(var(--voile-luft, 0px) * -1), fond --flaeche, marges négatives --sp-3/--sp-4, padding-top 12/16 px, padding-right contient var(--tap) ; -x top/right 12/16 ; .ckl-akt sticky bottom calc((var(--voile-luft, 0px) + var(--sicher-unten)) * -1)), :929-937 (hex dans corps styles.js toBe(1742) ; !important toBe(99) ; dégradés toBe(178)), :939-941 (aucun accent grave dans le bloc), :943-960 (71 classes de phase C doivent exister), :962-967 (phc-leer, empty-grund, empty-tat déclarées)
**fait**: FAIT MESURÉ : les trois plafonds sont des ÉGALITÉS (toBe), pas des ≤ ; ils comptent la feuille ENTIÈRE (corps de styles.js après `export const css=` pour les hex ; css construit sans commentaires pour !important et dégradés, couches qualitaet.js comprises). Toute couleur en dur ajoutée OU retirée n'importe où rougit p2 et p0-KETTE si le document n'est pas recalé dans le même commit (leçon écrite p2:870-928 et DESIGN-PREMIUM.md:309-313).

### [8]
**element**: P3 · coque (menu, barre mobile, loupe)
**ou**: src/__tests__/p3.coque.test.js:33-36 (imports modules/schale/mobbar.js, anker.js, lib/ui-schrift.js), :148-221 (repli des groupes : seul le groupe de la vue courante ouvert ; pas un accordéon ; mémoire d'appareil), :256-327 (compteurs : null ≠ 0, 99+, « nicht gemessen »), :331-396 (mobbar ≤ MOBBAR_PLAETZE=4, « Mehr », libellés du menu), :424-445 (.side-grp fermé max-height 0 overflow hidden ; ouvert `.side-grp:not(.mvs-grp) .side-grp-items{max-height:none;overflow:visible}` littéral), :695-696 (place sous la barre contient 64px et --sicher-unten), :718-720 (pied sticky, column <430), :742-743 (!important ≤105, bloc P3 = 0), :769-771 (reduced-motion → transition none ; sinon bouge), :846-848 (MOBBAR_JSX contient `schale-mobbar`, `schale-mobbar-mehr`, `\`schale-mobbar-${e.id}\``), :869-870 (loupe : exactement 2 `textOverflow: "ellipsis"`, `<b title={r.titel}`), :877-887 gruppenAnker, :952-971 contrastes titres/sous-titres/liseré ≥3, :1012-1019 sticky top 0, :1048-1101 (GRUPPE_JSX : aria-expanded, aria-controls, id listeId, data-view={id}, `schale-eintrag-${id}`, onGo)
**fait**: FAIT MESURÉ : la coque est déjà en partie hors App.jsx (src/modules/schale : anker.js, gruppen.js, mobbar.js, zaehler.js, startadressen.js, wochenziel.js, zeitumstellung.js, mitteilung-themen.js, components/) et testée sur le code réel ; mais le JSX des composants schale est épinglé mot pour mot.

### [9]
**element**: Charte 4B · sweep du 29.09 (2 223 captures)
**ou**: src/__tests__/charte4b.sweep-29-09.test.js:46 (postcss propre), :262-264 calibration, :288-304 (.fs-btn ≥44 min-height et width à 375 ; boîtier ; choix de langue ≥44), :318-328 (--tx-body/--tx-muted redéclarés en sombre, --tx-gold identique), :331-342 (3 jetons de texte ≥4,5 sur chaque surface), :351-352 (C.prim === "#B0893C" et présent dans css), :355-390 (aucune règle fond opaque + texte <4,5 ; or jamais sur surface sombre), :402-403 (impression : --tx-body=C.body, --tx-muted=C.slate), :433-450 (noms jamais ellipsis, white-space normal, overflow-wrap break-word jamais anywhere), :467-499 (.fs-wert nowrap et min-width ≥ plus longue valeur ; pastille cloche line-height 1, nowrap, min-width ≥ h, radius ≥ h/2), :513-528 (enveloppes overflow-x ; repli cartes display block min-width 0), :554 (!important ≤105), :588-620 (lit App.jsx et NotificationBell.jsx)
**fait**: FAIT MESURÉ : épingle la couleur de marque #B0893C en dur (L) ; le reste est Q.

### [10]
**element**: Wortlaut 444 · Dispo et uniformité (digues)
**ou**: src/__tests__/wortlaut-444-dispo-uniformitaet.test.js:33-35 (PLAFOND_900=135, PLAFOND_HEX=3843, PLAFOND_RGB=601, comptés sur css AVEC commentaires), :40 (bloc après `fin WORTLAUT 437`), :44-48 (bloc : 0 hex, 0 rgba, 0 !important, 0 font-weight:900, 0 font-size:\d), :52-69 (règles littérales : `.k2-head{background:var(--flaeche);border-bottom:1px solid var(--linie-weich)`, `.k2-name{…font-size:var(--t-titel);font-weight:var(--fw-stark)`, `.k2-days .daychip.on{background:var(--tinte)`, `.k2-strip.k2-zusatz{background:var(--flaeche-tief);border:0;border-radius:var(--r-s)}`, `.geld-banner.reihe{…border:1px solid var(--linie-weich)`, `.wchip{font-weight:var(--fw-text)`, `b,strong{font-weight:var(--fw-stark)}`, `.ef-f-z,.ef-mono,.ef-zahl{font-family:var(--jf)`), :75-77 (min-height:32px seulement sous min-width:621px ; `@media screen and (max-width:620px){…​.k2-chk,.k2-close,.k2-zusatz .linkbtn{min-height:var(--tap)}`), :81-83 (`@keyframes j444-ein{from{opacity:0}to{opacity:1}}`, `.btn:active:not(:disabled)…{transform:scale(.98)}`, reduced-motion animation:none transform:none), :87-89 (listes bornées max-height:min(Nvh,Npx) overflow)
**fait**: FAIT MESURÉ aujourd'hui : font-weight:900 = 135 (plafond 135, marge 0) ; hex = 3 839 (plafond 3 843, marge 4) ; rgba = 593 (plafond 601, marge 8). Un seul `font-weight:900` neuf n'importe où rougit.

### [11]
**element**: Wortlaut 444 · compte Mitarbeiter
**ou**: src/__tests__/wortlaut-444-mitarbeiter.test.js:28 (lit App.jsx), :35-36 (bloc après `fin LA FINITION` et `fin S10 quater`), :40-45 (0 hex/rgba/hsla/!important/900|700|bold/gradient), :48-56 (chaque sélecteur commence par .maapp, >20), :62 (`.maapp{--fw-zahl:var(--fw-stark)}`), :66-69 (.tabbar button.on background:none, ::before --akzent, min-height calc(var(--tap)…, ::after none), :73-74 (.sec-t fw-text letter-spacing .12em, .sec-h::after none), :80 (.linkbtn,.soc,.fs-btn,.inp à --tap sous 621), :86 (.bubbles,.antr-list,.ma-mat-history bornées), :90-91 (.ma-mat-return), :95-97 (--tr-fix, scale(.97), reduced-motion), :104-106 (tt("Schöne Nacht"|"Guten Morgen"|"Hallo"|"Guten Tag"|"Guten Abend") ; APP contient `data-anker="ma-tabbar"` et `data-anker={"ma-tab-"+id}`)
**fait**: FAIT MESURÉ : épingle l'ordre des blocs dans styles.js (après LA FINITION, S10 quater) et des littéraux d'App.jsx.

### [12]
**element**: Wortlaut 442/443/457 · défilement partout
**ou**: src/__tests__/wortlaut-442-scroll-ueberall.test.js:88-93 (Material : `<details key={i} className="mat-engpass-card"` / `<summary className="mat-engpass-zeile"><b>{e.name}</b>…`, nowrap, `.mat-engpass,[data-theme=dark] .mat-engpass{background:var(--flaeche)`), :100 (bloc après `fin WORTLAUT 437`), :107-123 (pour chaque corps de l'inventaire docs/AUTOPILOT/SCROLL-442-INVENTAR.md : overflow-y:auto bureau ET téléphone, vh téléphone ≥ vh bureau ; en-tête avant la liste dans le fichier source), :127-128 (`--voile-fin:linear-gradient(to bottom,var(--flaeche) calc(100% - var(--sp-5)),transparent)` et UN seul gradient dans le bloc), :133-137 (scrollbar-width:thin, scrollbar-color:var(--linie-stark) transparent, overscroll-behavior:auto, scrollbar-gutter:stable, mask-image:var(--voile-fin)), :142-145 (scroll-behavior smooth/auto selon reduced-motion ; aucune animation/transition dans le bloc), :150 (print max-height:none;overflow:visible), :162-165 (`.wb-t,.lma-t{font-weight:var(--fw-stark)}`, .ef-chip background:none uppercase, .ef-zahl, .kat-marke)
**fait**: FAIT MESURÉ : Q (recette de défilement) mêlé à des littéraux L.

### [13]
**element**: Wortlaut 437 · hauteur du Planungsassistent
**ou**: src/__tests__/wortlaut-437-planungsassistent-hoehe.test.js:17 (lit PlanungsPanel.jsx), :22-25 (.pa2-koerper sous min-width:621px : max-height:min(\d+vh,\d+px) + overflow-y:auto), :31-32 (pa2-kopf avant pa2-koerper dans la source), :36 (`.pa2-koerper.pa2-auf{…max-height:86vh;overflow-y:auto`), :39 (aucune couleur nue)
**fait**: FAIT MESURÉ : 86vh littéral (L).

### [14]
**element**: Wortlaut 459 · plus de <select> natif
**ou**: src/__tests__/wortlaut-459-keine-nativen-listen.test.js:63-91 (compte des `<select` réels dans src hors legacy/App.jsx et hors bancs ≤ PLAFOND ; chaque exception nommée avec raison >10 caractères et <optgroup ; somme des exceptions = PLAFOND)
**fait**: LECTURE : toute liste déroulante neuve doit passer par src/modules/gemeinsam/JosanWahl.jsx ; App.jsx est exclu du compte (à convertir à part).

### [15]
**element**: Wortlaut 474/502/556 · portrait, ordre des blocs, bande Josan
**ou**: src/__tests__/wortlaut-474-portrait.test.js:48 (bureau ["werkzeug","hinweis","dispo","suche","plan"]), :54 (téléphone ["hinweis","werkzeug","dispo","suche","plan"]), :61 (TELEFON_HOCH === "(max-width:620px)"), :68-70 (bandInDerReihe false partout, 556), :77-103 (PlanEdit : hook en tête, `{blockReihenfolge(telefon).map(k=><React.Fragment key={k}>{planBloecke[k]}</React.Fragment>)}`, `dispo:(<DispoFalten telefon={telefon}>`, `<WochenboardGrid week={week}`, `className="k2-detail" id="k2-detail"`, `className="fsearch no-print"`, `<DispoFalte k="${k}" telefon`, `<PlanungsPanel falteK="assistent" telefon={telefon}`), :109-112 (APP contient `const telefonHoch=useTelefonHoch();`, `const bandUnten=bandInDerReihe(telefonHoch,view);`, `{!bandUnten&&<JosanBand beifahrer={josanBeifahrer}`, `josanBand={bandUnten?<JosanBand …`), :119-142 (rendu statique exact de DispoFalte : bureau `<div class="geld-banner reihe">x</div>` ; téléphone `<details class="dispo-falte" data-anker="dispo.falte" data-falte="qualitaet">`, summary .dispo-falte-kopf, .dispo-falte-titel, .dispo-falte-zahl data-anker="dispo.falte.zahl", .dispo-falte-pfeil, .dispo-falte-koerper data-anker="dispo.falte.koerper" ; ordre ["josan","qualitaet","zwilling"]), :149-150 (`class="pa2 pa2-zeile"`, `class="pa2-btn pa2-griff dispo-falte-kopf" data-anker="planung.tiroir-oeffnen"`)
**fait**: FAIT MESURÉ : la structure du Wochenplan (ordre des blocs, dépliants, bande Josan jamais en haut) est épinglée au balisage exact et à des chaînes d'App.jsx.

### [16]
**element**: Wortlaut 489 · cockpit figé
**ou**: src/__tests__/wortlaut-489-der-cockpit.test.js:33-39 (--kurve-rand rgba(26,39,56,.18)/rgba(0,0,0,.55) ; --kurve-licht rgba(255,255,255,.65)/.07 ; --kurve-tiefe 140px ; --kurve-seite 0px ; --kurve-rund 22px), :46-55 (couche position:fixed inset:0 pointer-events:none z-index:40 border-radius var(--kurve-rund), 4 ombres internes littérales), :62-66 (colonne du menu : 3 ombres littérales rgba), :70-72 (`@media screen and (min-width:1021px)`, `(min-width:1900px){:root{--kurve-tiefe:180px;--kurve-seite:120px}}`, `(min-width:2400px){:root{--kurve-tiefe:220px;--kurve-seite:200px}}`), :79-81 (0 hex, 0 gradient, 0 !important)
**fait**: FAIT MESURÉ : épingle L assumée par le propriétaire (« ça ne doit plus changer »).

### [17]
**element**: Wortlaut 311 · redessin fenêtre 3 (Datencenter, Kunden, Pflichten-Deckung) et collision `.sm`
**ou**: src/__tests__/wortlaut-311-redesign-fenetre-3.test.js:55-59 (.btn-ghost.sm : margin-left ≠ auto, padding-left 13px, pas column, pas --lese), :64-67 (Mappe : column, margin auto, padding-left var(--sicher-links), gap --sp-2), :77-79 (max-width min(1080px,100%) à 1440, var(--lese) à 999 et 375), :82-90 (MUTANT), :102-109 (.kpis repeat(4 à 1440, repeat(2|1fr 1fr au pouce, 1fr sous .sec-b à 375), :141-145 (cadre max-height none à 375, var(--h-lange-liste) à 1024/1440 ; .sec-b .table-scroll 62vh), :149-154 (17ch ; .wchip inline-flex ; summary min-height var(--tap)), :185-195 (grille auto-fill / minmax(0,1fr) ; titre visually-hidden ; summary --tap), :204-214 (liste max-height none ; bouton --tap flex 1 1 100% ; mutant min(60vh)
**fait**: FAIT MESURÉ : mêle Q (cibles, mutants) et L (13px, 1080px, 62vh, 17ch).

### [18]
**element**: design.* (6 gardes transversales)
**ou**: design.kein-backtick-in-styles.test.js:73-84 (aucun ` dans un commentaire CSS de styles.js et des couches ; fichier importable) ; design.klassen-existieren.test.js:21,36 (toute classe écrite en clair dans src existe dans css + index.html) ; design.kontrast-kopfzeile.test.js:96,102 (`.sec-h{background:linear-gradient(180deg,#FFFFFF` ; dernière couleur de .sec-t === "#1A2738" ; aucune classe blanche sans fond dans .sec-h) ; design.schrift-einheitlich.test.js:59-117,135-182 (aucune pile de police à la main ; `--jf:${FONT_STACK}` et `--jf-mono:${FONT_MONO}` dans css ; index.html même pile ; public/fonts présents >1000 o ; _headers font-src 'self' ; FONT_STACK commence par 'Inter' ; échelle strictement croissante ; `${nom}:${px}px` dans css ET index.html ; aucun font-size px hors échelle sauf EINZELSTUECKE {38,42,44,56,72} ; texte courant ±0,5 px) ; design.scroll-ueberall.test.js:82-136 (Playwright contre vite, pointer sur les listes, page atteint sa fin ; `--h-lange-liste` sans overscroll-behavior:contain) ; design.sektionen-koerper.test.js:93-96 (`.sec-b{padding:17px 20px}` ; chaque section a son .sec-b)
**fait**: FAIT MESURÉ : trois épingles L fortes du dessin actuel (#FFFFFF gradient d'en-tête, #1A2738, padding 17px 20px) ; le reste Q.

### [19]
**element**: Menus sacrés et droits
**ou**: audit.menues.test.js:24 (lit App.jsx), :56-58 (≥30 écrans, ≥30 menus, ≥11 profils), :65-150 (chaque entrée → écran rendu ; aucun orphelin ; accueil autorisé ; Diagnose ["master","qm"] ; médical ["chefin","master","qm","verwaltung"] ; datencenter partout, plus d'eingang ; Durchführung 6 profils ; plan+konto partout) ; d5-menue-kette.test.js:40-107 (entscheidungen chez master/chefin seulement ; allow[0]=datencenter ; SMART ["lage","assistent","entscheidungen"] ; GF ["gfcockpit","berichte"] ; regex d'App.jsx `["gfcockpit","berichte","entscheidungen"].includes(view)`, `case "entscheidungen": return <Entscheidungsfeld`), :173-178 (App importe lib/menue.js, lib/entscheidungen.js, koordination/sichten.js)
**fait**: FAIT MESURÉ : 116 fichiers de test lisent DISPO_ALLOW (src/lib/roles.js, 1 901 lignes épinglées par 8 tests).

### [20]
**element**: Ronde responsive 04.09 (coque et vues Dispo du legacy)
**ou**: agenten-responsive-shell.test.jsx:53-103 (`.side-schleier{…position:fixed`, `@media(min-width:1021px){.side-schleier{display:none}}`, `.side.no-print{…position:fixed`, `transform:translateX(-10`, `.side.open{transform:translateX(0)`, `width:min(86vw,var(--side-w-max))`, `.side-nav{…overflow-y:auto`, overscroll-behavior:contain, bouton ☰ `aria-label={tt("Menü")}` `onClick={()=>setMenuOpen(true)}` sans style inline, `.burger{…width:44px;height:44px;min-width:44px;min-height:44px`, `side-out side-wechsel`, `<WarteschlangeFuss `, `className="lang-sel schrift-sel no-print"`, `Hell / Dunkel`, `.side-foot{display:grid!important`, `.side-foot .side-out{…min-height:44px`, `onClick={()=>{if(go(id))setMenuOpen(false);}}`, `className="side-ov side-schleier no-print"`, `e.key==="Escape"||e.key==="Esc")setMenuOpen(false)`, `document.body.style.overflow="hidden"`) ; agenten-responsive-legacy-dispo.test.jsx:73-204 (13 fonctions nommées existent dans App.jsx ; tables dans .table-scroll ou .tbl-karten ; `className="table-scroll ts-karten"><table className="tbl tbl-karten stamm-mitarbeiter"` ; data-lbl ; aucune largeur px ni grille px dans le JSX ; .kf-lt-akt, .plan-toolbar no-print, .geld-banner no-print reihe, .wm-scroll, .wm-grid wm-zeilen, .matrix-scroll, .stick, .lohn-form, .inp w-kurz/w-monat) ; agenten-responsive-browser-defauts.test.js:12-56 (règles littérales `.kf-liste>.kf-item{flex:0 0 auto}`, `.ub-main{flex:1 1 100%;width:100%}`, `.fp-fahrt-strecke{align-items:flex-start;flex-direction:column}`, `.kos-vpf-n{flex:1;min-width:0;font-weight:800;overflow-wrap:break-word}`, `max-height:280px;overflow:auto`…) ; agenten-11-09-side-nav-fixe-au-defilement.test.js:69-70 (`.shell{display:grid;grid-template-columns:var(--side-w) 1fr;min-height:100vh}`)
**fait**: FAIT MESURÉ : 20 fichiers de test épinglent la coque (side-nav/mobbar/burger/side-grp/.shell) ; 16 fichiers interdisent `style={{` à des endroits nommés.

### [21]
**element**: Registre des pages (767 lignes / 209 écrans)
**ou**: src/__tests__/seiten-abdeckung.test.js:959-1088 ; src/diagnose/seiten-abdeckung.json (erzeugtAm 2026-10-27 ; quellen abbildung-05-09 469 fonctions, schirme-nach-abbildung 53 écrans 298 fonctions ; summe funktionen 767, pass 694, fail 7, nichtGespielt 5, blockiert 8, ausgelassen 11, brauchtStaging 42, gesten 1606, seiten 191, durchAnker 757, quote 90.5, spielbar 706)
**fait**: FAIT MESURÉ : le registre cite App.jsx:NNNN 80 fois dans ses champs input/upstream ; le banc exige 191 pages, 469 fonctions, 15 profils, PASS cite un geste, ancre nommée existe dans le document, quotes ≤100.

### [22]
**element**: Gate sweep (pour mémoire : hors front)
**ou**: src/__tests__/gate-sweep.test.js:1-62
**fait**: LECTURE : portes de repository (xxxRepository), onze contrôles textuels, src/diagnose/gate-sweep.json comme mémoire ; ne touche pas la feuille ni le JSX.

### [23]
**element**: Ancres data-anker (LAUF 4)
**ou**: src/__tests__/lauf4/leser-anker.test.js:1-122 (arbre de rendu traverse les barils ; App.jsx:409 import par baril ; App.jsx:20797 <SchichtBestaetigung/>) ; lauf4/code-anker-register.test.js:63 (≥2 286 ancres relevées ; façons ausdruck/prop/geste ; `classe .lm-det` vérifiée sur les className) ; lauf4/banc-ankertabelle.test.js (K2_ANKER=1, 4 écrans rendus statiquement) ; lauf4/ancres-imports-je-zeile.test.js:1-87 (App.jsx:225 et :409 portent plusieurs import par ligne « zeilenneutral » ; option importsJeZeile ; racine MA = composant sous screen==="ma" qui porte les onglets) ; lauf4/leser-anker-poser.test.js ; docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-PAR-VUE-LAUF-4.json (04.11 : 2 803 ancres dans le code, 71 vues, 500 introuvables ; règles : « une ancre est portée par une vue quand la ligne qui l'écrit est atteinte par cette vue », « citée par un geste et absente du code = introuvable »)
**fait**: FAIT MESURÉ : 2 813 valeurs data-anker distinctes dans src (3 159 occurrences, 216 dans App.jsx) ; 124 fichiers de test mentionnent data-anker, 229 attendent un `data-anker="…"` littéral. Les recettes du Drehbuch (docs/AUTOPILOT/VT2609/LAUF-4/drehbuch) ciblent les ancres : renommer/déplacer une ancre casse le joueur.

### [24]
**element**: Zeilenneutral (App.jsx 22 520 / styles.js 21 440)
**ou**: 40 fichiers de test épinglent 22520 (p.ex. audit-g2/g2-app-quelle.test.js:17, perf-0311/css-einmal.test.jsx:45 (22521 au split), k1sig/signatur-hinweise.test.js:46 `{ app: 22520, styles: 21440, roles: 1901, ma: 514, dka: 1824 }`, ext08-tarif-matrix.test.js:120, r3638/dokumente-*.test.jsx) ; 12 épinglent 21440 (r355-css-waisen-kommentare.test.js:37, w2-wochenplan-datumsleiste-fixiert.test.js:22, k1-ukn/ukn-bedarf.test.jsx:143) ; ui-bilanz-qm-breite.test.jsx:36 épingle qualitaet.js 178 ; styles-zitate-verankert.test.js:1-314 gèle 37 citations styles.js:ligne (citées par 12 lecteurs vivants dont src/styles.js, VerwaltungBereich.jsx, ProjekteBereich.jsx, MaterialMaBereich.jsx, scripts/v10/lauf4/harmonie/tc-aufhellung.mjs) ; 5 tests lisent App.jsx par index de ligne (k4/k4-plus-formulare, sim5-o1-*, sim5-a16-*, perf/ma-weg-direkt) ; scripts/v10/lauf4/leser-anker.mjs:101 et kontrollen.mjs:2146 citent 22520
**fait**: FAIT MESURÉ : le mécanisme est une convention de maison (commentaires « zeilenneutral, wie wc -l zählt ») : toute modification d'App.jsx ou de styles.js se fait par remplacement 1:1 d'une ligne, ou en fin de ligne existante, jamais par insertion ; les imports s'empilent sur une même ligne (App.jsx:15, :225, :409 ; styles.js:6, qualitaet.js:20-21).

### [25]
**element**: Fenêtres de source dérivées
**ou**: src/__tests__/_fenster.js:1-20 (TRAIN 3 : `bisElementende` ; borne dérivée du contenu, jamais `slice(i, i+900)`)
**fait**: FAIT MESURÉ : 60 fichiers de test l'utilisent pour lire une fenêtre d'App.jsx sans dépendre d'un nombre de lignes.

### [26]
**element**: Pas de fenêtre système (n°124)
**ou**: src/components/__tests__/n124-keine-systemfenster.test.js:47-93 (aucun prompt/confirm/alert dans src hors commentaires ; Unterkunft/Fahrgemeinschaft importent `frage` ; suppressions avec `wort: tt("LÖSCHEN")`, `pflicht: true`, `gefahr: true`)
**fait**: FAIT MESURÉ : toute confirmation passe par la boîte de la maison (frage / FrageHost).

### [27]
**element**: Pool et serrure réseau
**ou**: vite.config.js:162-164 (testTimeout 20000, hookTimeout 20000, maxWorkers 4), :176 setupFiles (setup-vorlagen.mjs, setup-netzsperre.mjs…) ; src/__tests__/n285-der-pool-den-niemand-begrenzte.test.js:54-129 ; src/__tests__/netzsperre.test.js:48-82
**fait**: LECTURE : contraintes d'exécution (pas de front) mais un banc neuf qui appellerait Supabase ou un CDN échoue immédiatement ; localhost reste permis (Playwright).

### [28]
**element**: Mesure d'écran DESIGN-HAUT
**ou**: scripts/design-haut/messen.cjs:4-28 (15 écrans Dispo, profil Geschäftsführung, clair et sombre, 1440×900 et 390×844 ; PROBEN .sec,.sec-h,.sec-b,.kpi,.kpi .kv,.kpi .kl,.tbl th,.tbl td,.btn-prim,.btn-dark,.btn-ghost,.btn-mini,.linkbtn,.inp,.seg2,.seg2>button.on,.seg,.wchip,.chip-pick,.okrow,.nav-faden,.toast ; EIG fontSize,fontWeight,letterSpacing,lineHeight,fontVariantNumeric,borderRadius,boxShadow,backgroundColor,color,borderTopColor,padding → stile.json) ; scripts/design-haut/regeln.cjs:1-7 (règles qui touchent un sélecteur, 1440×900)
**fait**: LECTURE : outil Playwright manuel (node … <dossier> [port]), hors vitest, sans seuil : il photographie et relève, il ne juge pas.

### [29]
**element**: Banc CSS-Qualität r363
**ou**: scripts/r363/css-qualitaet-bank.mjs:1-30 (7 classes : querscroll, ausbruch, angeschnitten, ueberlapp, rand <4 px, reihe >2,5 px, umbruch ≤28 caractères), :83 (localhost seul), :87-111 (20 écrans : material-*, unterkunft-*, ln-*, kraftstoff*, lohn-* (pruefassistent, konditionen, azk, buero, monat, klaerung), stundenloehne-matrix, stamm-rechte, ma-heute, wochenplan), :112 (1440×900, 390×844), :374-383 (ROT/GRÜN, exit code)
**fait**: LECTURE : seule mesure au navigateur avec verdict ; ?dev=dispo / ?dev=ma (lib/dev-harnisch.js), données démo, sans réseau.

### [30]
**element**: Smoke responsive des champs
**ou**: scripts/responsive-fields-smoke.mjs:26-72 (largeurs 320,375,390,620,768,1024,1440 ; thèmes ; balisage synthétique .app-bg>.shell>.side+.main>.content>.sec>.sec-b>.msgs-list .inp.msearch, .fgrid .lbl .inp, .table-scroll.ts-karten>.tbl.tbl-karten.stamm-mitarbeiter ×66 lignes ; pageOverflow = scrollWidth − clientWidth)
**fait**: LECTURE : dépend des noms de classes de la coque et des primitives (shell, side, main, content, sec, sec-b, fgrid, lbl, inp, table-scroll, tbl-karten).

### [31]
**element**: Build et injection de la feuille
**ou**: src/__tests__/r355-css-kommentare-build.test.js:1-86 (le plugin de build retire >500 Ko de commentaires des template strings ; styles.js reste intact) ; r355-css-waisen-kommentare.test.js:26-37 (lightningcss parse sans warning ; .amp et .jd-tiroir-knoepfe valides) ; perf-0311/css-einmal.test.jsx:25-45 (un seul <style id=APP_STIL_ID> ; `<AppStil css={css}/>` exactement 7 fois dans App.jsx ; plus de `<style>{css}</style>`) ; src/hooks/useAppStil.js:4 ; src/legacy/App.jsx:15 (`import { C, css, FONT_STACK } from "../styles.js"; import { AppStil } …`)
**fait**: FAIT MESURÉ : la feuille entière (≈1,16 Mo sans commentaires) est injectée en une fois ; aucune séparation par écran.

### [32]
**element**: Couche « haut de gamme » du 03.11 (précédent immédiat)
**ou**: src/styles/hautDeGamme.js:1-176 ; docs/DESIGN-KONZEPT-HAUT-2026-11.md:1-30 (9 principes : calme, un btn-prim par zone, Inter 400-700, chiffres héros tabulaires, okrow, rythme du jour, micro-interactions sans transform, nachtblau+or, identité spirituelle discrète ; jetons --hg-r-karte 20px, --hg-r-kachel 16px, --hg-r-feld/knopf 12px, --hg-r-pille 999px, --hg-sh-1/2/3 par color-mix)
**fait**: FAIT MESURÉ : une seule référence dans les tests (grep hautDeGamme|HAUT_DE_GAMME|--hg- → 1 fichier) ; la couche est au milieu de la chaîne (avant MA_PREMIUM…BREITE_FEIN) donc perdable à spécificité égale.

### [33]
**element**: Document source des jetons et plafonds
**ou**: docs/DESIGN-PREMIUM.md:260-270 (neuf interdits : 1 couleur en dur → plafond 1 742 ; 2 !important → plafond 99 ; 3 ombre > --sh-3 ; 4 dégradé neuf → plafond 178 ; 5 texte coupé sans title ; 6 statut lu dans un bouton ; 7 contrôle désactivé sans motif ; 8 outline:none sans anneau ; 9 valeur inventée) ; :309-313 (« un plafond vit à deux endroits »)
**fait**: FAIT MESURÉ : p0:950-1038 lit ce document (tableau des rôles, tailles, espacements, trois plafonds) ; 3 fichiers de test le lisent.

## mesures

### [1]
**quoi**: Fichiers de test (*.test.js, *.test.jsx) dans src
**valeur**: 4 331
**commande**: find src -name '*.test.js' -o -name '*.test.jsx' | wc -l

### [2]
**quoi**: Appels it()/test() (approximation grep)
**valeur**: 45 154
**commande**: grep -rhoE '^\s*(it|test)\(' src --include=*.test.js --include=*.test.jsx | wc -l

### [3]
**quoi**: Lignes App.jsx / styles.js / qualitaet.js
**valeur**: 22 520 / 21 440 / 178
**commande**: wc -l src/legacy/App.jsx src/styles.js src/styles/qualitaet.js

### [4]
**quoi**: Fichiers de test citant styles.js (texte ou import)
**valeur**: 104 (51 import { css… } ; 16 readFileSync de src/styles.js)
**commande**: grep -rl 'styles.js' src/__tests__ | wc -l ; grep -rlE "readFileSync\([^)]*styles\.js" src/__tests__ | wc -l

### [5]
**quoi**: Fichiers de test lisant une couche src/styles/*.js (top : tokens 22, qualitaet 9, tablet 7, modulPremium 6, ma-start 5)
**valeur**: 30 fichiers
**commande**: grep -rlE 'styles/(…)' src/__tests__ src/modules | wc -l

### [6]
**quoi**: Citations App.jsx:N dans les tests
**valeur**: 142 lignes dans 68 fichiers
**commande**: grep -rn 'App.jsx:[0-9]' src/__tests__ | wc -l ; grep -rl … | wc -l

### [7]
**quoi**: Citations App.jsx:N dans scripts (dont scripts/v10/lauf4)
**valeur**: 430 lignes / 115 fichiers (lauf4 : 178 / 78)
**commande**: grep -rn 'App.jsx:[0-9]' scripts | wc -l ; grep -rn 'App.jsx:[0-9]' scripts/v10/lauf4 | wc -l

### [8]
**quoi**: Citations App.jsx:N dans docs et dans src/diagnose/seiten-abdeckung.json
**valeur**: 29 923 / 80
**commande**: grep -rho 'App.jsx:[0-9]\+' docs | wc -l ; grep -o 'App.jsx:[0-9]*' src/diagnose/seiten-abdeckung.json | wc -l

### [9]
**quoi**: Fichiers de test lisant App.jsx en texte
**valeur**: 344
**commande**: grep -rlE 'legacy/App\.jsx' src/__tests__ | wc -l

### [10]
**quoi**: Fichiers de test épinglant 22520/22521 ; 21440 ; 1901/514/1824
**valeur**: 40 ; 12 ; 8
**commande**: grep -rlE '\b22520\b|22521' src --include='*.test.js*' | wc -l ; grep -rl '21440' … | wc -l

### [11]
**quoi**: Tests lisant App.jsx par index numérique de ligne
**valeur**: 5 fichiers, 6 lignes
**commande**: grep -rnE 'split\("\\n"\)\[[0-9]{3,5}' src --include='*.test.js*'

### [12]
**quoi**: Fichiers de test mentionnant data-anker ; attendant un data-anker="…" littéral
**valeur**: 124 ; 229
**commande**: grep -rl 'data-anker' src/__tests__ | wc -l ; grep -rlE 'toContain\([^)]*data-anker=|toMatch\(/[^/]*data-anker' src --include='*.test.js*' | wc -l

### [13]
**quoi**: data-anker dans src (hors tests) : valeurs distinctes / occurrences / dans App.jsx
**valeur**: 2 813 / 3 159 / 216
**commande**: grep -rhoE 'data-anker="[^"]+"' src --include=*.jsx --include=*.js | grep -v __tests__ | sort -u | wc -l ; grep -c 'data-anker' src/legacy/App.jsx

### [14]
**quoi**: Registre ANCRES-PAR-VUE-LAUF-4.json
**valeur**: 2 803 ancres dans le code, 71 vues, 500 introuvables (04.11.2026)
**commande**: node -e … summe

### [15]
**quoi**: Fichiers de test attendant un className="…" littéral
**valeur**: 233
**commande**: grep -rlE 'toContain\([^)]*className=|toMatch\(/[^/]*className=' src --include='*.test.js*' | wc -l

### [16]
**quoi**: Fichiers utilisant le résolveur _kaskade
**valeur**: 42
**commande**: grep -rl '_kaskade' src/__tests__ | wc -l

### [17]
**quoi**: Fichiers de test exigeant une règle CSS mot pour mot {prop:val} (épingles L) / occurrences
**valeur**: 65 / 185
**commande**: grep -rlE 'styles(\.js|/…\.js)' … | xargs grep -lE '(toContain|toMatch)\(.*\{[a-z-]+:[^}]*\}' | wc -l

### [18]
**quoi**: Fichiers de test contenant une couleur hex littérale / occurrences
**valeur**: 37 / 288
**commande**: grep -rlE '#[0-9A-Fa-f]{6}\b' src/__tests__ --include='*.test.js*' | wc -l

### [19]
**quoi**: css construit : longueur / sans commentaires / règles / @media
**valeur**: 1 783 174 / 1 158 999 / ~12 754 / 526
**commande**: node --input-type=module -e 'import("…/src/styles.js").then(m=>…)'

### [20]
**quoi**: css construit : !important (hors commentaires) / hex (avec commentaires) / rgba / font-weight:900
**valeur**: 99 (plafonds : p2 toBe(99), autres ≤105) / 3 839 (plafond 3 843) / 593 (plafond 601) / 135 (plafond 135, marge 0)
**commande**: idem, match(/!important/g) etc.

### [21]
**quoi**: Corps de styles.js (après `export const css=`, sans commentaires) : hex ; dégradés du css
**valeur**: 1 742 exigé toBe par p2:929 ; 178 exigé toBe par p2:937 (≤180 par wortlaut-556:179)
**commande**: src/__tests__/p2.phasec-premium.test.js:868-937

### [22]
**quoi**: Fichiers de test lisant DISPO_ALLOW (menus/droits)
**valeur**: 116
**commande**: grep -rl 'DISPO_ALLOW' src --include='*.test.js*' | wc -l

### [23]
**quoi**: Fichiers de test : reduced-motion / focus-visible / --tap / contraste ≥4,5 / thème sombre / coque
**valeur**: 8 / 6 / 15 / 24 / 31 / 20
**commande**: grep -rl … src/__tests__ --include='*.test.js*' | wc -l

### [24]
**quoi**: Fichiers de test interdisant `style={{` à un endroit nommé
**valeur**: 16
**commande**: grep -rlE 'not\.(toMatch|toContain)\([^)]*style=\{\{' src --include='*.test.js*' | wc -l

### [25]
**quoi**: Fichiers de test rendant par renderToStaticMarkup / par @testing-library/react / lisant index.html / utilisant _fenster.js
**valeur**: 429 / 4 / 18 / 60
**commande**: grep -rl … | wc -l

### [26]
**quoi**: Citations styles.js:ligne gelées (styles-zitate-verankert)
**valeur**: 37 jetons, 12 lecteurs vivants
**commande**: grep -c '"jeton"' src/__tests__/styles-zitate-verankert.test.js

### [27]
**quoi**: Tests citant la couche hautDeGamme.js (176 lignes, 03.11)
**valeur**: 1
**commande**: grep -rl 'hautDeGamme\|HAUT_DE_GAMME\|--hg-' src --include='*.test.js*' | wc -l

### [28]
**quoi**: Registre seiten-abdeckung.json
**valeur**: 767 lignes (469 + 298), 191 pages, 53 écrans post-Abbildung, pass 694, quote 90,5 %
**commande**: node -e … summe

### [29]
**quoi**: Ancres de bloc dans styles.js (ANKER / fin)
**valeur**: 191 ; 12 fichiers de test coupent la feuille par ces ancres
**commande**: grep -c 'ANKER-\|---- fin' src/styles.js

### [30]
**quoi**: Couches src/styles/*.js : nombre / lignes totales
**valeur**: 31 fichiers / 4 235 lignes
**commande**: ls src/styles/*.js | wc -l ; wc -l src/styles/*.js

### [31]
**quoi**: vite.config.js test
**valeur**: testTimeout 20000, hookTimeout 20000, maxWorkers 4, setupFiles incl. setup-netzsperre.mjs
**commande**: sed -n '160,176p' vite.config.js

## problemes

### [1]
**titre**: Digue font-weight:900 à zéro marge
**detail**: FAIT MESURÉ : la feuille porte 135 `font-weight:900`, le plafond de wortlaut-444-dispo-uniformitaet.test.js:33 est 135. Le premier `900` ajouté par n'importe quelle couche rougit ; les hex sont à 3 839 pour 3 843 (marge 4, comptés AVEC les commentaires : un commentaire qui cite une couleur compte).
**gravite**: haute
**ou**: src/__tests__/wortlaut-444-dispo-uniformitaet.test.js:33-35,92-95

### [2]
**titre**: Trois plafonds en ÉGALITÉ stricte, doublés dans un document relu par un banc
**detail**: p2 exige toBe(1742) hex dans le corps de styles.js, toBe(99) !important et toBe(178) dégradés dans le css construit ; p0 (KETTE) exige que docs/DESIGN-PREMIUM.md annonce les mêmes chiffres. Retirer une couleur en dur (ce qu'une refonte vers les jetons fera massivement) rougit p2 ET p0 tant que le chiffre n'est pas recalé aux deux endroits dans le même commit. Le propriétaire a institué cette double tenue (DESIGN-PREMIUM.md:309-313).
**gravite**: haute
**ou**: src/__tests__/p2.phasec-premium.test.js:929-937 ; src/__tests__/p0.design-premium.test.js:950-1038 ; docs/DESIGN-PREMIUM.md:262-265

### [3]
**titre**: Zeilenneutral : 40 + 12 fichiers épinglent les longueurs, 344 lisent App.jsx en texte
**detail**: Toute insertion de ligne dans App.jsx ou styles.js rougit des dizaines de bancs sans rapport avec la refonte ; 233 fichiers attendent des `className="…"` littéraux et 229 des `data-anker="…"` littéraux (souvent dans App.jsx), 68 fichiers citent App.jsx:N en commentaire ou en assertion, 37 citations styles.js:N sont gelées par styles-zitate-verankert. Conséquence : le monolithe et le gabarit ne peuvent être réécrits en place.
**gravite**: haute
**ou**: src/__tests__/audit-g2/g2-app-quelle.test.js:17 ; src/__tests__/k1sig/signatur-hinweise.test.js:46 ; src/__tests__/styles-zitate-verankert.test.js:280-310

### [4]
**titre**: Épingles L du dessin actuel dispersées dans des bancs Q
**detail**: 65 fichiers (185 occurrences) exigent une règle mot pour mot : `.sec-b{padding:17px 20px}` (design.sektionen-koerper:93), `.sec-h{background:linear-gradient(180deg,#FFFFFF` et `.sec-t` → `#1A2738` (design.kontrast-kopfzeile:96,102), `.shell{display:grid;grid-template-columns:var(--side-w) 1fr;min-height:100vh}` (agenten-11-09:69), `.burger{…44px…}` (agenten-responsive-shell:78), `.side-foot{display:grid!important` (:92), `.modal-weit` 880px (p0:511), `.btn-ghost.sm` 13px (311:57), 62vh/86vh/17ch/min(1080px,100%), `.k2-strip.k2-zusatz{background:var(--flaeche-tief);border:0;border-radius:var(--r-s)}` (444:57), `[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}` (p0:414), les 3 ombres rgba du menu et les 5 jetons du cockpit (489:33-66), `.btn-ics{background:linear-gradient(180deg,` (556:169). Changer un rayon, un rembourrage, un seuil ou l'en-tête blanc des sections oblige à toucher ces bancs un à un.
**gravite**: haute
**ou**: voir inventaire ; grep '(toContain|toMatch)\(.*\{[a-z-]+:' sur les 104 fichiers citant styles.js

### [5]
**titre**: Couleur de marque épinglée en dur dans trois bancs
**detail**: charte4b:351 `C.prim === "#B0893C"` et css contient `#B0893C` ; p0:211 `--tx-gold` clair === "#6F5926" ; p0:259-260 sombre `--st-info` #9CC0EA / `--st-info-fl` #16212E ; design.kontrast-kopfzeile:102 #1A2738. La palette est donc gelée à la valeur, pas seulement au rôle.
**gravite**: moyenne
**ou**: src/__tests__/charte4b.sweep-29-09.test.js:351-352 ; src/__tests__/p0.design-premium.test.js:211,259-260

### [6]
**titre**: Le résolveur hors ligne ne voit pas tout
**detail**: _kaskade.js ignore ~ et + (dit-il), et ne modélise ni le CSS imbriqué, ni :is()/:where() complexes, ni container queries, ni color-mix (HEX_SEUL exige une couleur hex seule : un jeton `color-mix(...)` comme ceux de hautDeGamme.js rend le contraste « non mesurable » → rouge). Une refonte moderne (color-mix, oklch, nesting, container queries) sortirait de l'instrument.
**gravite**: moyenne
**ou**: src/__tests__/_kaskade.js:19-23,42,149-156 ; src/__tests__/p1.schirme-premium.test.js:207 (HEX_SEUL.test(fond))

### [7]
**titre**: La seule mesure au navigateur est hors vitest et sans seuil partagé
**detail**: css-qualitaet-bank.mjs (20 écrans), design-haut/messen.cjs (15 écrans, relevé sans verdict), responsive-fields-smoke.mjs (balisage synthétique) et design.scroll-ueberall (Playwright, 2 cas) ne couvrent qu'une fraction des 209 écrans ; la couverture visuelle réelle du sweep du 29.09 (2 223 captures) n'est pas rejouable au banc. Une refonte n'aura pas de garde pixel automatique.
**gravite**: moyenne
**ou**: scripts/r363/css-qualitaet-bank.mjs:87-112 ; scripts/design-haut/messen.cjs:16-28 ; src/__tests__/design.scroll-ueberall.test.js:82-136

### [8]
**titre**: hautDeGamme.js : couche de refonte non gardée et au milieu de la chaîne
**detail**: La couche du 03.11 qui met en œuvre le concept « haut de gamme » n'est citée que par 1 test et vient avant MA_PREMIUM, MITTEILUNGEN, ZENTRALE_V2, STARTSEITE_FEIN/REAL, MA_PLAN_FEIN, SCROLL_FEIN, DISPO_TEAM, BAUSTELLEN_CHAT, MITTEILUNGEN_CHAT, BREITE_FEIN : à spécificité égale, dix couches la battent.
**gravite**: moyenne
**ou**: src/styles/qualitaet.js:178 ; src/styles/hautDeGamme.js:1-176

### [9]
**titre**: Deux moteurs de cascade, une garde non factorisée
**detail**: charte4b.sweep-29-09 porte son propre résolveur (par choix : « une garde qu'on refactorise est une garde qu'on peut affaiblir ») ; toute évolution de l'instrument (nesting, color-mix) doit être faite deux fois.
**gravite**: basse
**ou**: src/__tests__/_kaskade.js:4-10 ; src/__tests__/charte4b.sweep-29-09.test.js:46-120

### [10]
**titre**: Le registre des pages cite App.jsx par numéro de ligne
**detail**: src/diagnose/seiten-abdeckung.json (80 citations App.jsx:N) est affiché à l'écran par le Master et lu par seiten-abdeckung.test.js ; il devient faux dès qu'App.jsx bouge, même zeilenneutral si le contenu de la ligne change.
**gravite**: basse
**ou**: src/diagnose/seiten-abdeckung.json (zeilen[0].input « App.jsx:12489 , antworte() l.12330-12348 »)

### [11]
**titre**: Banc nommé « n124-keine-systemfenster » absent de src/__tests__
**detail**: Il vit dans src/components/__tests__/n124-keine-systemfenster.test.js (la liste de la tâche le cherchait dans src/__tests__). Pas un défaut, une localisation à connaître.
**gravite**: basse
**ou**: src/components/__tests__/n124-keine-systemfenster.test.js:46-93

## opportunites

### [1]
**titre**: Point d'entrée unique pour la refonte : une couche REFONTE_CSS concaténée en bout de chaîne
**detail**: Ajouter `+REFONTE_CSS` sur la ligne 21440 de styles.js (`\`+TABLET_CSS+QUALITAET_CSS+REFONTE_CSS;`, import sur la ligne 6) ou en queue de BREITE_FEIN_CSS. Zeilenneutral conservé (21 440), `QUALITAET_CSS.endsWith(BREITE_FEIN_CSS)` conservé, la couche gagne à spécificité égale sur toute la maison. Discipline exigée par les bancs : 0 hex (sinon wortlaut-444 PLAFOND_HEX 3 843 et le commentaire compte), 0 !important (p2 toBe(99)), 0 dégradé neuf (p2 toBe(178)) sauf à en retirer ailleurs et à recaler p2 + DESIGN-PREMIUM.md dans le même commit, 0 font-weight:900, aucun accent grave, aucune prose hors commentaire (p1:125-164), media queries en fin de bloc.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert 444 (uniformité), 228 (premium), DESIGN-PREMIUM.md §8 (plafonds qui ne montent pas) ; ne contrarie rien.

### [2]
**titre**: Refonte des valeurs par les JETONS plutôt que par les règles
**detail**: 24 jetons de rôle + ALTBESTAND (--sp-*, --r-*, --sh-*, --tr*, --tap, --lese) sont lus par des milliers de règles ; p0 vérifie automatiquement contrastes, alias et présence dans les deux thèmes. Changer rayons (--r-s/m/l), ombres (--sh-1..3), espacements, interlignes, --side-w (280/236/320 dans tokens.js:48-52) modifie tout le front sans toucher une règle. Limite : la palette CLAIRE doit rester ⊂ C (tokens.js), le sombre ne peut ajouter que 2 valeurs nommées, --tx-gold clair = #6F5926 et C.prim = #B0893C ; une nouvelle teinte passe donc par tokens.js + tableau de DESIGN-PREMIUM.md + p0:243-260.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert 444 (« tailles, polices, couleurs uniformes »), 489 (le cockpit cite des jetons), DESIGN-PREMIUM §4 ; contrarie si l'on veut une autre identité (rejetée par le propriétaire).

### [3]
**titre**: Strangler fig : nouvelle coque autour d'App.jsx, composants neufs hors App.jsx
**detail**: La coque est déjà partiellement extraite (src/modules/schale : mobbar.js, gruppen.js, anker.js, zaehler.js ; hooks/useAppStil.js ; DispoFalten.jsx, PlanungsPanel.jsx). Une nouvelle navigation (fil d'Ariane, recherche globale, barre mobile) se construit en fichiers neufs testés par renderToStaticMarkup (429 bancs le font déjà) et se branche dans App.jsx par remplacement 1:1 de lignes existantes (comme `<AppStil css={css}/>` l'a fait 7 fois sans bouger 22 520). Les 13 fonctions de vue du legacy (agenten-responsive-legacy-dispo:73) doivent garder leur nom et leurs classes-marqueurs.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert 402 (navigation d'ensemble « sans toucher aux droits ni aux menus sacrés (n°60) »), 474/502/556 (ordre des blocs, bande Josan jamais en haut) ; contrarie n°60 si une entrée est retirée/renommée (audit.menues, d5).

### [4]
**titre**: Convertir les épingles L en Q (valeur rendue → rôle rendu) au fil de la refonte
**detail**: Remplacer `.sec-b{padding:17px 20px}` par « .sec-b a un padding ≥ --sp-3 lu par la cascade », `#1A2738` par « .sec-t ≥ 4,5 sur le fond rendu de .sec-h », `linear-gradient(180deg,#FFFFFF` par « fond clair en clair / jeton de surface en sombre », 880px/62vh/86vh/13px par des jetons (--modal-w, --h-lange-liste existe déjà). Chaque conversion se fait dans le même commit que la règle qu'elle libère. Les 65 fichiers sont identifiables par grep.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert DESIGN-PREMIUM §8 (« la forme, pas le pixel ») ; contrarie 489 si l'on touche le cockpit (« ça ne doit plus changer ») : laisser 489 tel quel.

### [5]
**titre**: Pinner la couche hautDeGamme.js et la déplacer en fin de chaîne
**detail**: Un banc p5.haut-de-gamme (même gabarit que p1 : jetons seulement, 0 !important, 0 hex, contrastes des --hg-* par la cascade) et un déplacement de HAUT_DE_GAMME_CSS juste avant BREITE_FEIN_CSS dans qualitaet.js:178 (remplacement 1:1 de la ligne → 178 lignes conservées). Attention : color-mix dans --hg-* n'est pas mesurable par HEX_SEUL ; prévoir une résolution de color-mix dans _kaskade ou des jetons hex miroirs pour la mesure.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert 03.11 (« tout doit être très beau… vraiment haut de gamme ») et 228 ; aucune clause contrariée.

### [6]
**titre**: Étendre la mesure d'écran réelle en garde de refonte
**detail**: css-qualitaet-bank.mjs porte déjà 7 classes de défauts et un verdict ROT/GRÜN sur 20 écrans à 1440/390 ; design-haut/messen.cjs relève les styles calculés de 22 primitives. Étendre SCHIRME aux 209 écrans du registre (ids de vue de DISPO_ALLOW), ajouter 768 et le sombre, écrire stile.json AVANT la refonte comme « photo de référence » et comparer après (diff des styles calculés = la vraie non-régression). Reste hors vitest (localhost, Playwright) : à jouer par la coordination avant chaque train.
**cout**: moyen
**risque_regression**: nul
**respecte_wortlaut**: Sert 228 (« revue des captures »), le sweep du 29.09 et EXT-22 ; aucune clause contrariée.

### [7]
**titre**: Abaisser les trois plafonds en même temps qu'on retire les couleurs en dur
**detail**: Chaque passage d'un écran aux jetons fait baisser hex (1 742 → …), rgba et 900 ; la règle de la maison impose de recaler p2:929-937, wortlaut-444:33-35 ET DESIGN-PREMIUM.md:262-265 dans le même commit (leçon du 08.10 et 12.10). Une refonte « poussée très loin » peut viser hex ≈ déclarations de jetons seulement, 0 font-weight:900 hors --fw-zahl, !important < 99.
**cout**: grand
**risque_regression**: faible
**respecte_wortlaut**: Sert DESIGN-PREMIUM §8 interdit 1-2-4 et 443 (« plus de 900 ») ; aucune clause contrariée.

### [8]
**titre**: Étendre _kaskade.js au CSS moderne (color-mix, :is/:where, nesting) avant d'en user
**detail**: Si la refonte veut color-mix/oklch ou nesting, l'instrument doit les résoudre, sinon les bancs Q (contraste) deviennent muets ou rouges. Ajout dans _kaskade.js seulement (charte4b garde son moteur, borné aux valeurs de 2026-09).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert la doctrine « mesurer plutôt qu'affirmer » ; contrarie la garde de charte4b si on la refactorise (ne pas le faire).

### [9]
**titre**: Alléger la feuille livrée par écran (split) sans toucher styles.js
**detail**: Le css fait 1,16 Mo sans commentaires, injecté une fois (<AppStil>). Les couches de qualitaet.js (4 235 lignes) et une future REFONTE_CSS peuvent être chargées par écran (import dynamique) tout en gardant `css` complet pour les bancs (ils lisent la chaîne, pas le DOM). Garde : design.klassen-existieren lit css + index.html ; perf-0311/css-einmal exige UN <style>.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert la performance téléphone (r355 : « les commentaires ne vont plus au téléphone ») ; aucune clause contrariée si un seul <style> reste.

### [10]
**titre**: Réécrire par remplacement 1:1 et imports empilés : documenter la recette
**detail**: La convention zeilenneutral est éprouvée (App.jsx:15/225/409 ; styles.js:6/21440 ; qualitaet.js:20-21). Toute ligne d'App.jsx qui change de contenu doit être vérifiée contre les 233 fichiers attendant un className et les 229 attendant un data-anker (grep du littéral avant de toucher). Outil : scripts/v10/lauf4/liens.mjs --ancres régénère ANCRES-PAR-VUE après chaque lot.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Sert le LAUF 4 (ancres = contrat du joueur) ; aucune clause contrariée.

## contraintes
- App.jsx reste à 22 520 lignes (wc -l ; 22 521 au split) : 40 bancs ; toute modification par remplacement 1:1 de ligne ou en fin de ligne, imports empilés sur une ligne.
- styles.js reste à 21 440 lignes (12 bancs) et qualitaet.js à 178 (ui-bilanz-qm-breite:36) ; roles.js 1 901, MaDokument.jsx 514, DokumentAnsicht.jsx 1 824 (8 bancs).
- QUALITAET_CSS doit finir par BREITE_FEIN_CSS (ui-bilanz-qm-breite:31) ; styles.js:21440 reste `…+TABLET_CSS+QUALITAET_CSS` (une couche neuve s'ajoute après, sur la même ligne).
- Les 37 citations styles.js:ligne gelées dans styles-zitate-verankert.test.js portent encore leur jeton ; aucune insertion au-dessus de la ligne citée la plus haute (21011) sans recaler.
- Corps de styles.js : hex exactement 1 742 (p2:929) ; css sans commentaires : !important exactement 99 (p2:935, ≤105 ailleurs), dégradés exactement 178 (p2:937, ≤180 wortlaut-556) ; css avec commentaires : hex ≤ 3 843, rgba ≤ 601, font-weight:900 ≤ 135 (wortlaut-444-dispo:33-35) ; docs/DESIGN-PREMIUM.md annonce les mêmes trois plafonds (p0:950-1038) et porte 11 sections, le tableau des rôles, aucun tiret long.
- Jetons : 24 rôles déclarés dans les deux thèmes, ALTBESTAND intact, alias = rôle, palette claire ⊂ C (tokens.js), sombre n'ajoute que #9CC0EA et #16212E, --tx-gold clair #6F5926, C.prim #B0893C présent, --fw-text 600 / --fw-stark 800 / --fw-zahl 900, 6 tailles --t-* sur l'échelle --fs-*, --gitter-spalten 12, --sicher-* = env(safe-area-inset-*,0px), --side-w numérique dans tokens.js.
- Contrastes ≥ 4,5 (encre et deux encres secondaires sur 4 surfaces, statuts, en-têtes de tableau, pastilles, menu) et ≥ 3 pour le liseré de sélection, dans les deux thèmes, calculés par la cascade ; or de marque jamais porteur de texte ; aucune règle fond opaque + texte < 4,5.
- Cibles ≥ 44 px à 375 px (--tap) : .fs-btn, .burger 44×44, fermetures (.sd-x, .*-x), .linkbtn/.soc/.inp sous 621 px, summary d'aide, pieds d'actions ; 32 px seulement sous min-width:621px.
- Focus : outline var(--fokus) sur les contrôles, --fokus différent clair/sombre ; aucun outline:none sans anneau ; prefers-reduced-motion : transition/animation none, scroll-behavior auto.
- Structure : en-têtes de panneaux sticky (top calc(var(--modal-b-klebt|--voile-luft, 0px) * -1)), pieds sticky bottom, thead sticky top 0 avec fond opaque, -tab-wrap overflow auto + max-height en vh, listes bornées max-height:min(Nvh,Npx) + overflow-y:auto au bureau ET au téléphone (vh téléphone ≥ bureau), en-tête hors du corps défilant dans la source, print max-height:none, recette scrollbar thin / gutter stable / --voile-fin unique.
- Aucune couleur en dur, !important, dégradé, font-weight 900/700/bold, font-size px, déclaration de jeton, interpolation ${} ni accent grave dans les blocs WORTLAUT 437/442/444/489/P1/P2/P3 ; aucune prose hors commentaire dans la feuille ; aucun font-size px hors FS_SKALA (sauf 38,42,44,56,72) ; une seule pile de police var(--jf) ; index.html porte la même --jf et la même échelle.
- Classes : toute classe écrite en clair dans src existe dans css (design.klassen-existieren) ; les 71 classes de la phase C, les classes-marqueurs du legacy (table-scroll ts-karten, tbl tbl-karten, kf-liste, kf-item, plan-toolbar, geld-banner reihe, wm-scroll, wm-grid, matrix-scroll, stick, sec, sec-h, sec-b, sec-t, kpis, fsearch, k2-detail, side, side-nav, side-grp, side-grp-items, side-foot, side-schleier, mobbar, burger, shell, main, content, app-bg) gardent leur nom.
- Littéraux de dessin actuellement épinglés (à faire évoluer AVEC leur banc, jamais en silence) : `.sec-b{padding:17px 20px}`, `.sec-h{background:linear-gradient(180deg,#FFFFFF`, .sec-t finit #1A2738, `.modal-weit` 880px, `.btn-ghost.sm` padding-left 13px, Mappe min(1080px,100%)/var(--lese), `.pa2-koerper.pa2-auf{…max-height:86vh`, `.sec-b .table-scroll` 62vh, 17ch, `.shell{display:grid;grid-template-columns:var(--side-w) 1fr;min-height:100vh}`, `.burger{…44px…}`, `.side.no-print` fixed/translateX, `width:min(86vw,var(--side-w-max))`, `.side-foot{display:grid!important`, `[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}`, `.card.hoch{background:var(--flaeche-hoch);box-shadow:var(--sh-3)}`, `.side-grp:not(.mvs-grp) .side-grp-items{max-height:none;overflow:visible}`, place sous la barre mobile 64px, les règles littérales de wortlaut-444 (k2-head, k2-name, daychip.on, k2-luecken.rot, k2-strip.k2-zusatz, geld-banner.reihe, wchip, lbl, b,strong, ef-f-z) et d'agenten-responsive-browser-defauts.
- Seuils de media épinglés : 620/621 (téléphone, TELEFON_HOCH "(max-width:620px)"), 430, 560, 390, 760, 820, 1020/1021 (tiroir, cockpit), 1900, 2400 ; .mobbar display none à 1280.
- Cockpit 489 figé : --kurve-rand/licht/tiefe 140px/seite 0px/rund 22px, couche fixed inset 0 z-index 40 pointer-events none, paliers 1021/1900/2400, 3 ombres rgba du menu (« ça ne doit plus changer »).
- Menus sacrés (n°60) : aucune entrée retirée/renommée, chaque entrée → écran rendu, aucun écran orphelin, accueil autorisé, allow[0] inchangé (datencenter), groupe SMART [lage, assistent, entscheidungen], GF [gfcockpit, berichte], cloisonnements Diagnose/médical/Durchführung, plan + konto partout ; 116 bancs lisent DISPO_ALLOW ; libellés du menu jamais raccourcis.
- Ordre des blocs du Wochenplan : bureau [werkzeug, hinweis, dispo, suche, plan], téléphone [hinweis, werkzeug, dispo, suche, plan] ; dépliants DispoFalte au balisage exact (details.dispo-falte data-anker="dispo.falte"…) ; bande « Josan denkt mit » jamais en haut (bandInDerReihe false) ; chaînes d'App.jsx `const telefonHoch=useTelefonHoch();`, `{!bandUnten&&<JosanBand …`, `{blockReihenfolge(telefon).map(…)}`.
- Ancres : les 2 813 valeurs data-anker (216 dans App.jsx ; data-testid et data-geste aussi) restent posées sur une ligne atteinte par leur vue ; 229 bancs en attendent des littéraux ; le Drehbuch LAUF 4 les cible ; `data-anker="ma-tabbar"`, `data-anker={"ma-tab-"+id}`, `dispo.falte*`, `planung.tiroir-oeffnen`, `schale-mobbar*`, `schale-eintrag-${id}`, `import-vorschau.summe`.
- JSX des composants de coque épinglé mot pour mot (p3 : GRUPPE_JSX aria-expanded/aria-controls/id listeId/data-view/onGo ; MOBBAR_JSX ; LUPE_JSX exactement 2 textOverflow ellipsis et `<b title={r.titel}`) ; boutons de coque sans `style={{` (16 bancs interdisent le style inline à des endroits nommés).
- Pas de <select> natif neuf hors exceptions nommées (459) ; pas de prompt/confirm/alert (n°124, frage()) ; pas de largeur px ni grille px dans le JSX des vues Dispo du legacy ; noms jamais coupés par ellipsis (overflow-wrap break-word, jamais anywhere) ; pastille de cloche gélule.
- Feuille injectée une fois : `<AppStil css={css}/>` exactement 7 fois dans App.jsx, un seul <style id=APP_STIL_ID> ; le build retire > 500 Ko de commentaires et le css sans commentaires reste identique ; lightningcss parse sans warning (aucun commentaire orphelin).
- Exécution : testTimeout 20 s, maxWorkers 4, serrure réseau (aucun hôte distant ; localhost permis) ; les mesures Playwright (css-qualitaet-bank, design-haut, scroll-ueberall) exigent vite en local avec ?dev=dispo|ma.
- Registre des pages : 191 pages, 469 + 298 fonctions, 15 profils, PASS cite un geste, ancre citée existe dans le document ; src/diagnose/seiten-abdeckung.json est relu à l'écran par le Master.

## citations_proprietaire

### [1]
**date**: 08.10.2026, 0 h 03
**mot_pour_mot**: « le compte  mitarbeiter et dispo doit etre egalement etre  redesigner ...version mobile comme dektop..tout doit etre premium chic et beau...les tailles , polices couleurs , beautée doivent etre uniforme dans tout l app...l application doit etre tres acceuillante..et vivante..et transporter la lumiere divine  de JESUS -CHRIST ( dans son kerne) »
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8196 ; cité en tête de src/__tests__/wortlaut-444-dispo-uniformitaet.test.js:2-5 et wortlaut-444-mitarbeiter.test.js:2-4
**statut**: Wortlaut 444 — gardé par deux bancs (digues 900/hex/rgba, bloc .maapp)

### [2]
**date**: 08.10.2026, vers 8 h 12
**mot_pour_mot**: « super genau muss es sein et ca ne doit plus changer »
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8804 ; src/__tests__/wortlaut-489-der-cockpit.test.js:3-4
**statut**: Wortlaut 489 — cockpit figé (5 jetons, paliers 1021/1900/2400) ; épingle L assumée

### [3]
**date**: 07.10.2026
**mot_pour_mot**: « meme a josan denkt mit...il doit avoir partout un system pour scroller...de tell en sorte que tout aie une taille standart et ne devient pas indefiniment long... » et « mais tout doit etre premium ultra beau et raffiné »
**ou**: src/__tests__/wortlaut-442-scroll-ueberall.test.js:2-5
**statut**: Wortlaut 442/443 — listes bornées, voile de fin, recette scrollbar

### [4]
**date**: 07.10.2026
**mot_pour_mot**: « le plannungsassistant ne doit pas etre long en fonction des données.il doit avoir une taille normal..pour resoudre le probleme on peut scroller...faut pas que les infos le rende extrement long »
**ou**: src/__tests__/wortlaut-437-planungsassistent-hoehe.test.js:2-5
**statut**: Wortlaut 437 — .pa2-koerper borné, en-tête hors du corps

### [5]
**date**: 08.10.2026, 4 h 12
**mot_pour_mot**: « C est quoi ca? L application n est pas responsive lorsque le  telephone est en mode vertical.. »
**ou**: src/__tests__/wortlaut-474-portrait.test.js:2-3
**statut**: Wortlaut 474 — ordre des blocs par dispoReihenfolge, dépliants

### [6]
**date**: 08.10.2026, 10 h 45
**mot_pour_mot**: « Qui t a demander de mettre ceci en bas du plannung  dans la version mobile? Ca doit etre en haut du tel »
**ou**: src/__tests__/wortlaut-474-portrait.test.js:8-9
**statut**: Wortlaut 502 — la Dispo repliée AVANT la grille au téléphone

### [7]
**date**: 01.11.2026
**mot_pour_mot**: « Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en début de page. Jamais. … ça rend l'architecture de l'application non conviviale… enlève ça sur toutes les fenêtres en haut de l'écran »
**ou**: src/__tests__/wortlaut-556-josan-nie-oben.test.jsx:4-8 (renvoi docs/ANFORDERUNGEN-WORTLAUT.md, Eintrag 556)
**statut**: Wortlaut 556 — bandInDerReihe false partout ; plafond dégradés ≤180

### [8]
**date**: 01.10.2026
**mot_pour_mot**: « tout ce qui a ete programmer depui lundi est tellement moche en design que ca soit sur l ordinateur ou sur e tel..tout ca doit etre redesigner d urgence... »
**ou**: src/__tests__/wortlaut-311-redesign-fenetre-3.test.js:6-8
**statut**: Wortlaut 311 — Datencenter/Kunden/Pflichten-Deckung, collision .sm

### [9]
**date**: (Wortlaut 459, photo Android)
**mot_pour_mot**: « Partt dans l app ou c est comme ca doit etre rapidement corriger »
**ou**: src/__tests__/wortlaut-459-keine-nativen-listen.test.js:4-6
**statut**: Wortlaut 459 — plus de <select> natif, JosanWahl

### [10]
**date**: 04.09.2026, 20 h 25
**mot_pour_mot**: « rends d'urgence toute l'application mobile responsive, c'est tres tres moche »
**ou**: src/__tests__/agenten-responsive-legacy-dispo.test.jsx:3-4 ; agenten-responsive-shell.test.jsx:4-5
**statut**: Ronde responsive — coque et 13 vues du legacy épinglées à la source

### [11]
**date**: 24.07.2026
**mot_pour_mot**: « dans tout cela tu dois verfier tout les menu de chaque profil .. si ca s integre dans tout les workflow possible »
**ou**: src/__tests__/audit.menues.test.js:2-3
**statut**: Audit des menus — base du n°60 (menus sacrés) ; le libellé exact du n°60 n'est pas retrouvé mot pour mot dans ANFORDERUNGEN-WORTLAUT.md (LECTURE : docs:5128 « le n°60 (les menus existants restent… », docs:6043 « La règle n°60 interdit de raccourcir un libellé du menu », p3.coque:419 « Le menu est sacré (n°60) »)

### [12]
**date**: 08.08.2026
**mot_pour_mot**: « juste la police d'écriture tu l'uniformes dans tous les modules »
**ou**: src/__tests__/design.schrift-einheitlich.test.js:2-3
**statut**: Police unique Inter var(--jf), échelle FS_SKALA

### [13]
**date**: 07.08.2026
**mot_pour_mot**: « EINSTELLUNGEN — VERBRAUCH (AUTO & BUS) … et FUHRPARK — FAHRZEUGE doivent être harmonisés »
**ou**: src/__tests__/design.sektionen-koerper.test.js:4-5
**statut**: `.sec-b{padding:17px 20px}` épinglé

### [14]
**date**: 28.10.2026, ~15:00Z
**mot_pour_mot**: « ajoute la possibilité de scroller dans tous les nouveaux écrans ajoutés… même dans le Stammdaten il y a plusieurs autres écrans »
**ou**: src/__tests__/design.scroll-ueberall.test.js:4-6
**statut**: EXT-22 — Playwright, molette passe à la page

### [15]
**date**: 29.09.2026
**mot_pour_mot**: « il n est pas satisfait du … » (Wilfrid, à l'origine de P0-P3 et de la clause 228 ; texte résumé par les bancs, pas cité en entier)
**ou**: src/__tests__/p0.design-premium.test.js:4-5 ; p1:4-5 ; docs/ANFORDERUNGEN-WORTLAUT.md:6787 « clause 228 « le rendu premium pour tout ce qui… »
**statut**: Clause 228 — langage de design, plafonds, bancs P0-P3

### [16]
**date**: 03.11.2026
**mot_pour_mot**: « Le concept même de l'app doit être repensé pour la rendre addictive — toucher le subconscient. Tout doit être très beau. N'oublie pas que c'est une application consacrée au Seigneur Jésus-Christ. » et « tout doit être très beau … vraiment haut de gamme, dans chaque module, chaque écran » ; « plus soft, plus premium »
**ou**: docs/DESIGN-KONZEPT-HAUT-2026-11.md:3 ; src/styles/hautDeGamme.js:3-4 ; src/__tests__/p2.phasec-premium.test.js:927-928
**statut**: Concept haut de gamme (03.11) — couche hautDeGamme.js, 1 seul test

### [17]
**date**: 30.10.2026, 21 h 30
**mot_pour_mot**: « corrige également les pb de css »
**ou**: src/modules/lohn/__tests__/k1-inhaber-css-schirme.test.jsx:2-3
**statut**: K1-LOHN-AZK-CSS — classes et structure épinglées, zeilenneutral 21440/22520/1901

### [18]
**date**: 11.09.2026
**mot_pour_mot**: « Le PDF entier devient un registre d'exigences. Chaque fonction identifiée dans les 191 pages reçoit une ligne de coverage. » (cahier V10 §16, tranché par Wilfrid : « il doit EXISTER et se LIRE À L'ÉCRAN, dans l'app, par le Master »)
**ou**: src/__tests__/seiten-abdeckung.test.js:4-12
**statut**: Registre des pages — 767 lignes, affiché par le Master

### [19]
**date**: 10.08.2026
**mot_pour_mot**: la boîte de la maison « remplace les fenêtres système — invisibles en WebView native, incapables de dire ce qu'on perd, et validées d'un geste distrait »
**ou**: src/components/__tests__/n124-keine-systemfenster.test.js:4-6
**statut**: n°124 — aucun prompt/confirm/alert