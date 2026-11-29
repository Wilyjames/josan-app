# Relevé : les <label> avec un rond ou une case passent en inline-flex au téléphone (lecture seule)

Règles hostiles, toutes en `display:inline-flex` :
- R1, `src/styles.js` vers l.4864, sous `@media(max-width:820px),(pointer:coarse) and (max-height:500px)` : `label:has(> input[type=checkbox|radio])`, spécificité 0,1,2. Elle joue aussi à la SOURIS dès que la fenêtre fait 820 px ou moins (mesuré à 390 px sans toucher).
- R2, `src/styles/bueroEcrans.js:57`, sous `@media (pointer:coarse)` : `.shell label:has(>input[…])`, spécificité 0,2,2. Elle joue à toute largeur, tablettes comprises.
- R3, à noter : `src/styles/tablet.js:48`, entre 768 et 1180 px : `:is(.ckl,.phc-anr,.kvb,[data-anker=df-volet]…,.maapp,.nbell-wrap) label:has(...)`. Sa spécificité tombe à 0,2,2 dès qu'une classe ou un attribut de la liste correspond, à cause du `:is()`. Seuls ces écrans sont concernés, dont `.maapp`.

## Méthode
- Script AST (@babel/parser) sur 673 fichiers `src/**/*.jsx`, chemins interdits exclus : **134 labels** ont un enfant direct `<input type=radio|checkbox>`. On en trouve 133 radio ou case simples et quelques radio. Les scripts sont dans `scratchpad/agents/radio/`.
- Banc Chromium 156, synthétique : la chaîne des classes ancêtres de chaque label est reconstruite depuis le JSX, puis enveloppée dans `.shell .main .content`, `.maapp` ou `#komm-maquette.teamapp`, avec `.pj` pour la Projektierung. Le style en ligne `display` est reporté. La feuille posée est `css` de styles.js plus toutes les `.css` des modules, les `*Stil.js` et le CSS en ligne de MaFuerDich.
- Deux contextes : bureau 1280 à la souris, téléphone 390 avec isMobile et hasTouch. La règle gagnante et sa spécificité sont lues par CDP `CSS.getMatchedStylesForNode`.
- Je n'ai PAS assemblé les vrais composants par rolldown : ErfahrungAbschnitt et VerwaltungBereich sont trop lourds. Les 2 cas A sont confirmés sur un DOM reconstruit fidèlement depuis le JSX (`confirm.cjs`), avec les vrais libellés de `FUNKTIONS_KATALOG`, sur 6 contextes avec capture.
- Témoin : les listes Kraftstoff déjà corrigées (BelegAblehnen:54, BelegTeilannahme:47/58, `.kf-wahl-liste .dup-tag-wahl`) restent en `grid` au téléphone dans le banc.

## A : listes d'options dont la classe de mise en page est battue. Côte à côte au téléphone, mesuré.

| fichier:ligne | module | classe | règle de la classe (spéc.) | battue par | mesuré (Chromium) |
|---|---|---|---|---|---|
| src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:256 (« Gilt für », `dims.map`) | erfahrung | `kp-a-kopf` | `.kp-a-kopf{display:flex;align-items:baseline;flex-wrap:wrap}` (0,1,0), dans styles.js | R1 (0,1,2) et R2 (0,2,2) | Parent `details.kp-vertagt-box` en bloc. Au bureau : 3 lignes pour 3 options. À 390 au pouce et à la souris : **2 lignes, 2 options côte à côte**. En paysage 844×390 : **les 3 sur une ligne**. Libellé long : le `<span>` passe SOUS la case (flex-wrap). C'est déjà le cas au bureau, mais au téléphone le texte part en plus à gauche, sous la case (capture shot-pouce-390.png). |
| src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:271 (« Quelle », `kandidaten.map`) | erfahrung | `kp-a-kopf` | idem | idem | Display inline-flex au téléphone. 2 sources de longueur réelle restent sur 2 lignes à 390 (le texte est long), mais **se mettent sur une ligne à 844×390**. Avec des libellés courts, côte à côte (banc synthétique : rowT=true). |
| src/modules/verwaltung/components/VerwaltungBereich.jsx:811 (Dokumenttyp → « Voraussetzung für Funktionen », `FUNKTIONS_KATALOG.map`) | verwaltung | `chk` | `.chk{display:flex}` (0,1,0), dans styles.js | R1 et R2 | Le parent `div.reihe` n'a AUCUNE règle `display` (seul `.geld-banner.reihe` existe). Le `style={{flexWrap:"wrap",gap:8}}` en ligne reste donc sans effet. Au bureau : 13 lignes pour 13 cases. Au téléphone 390 : **6 lignes, jusqu'à 3 cases par ligne**. À 320 : 8 lignes. En paysage : 2 lignes, 7 par ligne. Nuance : le flexWrap en ligne laisse croire que l'auteur VOULAIT une rangée de puces. Le téléphone est peut-être plus proche de l'intention que le bureau. À trancher. |

## B : label seule battue, effet faible (la label passe de flex à inline-flex et rétrécit à son contenu)
- `.chk` (0,1,0) : legacy/App.jsx:16746, arbeitsunfall/KrankUnfallFeld.jsx:19, ma/MaPlan.jsx:697 (padding en ligne, pas de display), projektierung/PrueflisteAbschnitt.jsx:96, SystemAbschnitt.jsx:69, WeitereAbschnitt.jsx:84, 123 et 138, verwaltung/BefaehigungFelder.jsx:23 (`lbl chk`, dans un fragment, parent hors fichier).
- dispoteam/komm/KommTeam.jsx:288 `.teamapp .todo{flex}` (0,2,0).
- dispoteam/komm/NeueGruppe.jsx:32 `.teamapp .row{flex;width:100%}` (0,2,0). C'est une liste (`dispo.map(zeile)`) mais elle n'est PAS côte à côte : le `width:100%` garde une ligne par contact. Mesuré : rowT=false.
- notifications/PushOptIn.jsx:144 `.drow{flex}`, unterkunft/UnterkunftBedarf.jsx:192 `.ukb-schalter{flex}`, unterkunft/UnterkunftParameterEditor.jsx:100 `.upe-haken{flex}`. La liste voisine, l.108, est dans un parent flex-column : non touchée.
- Tablette seulement (R3, 768 à 1180 px, non mesuré) : anforderungen/MaFuerDich.jsx:133. `.maapp .fd-punkt{flex}` (0,2,0) perd contre R3 (0,2,2). Une label par `<li>` : pas de côte à côte, seulement la largeur.

## C : non concernées (résumé)
- **Parent flex ou grid** : la label est « blockifiée » et l'inline-flex devient flex, la mise en page ne change pas. Exemples : `dup-tag-wahl` d'App.jsx:12072/12113/12128 (parent `.dup-tag` en flex column), `ueb-posten`, `dok-check`, `uke-feld`, `.uke-beduerfnisse>.chk`, `fz-prot-check`, `.fgrid label`, `kf-item`, `fnl-wahl-zeile`, `km-weiter-ziel`, `dt-anf-ma`, `taa-chk`, `pj-serie-tag` (grille `.pj .pj-serie-tage`), `tb-*`, `lbl` de Material et Tracker, RechteMatrix:99 (parent flex en ligne).
- **Classe déjà en inline-flex** : `k2-marke`, `k2-chk`, `fsearch-chk`, `cst-heute`, `tg-check`, `dka-empf-zeile`, `dt-erledigt`, `jf-kreuz`, `lnp-nur`, `kat-schalter`, `mat-qr-switch`, `ukb-wahl`, `.zr-tage .chk`, etc.
- **Style en ligne avec display** : App.jsx:18077, kraftstoff FreigabeFahrten:28, LeitstandAnfragen:553/585, MeineAnfragen:196, ln LnManagementView:993/1716, RechnungAbgleich:274.
- **Sans classe ni display** : la label est déjà inline au bureau, elle passe de inline à inline-flex. Exemples : TeamleiterBereich:1882/1884/1889/1898 (déjà côte à côte au bureau), BelegStellvertretend:86/105, les cases « no-print » de la Projektierung, KautionSchluessel:91, VerwaltungBereich:2338, etc.
- **Déjà corrigées** : kraftstoff BelegAblehnen:54 et BelegTeilannahme:47/58.

## Limites
- Banc synthétique : les ancêtres fournis par un AUTRE composant (portée extérieure, classes conditionnelles comme `eingebettet ? …`) sont approchés. Les cas A ont été relus à la main (parent réel en bloc, vérifié dans la feuille).
- Toutes les `.css` sont chargées en même temps, y compris celles qu'un drapeau (`ui:*`) n'active pas. L'ordre de cascade diffère un peu de Vite.
- Hors périmètre : fichiers `.js` contenant du JSX, labels reliées par `htmlFor` (non enveloppantes), chemins interdits (lohn, abwesenheit, zeitbefund, stammdaten, urlaub, stundenzettel), `__tests__` et `__vorschau__`.
- Je n'ai pas vérifié que l'écran Erfahrung et l'écran Verwaltung/Dokumenttypen s'ouvrent bien sous `.shell` au téléphone. R1 suffit de toute façon sous 820 px.
- Rien n'a été modifié dans le dépôt.
