## 11 La feuille neuve (das neue Stilwerk) : jetons, couches, fichiers par Ressort

La feuille d'aujourd'hui n'est pas une feuille : c'est une chaîne JavaScript de 1,78 million de caractères construite au chargement, dont l'ordre de cascade n'est lisible qu'à une ligne (`src/styles/qualitaet.js:178`) et dont les plafonds sont tenus à l'unité par des bancs. Tout ce que les chapitres §3 à §8 dessinent (la Ressort-Leiste, les Bausteine, le sombre dessiné, les trois tempos) a besoin d'un endroit où s'écrire sans rouvrir cette chaîne. Ce chapitre décrit cet endroit : six couches nommées, un seul fichier à hexadécimaux, une feuille legacy générée au build, un dossier par Baustein, une feuille par Ressort chargée avec son chunk. Il ne retire aucune variable, aucune classe, aucune règle : il nomme l'ordre, puis il laisse les lots vider l'ancien au rythme des écrans migrés.

### 11.1 L'état mesuré (der gemessene Bestand)

Mesures du 05.11.2026 sur `origin/audit/integration-20261104` (rapport `lesen-css-architektur`, colonne « commande » pour chaque chiffre).

| Fait | Valeur | Où |
| --- | --- | --- |
| Gabarit source | 21 440 lignes, 1 487 855 octets ; `export const css=` l.80, fin de chaîne `+TABLET_CSS+QUALITAET_CSS` l.21440 ; inclusions internes `${SIGNATUR_QUER_CSS}${UK_BEDARF_CSS}` l.21386 | `src/styles.js` |
| CSS construit | 1 783 174 caractères, 24 541 lignes, 12 166 blocs, 39 580 déclarations, 10 280 sélecteurs distincts ; 35,0 % de commentaires (624 175 car.) ; servi 1 158 999 octets (≈ 192 Ko gzip) après le plugin `cssKommentarePlugin` | `scripts/lib/css-kommentare.mjs`, `vite.config.js:3,36` |
| Injection | un `<style id="josan-app-stil">` posé pendant le rendu, jamais retiré ; AuthGate a sa feuille à part (7 164 car.) ; `index.html` porte `--jf` et trois hex de `#boot0` | `src/hooks/useAppStil.js:14-33`, `src/AuthGate.jsx:1045`, `index.html:33-73` |
| Couleurs hex | 1 742 dans le gabarit (plafond `toBe`, `p2.phasec-premium.test.js:916`) ; 3 839 dans le construit pour un plafond de 3 843 (`wortlaut-444-dispo-uniformitaet.test.js:34,93` : marge 4) ; 495 valeurs distinctes | mesure node |
| Palette `C` | 42 hex, interpolée `${C.x}` dans plus de 2 486 règles : figée au build, le thème ne l'atteint jamais | `src/styles/tokens.js:6-25` |
| Sombre | 1 031 blocs `[data-theme=dark]` hors commentaires, 1 814 déclarations, 1 254 hex en dur contre 448 `var()` ; 1 703 sélecteurs clairs à couleur littérale, ≈ 1 038 sans reprise sombre ; filtre global `[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}` ; quatre `!important` sombres sur `th` / `td` | `src/styles.js:1664-1700`, l.1698, l.1672-1673 |
| `!important` | 99 hors commentaires (plafond `toBe`, p2:942), dont 5 légitimes d'impression (l.896-900) ; 0 dans les 30 couches | mesure node |
| Dégradés | 178 (plafond `toBe`, p2:955) ; `--gold` et `--navy` sont eux-mêmes des dégradés (l.1211-1212, l.2167) | `src/styles.js` |
| `:root` | 9 blocs (l.81, 826, 1208, 2166, 5601, 9357, 11124, 20198, 20905, 21195) ; `--r`/`--r2` définis deux fois (14/18 → 16/20 px), `--sh`/`--sh2` trois fois, `--gold` deux fois | `src/styles.js` |
| Trois systèmes de matière | `--r`/`--r2`/`--sh`/`--sh2` (l.81, 1208, 2166) ; `--r-s`/`--r-m`/`--r-l`, `--sh-1..3`, `--tr`/`--tr-slow` (l.5601-5640) ; `--hg-r-*`, `--hg-sh-*`, `--hg-ring`, `--hg-tr` (`hautDeGamme.js:31-48`) → 78 rayons distincts, 309 ombres distinctes, 113 transitions à `.15s` contre 9 à `120ms` | mesure node |
| Jetons | 165 déclarés, 173 cités ; 15 cités jamais déclarés (`--muted`, `--slate`, `--line`, `--line-soft`, `--text`, `--tc`, `--c-gold`, `--c-line`, `--x`…) ; 7 déclarés jamais cités (`--t-display`, `--coque-linie`, `--hg-schatten-stark`…) | mesure node |
| Redéfinitions | `.mainbar` ×17, `.btn-ghost` ×17, `.linkbtn` ×14, `.content` ×13, `.btn-prim` ×12, `.modal` ×11, `.sec` ×10, `.kpi` ×10, `.sec-h` ×9 ; `.maapp .next-card:is(.today…` ×24 | css construit |
| `@media` | 548 sur 40 seuils (620 ×118, 430 ×73, 640 ×40, 560 ×39, 820 ×34, 621 ×24, 760 ×19, 390 ×15, 900 ×13, 1020 ×13 …) pour trois seuils de doctrine (430 / 1020 P0, 620 K1, 640 ui-schrift) | mesure node |
| Couches modernes | 0 `@layer`, 6 `@container` (l.453 ×2, l.16544, `breiteFein.js:73-91`), 414 `color-mix`, 179 `:has(`, 43 `z-index` distincts jusqu'à 10 100, 38 `position:fixed`, 30 `backdrop-filter` | mesure node |
| Ordre de cascade | 30 couches concaténées ; l'ordre des imports (`qualitaet.js:21`) n'est pas l'ordre de concaténation (l.178) ; `maPlanFein.js:13` se dit « dernière de la cascade » avec 8 couches après elle ; `kopfPremium.js` et `wochenplanPremium.js` importés et débranchés (`breiteFein.js:43-45`) | `src/styles/qualitaet.js` |
| Spécificité | les couches récentes se donnent `.shell` (201 fois dans `zentraleV2.js`, 82 dans `hautDeGamme.js`) pour égaler `[data-theme=dark] .x` (0,2,0) et gagner par position | `hautDeGamme.js:14-20` |
| Graisses | 10 valeurs (700 ×285, 800 ×259, 900 ×135 = plafond 135 à marge zéro, 650 ×35, 600 ×117) pour trois nommées | `wortlaut-444:33` |
| Bancs qui tiennent la forme | 10 fichiers exigent 21 440 lignes ; 7 citent `styles.js:NNN` ; 16 lisent la source ; 48 importent `css` ; `design.kein-backtick-in-styles` interdit l'accent grave dans un commentaire ; `r355-css-waisen-kommentare` interdit un commentaire sans ouvreur | `src/__tests__/` |

Ce que cela coûte à l'écran, mot pour mot : « tout doit vraiment être en dark mode, raffiné et premium » (03.11) ne peut pas être tenu tant que 1 703 règles claires portent une couleur que le thème n'atteint pas ; « cohérence absolue » (08.10, charte 453) ne peut pas être tenue tant que `.btn-ghost` est écrit dix-sept fois ; « corrige tous les problèmes de css version desktop et mobile » (04.11) a produit une 30e couche parce qu'aucune règle ne peut être corrigée à sa source sans rougir un banc.

### 11.2 La cible : six couches nommées (sechs Ebenen)

Une seule déclaration, dans `src/styles/grund/ebenen.css`, chargée en premier :

```
@layer tokens, grund, legacy, bausteine, zentralen, korrektur;
```

| Couche | Contenu | Qui écrit |
| --- | --- | --- |
| `tokens` | les propriétés personnalisées, clair / sombre / impression ; le seul endroit à hexadécimaux (§11.3) | L0, puis un seul lot à la fois (DESIGN-PREMIUM §10.1) |
| `grund` | `reset.css` (boîte, `color-scheme`, `:focus-visible` par `--fokus`, barres de défilement), `schrift.css` (Inter, les six rôles `--t-*`, chiffres tabulaires), `bewegung.css` (les trois tempos, `prefers-reduced-motion`), `ebenen.css` | L0 |
| `legacy` | la chaîne `css` d'aujourd'hui, entière, enveloppée telle quelle (§11.4) | personne après L0 (gel, §11.9) |
| `bausteine` | `src/bausteine/<Name>/<Name>.css`, une feuille par Baustein, chargée avec le Baustein | L1, L2, L3, puis le lot qui crée un Baustein neuf |
| `zentralen` | `src/zentralen-css/<ressort>.css`, ce qu'un écran a de propre une fois composé en Bausteine (une grille particulière, une colonne collante) ; `src/schale/*.css` pour la coque | L4 (coque), L15-L28 (un Ressort par lot) |
| `korrektur` | vide par construction ; une règle n'y entre qu'avec un numéro de défaut, une date et la ligne legacy qu'elle rattrape, et en sort quand cette ligne est vidée | hotfix seulement, un train au plus |

**Pourquoi une règle `bausteine` bat toute règle `legacy` sans guerre de spécificité.** Dans une cascade en couches, l'ordre des couches se compare AVANT la spécificité : `.bs-knopf{height:40px}` dans `bausteine` gagne sur `.shell .sec .btn-prim.gross{height:48px}` (0,4,0) dans `legacy`, parce que `bausteine` est déclarée après `legacy`. Les 201 préfixes `.shell` de `zentraleV2.js` et la doctrine « spécificité saine » de `hautDeGamme.js:14-20` n'ont plus de raison d'être dans la feuille neuve : une règle de Baustein s'écrit avec UNE classe. Deux conséquences qu'il faut dire pour qu'une fenêtre ne les découvre pas en rouge :

1. **Les styles hors couche gagnent sur toutes les couches.** Les 1 484 `style={{…}}` du JSX (447 dans `App.jsx`), les `--fs-*` et `--side-w*` posés en ligne sur la racine par `fsVariablen` (`ui-schrift.js:95-130`), la feuille d'AuthGate et le `<style>` de `index.html` sont hors couche : ils continuent de gagner, exactement comme aujourd'hui. Rien ne change pour eux ; mais une règle écrite dans un fichier `.css` qui ne serait PAS dans une `@layer` battrait tout, y compris `korrektur` : le banc d26 (§10) exige que chaque fichier de `src/styles/grund`, `src/bausteine`, `src/zentralen-css`, `src/schale` commence par `@layer <nom>{` et finisse par `}`.
2. **Les `!important` inversent l'ordre.** Une déclaration `!important` d'une couche ANTÉRIEURE gagne sur une `!important` d'une couche postérieure, et toute `!important` gagne sur toute déclaration normale. Les 99 `!important` de la couche `legacy` l'emportent donc sur n'importe quelle règle normale de `bausteine` dès que leurs sélecteurs touchent le même élément. Audit préalable, dans L0, avant la première enveloppe : la liste des 99, chacun avec son sélecteur, sa propriété et ce qu'il bat (le résolveur §11.8 le dit). Trois familles, à mesurer dans L0 :
   - **élément nu** : `[data-theme=dark] th{background:#161C26!important;color:#8D99A8!important;border-color:#28323F!important}` et `[data-theme=dark] td{border-color:#242E3B!important}` (`styles.js:1672-1673`). Une `Tafel` rend des `th` et des `td` : en sombre, ses en-têtes porteraient le hex de 2025 et non `var(--flaeche-tief)`. Ces quatre sont neutralisés dans la couche legacy (§11.7 : la valeur gagnante sans la marque, prouvée au résolveur ; `thead th` cite déjà `--flaeche-tief` à l.9710) : plafond 99 → 95, `docs/DESIGN-PREMIUM.md` §8.2 et `p2:942` dans le même commit. Le filtre `[data-theme=dark] .wchip{filter…}` (l.1698) part de la même façon : une `Marke` ne doit pas être assombrie par un filtre d'une autre génération.
   - **impression** : `.no-print,.side,.mainbar,.toasts{display:none!important}`, `.print-only{display:inline!important}`, `.table-scroll{max-height:none!important;overflow:visible!important}`, `.table-scroll thead th{position:static!important}` (l.896-900). Ils restent : ils servent le papier, et la coque neuve pose les mêmes règles pour ses propres classes dans `src/schale/druck.css`.
   - **classes legacy** (`.side*` ×22 selon §1.2, `.kf-chip` K-1946, les autres) : sans effet sur les Bausteine à condition qu'AUCUNE classe de Baustein ne soit une classe legacy. C'est la raison du préfixe.

**Le préfixe des Bausteine : `bs-`.** Toute classe écrite par `src/bausteine/**` commence par `bs-` (`bs-knopf`, `bs-knopf--prim`, `bs-tafel`, `bs-zeile`), celles de la coque par `schale-` (ancres déjà de ce nom, §3.5), celles d'un Ressort par `z-<ressort>-` (`z-lohn-matrix`). Mesuré : 0 occurrence de `.bs-` dans `styles.js`, `src/styles/*.js` et `App.jsx` aujourd'hui ; le banc d26 garde ce zéro côté legacy et exige le préfixe côté neuf. Un Baustein qui enveloppe un existant (strangler fig, §10) rend ses propres classes ET conserve les anciennes sur le même nœud quand un banc ou une ancre les lit (`mcard` dans la Schichtkarte, `wm-card` dans le Kasten : §5.5, §7.3) : les anciennes règles continuent de s'appliquer dans `legacy` et la règle `bs-*` les recouvre par la couche, sans `!important`.

Coût : moyen (l'enveloppe est une ligne, l'audit des 99 et des quatre neutralisations est le travail). Lot : L0.

### 11.3 tokens.css : le seul fichier à hexadécimaux (die Marken)

`src/styles/grund/tokens.css`, dans `@layer tokens{…}`. Trois blocs, dans cet ordre : `:root{}` clair, `[data-theme=dark]{}` sombre, `@media print{:root,[data-theme=dark]{}}` papier ; puis `@media (prefers-color-scheme:dark){:root:not([data-theme=light]){…}}` qui répète mot pour mot le bloc sombre pour « Standard = système ». Les deux blocs sombres sont identiques par un banc (`d26.dunkel-zwilling`), pas par un renvoi : CSS nesting n'est pas pris pour cible (tablettes de chantier, §7).

**Ce qu'il contient, sans rien retirer (§10.3, DESIGN-PREMIUM §10.3 : « aucune variable n'est renommée ni retirée »).**

1. **Les 24 jetons de rôle P0** (`styles.js:9357-9497`), aux mêmes valeurs clair et sombre : `--grund`, `--flaeche`, `--flaeche-hoch`, `--flaeche-tief`, `--tinte`, `--linie`, `--linie-weich`, `--linie-stark`, `--schleier`, `--akzent`, `--akzent-weich`, `--akzent-tinte`, `--akzent-tx`, `--auf-akzent`, `--tc-aufhellung`, `--fokus`, `--st-{ok,warn,gefahr,info,neutral}` et `-fl`, `--st-voll-tx`, `--nacht-{creme,elfenbein,gold,dunst}`, plus `--tx-body`, `--tx-muted`, `--tx-gold`, `--card`, `--green`. Les 30 contrastes prouvés de `p0.design-premium` sont remesurés sur ce fichier (sonde a9, §10) ; les valeurs sont celles-là, pas d'autres : `#FAF8F4`, `#FFFFFF`, `#1A2738`, `#EAE5DB`, `#B0893C`, `#6F5926`, `#141922`, `#1B222D`, `#232C39`, `#E4EAF2`, `#28323F`, `#D4BC85`…
2. **Les jetons de matière des trois systèmes, ramenés à un par alias.** La règle : le jeton P0 (`--r-s/m/l`, `--r-knopf`, `--r-voll`, `--sh-1/2/3`, `--tr`, `--tr-fix`, `--tr-ein`, `--ring`) est la vérité ; les autres noms restent déclarés et deviennent des `var()` vers lui, sur la valeur la plus proche de celle qui GAGNE aujourd'hui dans la cascade (pas la première écrite).

| Alias (reste déclaré) | Valeur gagnante aujourd'hui | Cible | Écart | Citations |
| --- | --- | --- | --- | --- |
| `--r` | 16 px (l.1208 bat l.81) | `var(--r-m)` 14 px | −2 px | 13 |
| `--r2` | 20 px (l.1208) | `var(--r-l)` 20 px | 0 | 21 |
| `--sh` | `0 1px 2px rgba(26,39,56,.04),0 6px 20px rgba(26,39,56,.06)` (l.2168) | `var(--sh-2)` | flou 20→24 px, 6→7 % | 51 |
| `--sh2` | `0 3px 10px …,0 22px 50px rgba(26,39,56,.13)` (l.2169) | `var(--sh-3)` | 50→56 px, 13→14 % | 11 |
| `--hg-r-karte` 20 | 20 px | `var(--r-l)` | 0 | hautDeGamme |
| `--hg-r-kachel` 16 | 16 px | `var(--r-m)` | −2 px | 2 |
| `--hg-r-feld` 12, `--hg-r-knopf` 12 | 12 px | `var(--r-knopf)` 13 px | +1 px | hautDeGamme |
| `--hg-r-pille` | 999 px | `var(--r-voll)` | 0 | hautDeGamme |
| `--hg-sh-1/2/3` | `color-mix` sur `--tinte` | `var(--sh-1/2/3)` | ombre encre fixe au lieu de `color-mix` ; en sombre `--sh-*` valent `none` (§8 : pas d'ombre en sombre) | hautDeGamme |
| `--hg-ring` | `0 0 0 3px color-mix(--akzent 30 %)` | `var(--ring)` | 30 % → 22 % | hautDeGamme |
| `--hg-tr` | `170ms cubic-bezier(.2,.7,.3,1)` | `var(--tr)` | 0 | hautDeGamme |
| `--tr-slow` 220 ms | 220 ms | `var(--tr-ein)` 200 ms | −20 ms | l.5601 |
| `--gold`, `--navy` | dégradés de marque | restent tels quels (plafond 178, le dégradé de `btn-prim` est « la marque », DESIGN-PREMIUM §8.4) | 0 | — |
| `--h-lange-liste` | `min(60vh,560px)` | `var(--tafel-h)` (neuf, même valeur) | 0 | EXT-22 |
| `--mobbar-h` | 56 px | `var(--daumen-h)` (neuf, même valeur) | 0 | P3 |

Les lignes à écart nul se posent dans L0 sans autre preuve que le résolveur. Les lignes à écart (−2 px de rayon sur 15 citations, 4 px de flou sur 62) se posent AUSSI dans L0, parce que c'est l'ordre d'ENTSCHEIDUNGEN (« ramener les trois systèmes à un ») et parce que chaque Baustein qui remplace ces cartes les dessinera de toute façon en `--r-m`/`--sh-2` ; elles sont montrées au propriétaire sur la planche Musterbuch « Karte » (§6) avant/après. Les 125 `border-radius:999px` et les 113 `transition:.15s` de la couche legacy ne sont PAS réécrits par L0 : ils tombent avec les règles qu'ils habitent (§11.9).

3. **Les 15 jetons cités jamais déclarés** reçoivent une déclaration d'alias pour que la propriété qui les cite cesse de tomber sur `initial` : `--line:var(--linie)`, `--line-soft:var(--linie-weich)`, `--text:var(--tinte)`, `--muted:var(--tx-muted)`, `--slate:var(--st-neutral)`, `--c-gold:var(--akzent)`, `--c-line:var(--linie)`, `--tc:var(--tinte)`. Chaque alias CHANGE un rendu (une déclaration invalide devient valide) : chacun est mesuré au résolveur avant/après et posé seulement si la valeur gagnante est celle qu'un œil attend (une bordure qui apparaît là où le code la voulait) ; les sept autres (`--ruf-oben`, `--sig-h`, `--blr-breite`, `--t-basis`, `--wm-kopf-oben`, `--x`, `--sig-quer-min-b`) sont des fautes de frappe locales : la règle est corrigée à la source dans son lot de Ressort, pas par un alias global.

4. **Les jetons neufs.** Aucune couleur neuve : toutes les valeurs sont dans `C` ou dans le bloc sombre P0.

| Famille | Jetons | Valeurs | Sert |
| --- | --- | --- | --- |
| Graisses | `--fw-grund` 400 ; `--fw-text` 600, `--fw-stark` 800, `--fw-zahl` 900 (existants) | 400 corps ; 600 texte fort, titres, boutons ; 800 chiffres héros et titres de Kopfzeile ; 900 réservé au chiffre de la Lage (plafond 135, marge zéro : aucun 900 neuf) | §8 ; interdits dans les couches neuves : 500, 650, 700, 750, 850 |
| Durées et courbe | `--dauer-fix` 120 ms, `--dauer` 170 ms, `--dauer-ein` 200 ms, `--kurve` `cubic-bezier(.2,.7,.3,1)` ; `--tr-fix`, `--tr`, `--tr-ein` deviennent `var(--dauer-x) var(--kurve)` | les trois tempos du §8 ; `prefers-reduced-motion` : `--dauer-ein` et `--dauer` → 120 ms, `bewegung.css` retire les `transform` | §8 Mouvement |
| Plans | `--z-inhalt` 1, `--z-klebend` 10, `--z-leiste` 30, `--z-kopf` 40, `--z-schublade` 50, `--z-schleier` 8500, `--z-dialog` 9000, `--z-meldung` 9600, `--z-boot` 10100 | choisis DANS les bandes mesurées (voile `.side-ov` 8500, `.modal-bg.frage-bg` 1100, toasts 100, modales 9500-10100) pour qu'un Dialog neuf passe au-dessus d'un écran legacy et sous le boot ; les valeurs legacy ne bougent pas | n°301, n°438, banc `ln-navigation-bleibt-fest` |
| Icônes | `--ic-16`, `--ic-20`, `--ic-24`, `--ic-32`, `--ic-56` ; `--strich` = l'épaisseur de trait de `LinienIcon` (à mesurer dans le composant avant de l'écrire) | Ressort-Leiste 16, Daumenleiste 22 → `--ic-20` + 2 px à mesurer, Abschnitt tuile 24, Ressortseite 56 | §3, §6, §7 |
| Bühne | `--buehne` `#0C1826`, `--buehne-hoch` `#13233A`, `--buehne-linie` `#3A4656`, `--buehne-tx` `#FFFFFF` (= `--coque-tinte`), `--buehne-tx-weich` `#9AA0A8` (= `--coque-tinte-2`), `--buehne-gold` `#D4BC85` (= `--coque-titel`), `--buehne-aktiv-tx` `#0C1826` | la scène bleu nuit (barre, Ressort-Leiste, ModulKopf soudé, Kopf MA) ; identiques dans les deux thèmes comme `--coque-*` (banc `p3.coque` : ne basculent pas) ; en sombre seule `--buehne-linie` se voit (le liseré qui sort la scène du fond, §8) | §3.3, §8 Sombre dessiné |
| Focus | `--ring` (existant, box-shadow) ; `--fokus-rand` `2px solid var(--fokus)`, `--fokus-abstand` 2 px | l'anneau unique des Bausteine interactifs (`outline`), or de nuit sur la Bühne | §8, bancs focus |
| Mesures de coque | `--kopf-h` 56 px, `--leiste-h` 56 px (48 px ≤ 820), `--modulkopf-h` 72 px, `--kopf-stack` `calc(var(--kopf-h) + var(--leiste-h) [+ var(--modulkopf-h)])` posée par la Schale sur `.schale[data-stack]`, `--daumen-h` 56 px, `--werkbank-w` 320 px (300 sous 1600), `--seitenblatt-w` 480 px, `--tafel-h` `min(60vh,560px)`, `--inhalt-max` 1600 px, `--lese` 76 ch (existant) | la règle 457 (`height:calc(100dvh − var(--kopf-stack))`), la Werkbank §5.2, le Seitenblatt §6 ; `--inhalt-max` = le seuil le plus large : en dessous le contenu prend la largeur (04.11 : « tous les écrans doivent bien s'élargir et bien prendre la largeur »), au-delà il se centre (à mesurer contre les 6 règles legacy à 1900/2400 px) | §3, §5, §6 |
| Kasten et MA | `--bordeaux` `#7F1D1D` (= `C.bordeaux`), `--bordeaux-fl` `#FCEEEE`, `--held-rot` (la carte « Nächste Schicht » : valeur lue dans `ma-start.js`, à relever) | §5.5 trois états, §5.11 et §7 : `--held-rot` distinct de `--st-gefahr` | 01.11 « Heldenkarte wieder rot » |

**Le sombre vit ici et nulle part ailleurs.** Aucun sélecteur `[data-theme=dark]` dans `src/bausteine/**`, `src/zentralen-css/**`, `src/schale/**` (banc d26, règle stylelint §11.6) : un Baustein qui parle en jetons est sombre par construction. « Standard = système » demande que la racine ne porte PAS `data-theme` quand l'utilisateur n'a rien choisi : aujourd'hui `App.jsx:931` écrit toujours `light` ou `dark` (`u.theme==="dunkel"?"dark":"light"`). La ligne reste telle quelle jusqu'au lot Mein Konto (L28), qui la remplace une pour une par la lecture d'une troisième valeur ; d'ici là le bloc `prefers-color-scheme` ne s'applique qu'avant la connexion (écran de démarrage, AuthGate), ce qui est à mesurer sur la planche P01 avant L0 pour que l'écran de connexion ne change pas sans qu'on l'ait vu.

**Le papier.** Le bloc `@media print` remet les 24 jetons et `--tx-body`/`--tx-muted` en clair (comme `styles.js:9501-9517`) et pose `--sh-1/2/3:none`, `--buehne:#FFFFFF`, `--buehne-tx:var(--tinte)` : les scènes navy s'impriment en blanc avec leur texte encre (§8 Impression). La garde charte 4B lit « le dernier retour d'impression » : celui de `tokens` vient AVANT celui de `legacy` (l.9501) et porte les mêmes valeurs, donc le dernier lu est identique.

**Le gabarit garde ses déclarations.** Les neuf `:root` de `styles.js` restent dans le texte (zeilenneutral) et donc dans `legacy.css` ; comme `legacy` vient après `tokens`, une valeur déclarée des deux côtés gagne côté legacy. Pour que `tokens.css` soit la vérité, le générateur (§11.4) retire de `legacy.css` les déclarations de propriétés personnalisées posées à la racine (`:root`, `[data-theme=dark]`, `@media print` racine) dont le nom ET la valeur sont déjà dans `tokens.css` ; une déclaration racine absente de `tokens.css` fait échouer le build avec son nom : c'est ainsi que les 165 déclarées y entrent toutes dans L0, et qu'aucune n'y entre ensuite sans être écrite dans le fichier qui a le droit d'écrire une couleur.

Coût : petit pour écrire, moyen pour mesurer (30 contrastes, 15 alias, 4 écarts). Lot : L0.

### 11.4 legacy.css généré au build (die erzeugte Altschicht)

Deux temps, pour que la cascade soit nommée dès le premier train sans que le pipeline change le même jour (réserve de l'ingénieur de la maison : `styles.js` est déjà le chunk `stil` à hash propre, `scripts/lib/chunk-plan.mjs:25,83`, mis en cache par le service worker ; le gain d'octets transférés est nul, le gain réel est l'évaluation JS au boot et l'ordre de chargement).

**Temps 1 (L0, premier commit).** `useAppStil.js` pose `"@layer legacy{" + APP_CSS + "}"` au lieu de `APP_CSS` (l.14 et l.22 : une ligne chacune). Rien d'autre ne bouge ; `appStilSchreibungen()` et le banc PERF 03.11 restent verts (le texte posé une fois ne change pas de nature). Mesuré avant d'écrire : 0 `@import`, 0 `@charset` dans `styles.js` (une `@import` ne peut pas vivre dans un bloc `@layer`).

**Temps 2 (L0, second commit).** `scripts/stil/legacy-css.mjs` :

1. `import("../../src/styles.js")` → la chaîne `css` (1 783 174 car.) ; le texte de `styles.js` n'est ni lu ni réécrit : les 10 bancs à 21 440 lignes, les 7 citations `styles.js:NNN`, les 16 lecteurs de source, les 48 importeurs de `css`, `styles-zitate-verankert` et `r355-css-waisen-kommentare` lisent le même texte qu'avant et restent verts.
2. Retire les commentaires sur la CHAÎNE (postcss : `root.walkComments(c => c.remove())`, puis l'espace blanc selon `cssLeerraumTeil`), pas sur la source : `css-kommentare.mjs` travaille sur l'AST JavaScript des template strings ; ici on travaille sur du CSS. Même résultat attendu : 1 158 999 octets, mesuré par un banc qui compare les deux sorties à l'octet près une fois (`d26.legacy-identisch`).
3. Retire les déclarations racine déjà dans `tokens.css` (§11.3) et échoue si une manque.
4. Enveloppe dans `@layer legacy{…}` et écrit `public/stil/legacy.css` + `public/stil/legacy.json` (`{hash, bytes, gzip}`), hash = sha256 du contenu.
5. Tourne au `buildStart` d'un plugin Vite (`scripts/stil/legacy-css.mjs` exporte `legacyCssPlugin()`, posé dans `vite.config.js` à côté de `cssKommentarePlugin()`) et, en `dev`, à chaque changement de `src/styles.js` ou `src/styles/*.js` (watch), avec rechargement du `<link>`.

`useAppStil.js` ne garde qu'un `<link rel="stylesheet" href="/stil/legacy.css?v=<hash>">` posé dans `<head>` pendant le rendu, idempotent comme aujourd'hui ; `index.html` reçoit `<link rel="preload" as="style" href="/stil/legacy.css?v=…">` écrit par le même plugin (`transformIndexHtml`) pour que la feuille soit en route avant le premier rendu de l'App (pas de passage par l'écran nu : « la main qui travaille retient le rechargement », 16.10, vaut aussi pour l'œil). Le service worker ajoute `/stil/legacy.css` à son noyau précaché (`public/sw.js`, une ligne : il n'est pas sous `/assets/`, donc pas couvert par la règle « hachés = cache d'abord ») et `public/_headers` donne à `/stil/*` le `Cache-Control` long que `?v=` rend sûr (`style-src 'self'` couvre déjà un `<link>`). Poids servi : 1 158 999 octets, ≈ 192 Ko gzip, inchangé ; ce qui disparaît : le chunk `stil` (1,49 Mo de JavaScript évalué au boot, −1,4 Mo de JS dans le bundle, ENTSCHEIDUNGEN §6) et le plugin `cssKommentarePlugin` pour `styles.js` (il reste pour les couches `src/styles/*.js` tant qu'elles existent, puisque leur texte entre dans `css`). Mesure de porte : `scripts/r355/ma-boot-bank.mjs` avant/après, chiffre publié dans `docs/PERF-BOOT-MESSUNG.json` ; aucun chiffre promis ici (à mesurer).

**Bancs à réviser, nommés** (§10) : `k4-chunk-plan.test.js` et `r35-chunk-gruppen.test.js` (le groupe `stil` n'existe plus : ils attendent son empreinte), `r355-css-kommentare-build.test.js` (le plugin ne voit plus `styles.js` au build : le banc teste la fonction, il reste vert ; son assertion sur l'identifiant de fichier est à relire), le banc PERF 03.11 de `useAppStil` (un `<link>` au lieu d'un `<style>` : même idempotence, même compte d'écritures). `AuthGate.jsx:1045` garde sa feuille : elle sert avant la connexion, hors couche, et ne touche aucune classe `bs-`.

Coût : moyen. Lot : L0.

### 11.5 L'arborescence cible (der Baum)

```
src/styles/grund/
  ebenen.css        @layer tokens, grund, legacy, bausteine, zentralen, korrektur;
  tokens.css        @layer tokens{ :root / [data-theme=dark] / print / prefers-color-scheme }
  reset.css         @layer grund{ boîte, color-scheme, :focus-visible, scrollbar, ::selection }
  schrift.css       @layer grund{ Inter, --t-*, font-variant-numeric, .bs-tabellarisch }
  bewegung.css      @layer grund{ les trois tempos, @keyframes communs, reduced-motion }
src/bausteine/<Name>/
  <Name>.jsx        le composant (rend sans effet au montage : 429 bancs renderToStaticMarkup)
  <Name>.css        @layer bausteine{ .bs-<name>… } importé par <Name>.jsx
  muster.jsx        variantes × états × thèmes × 1440/390 pour le Musterbuch (data-anker="muster-<name>-…")
  <Name>.test.jsx   rendu, ancres, 44 px, :focus-visible, deux thèmes (résolveur §11.8)
src/zentralen-css/<ressort>.css   @layer zentralen{ [data-ressort="<id>"] … } importé par le module d'entrée du Ressort
src/schale/*.css                  @layer zentralen{ .schale-… } importé par src/schale/Schale.jsx
src/styles.js, src/styles/*.js    gelés (§11.9) ; évalués par scripts/stil/legacy-css.mjs
public/stil/legacy.css            généré, jamais commité (.gitignore)
```

Règles de chargement :

- `src/styles/grund/*.css` sont importés par `src/main.jsx` dans l'ordre `ebenen`, `tokens`, `reset`, `schrift`, `bewegung` : ils entrent dans le chunk `start` (quelques Ko) et sont présents avant la connexion ; `ebenen.css` DOIT être la première feuille de la page, sinon la première `@layer` rencontrée fixe un ordre partiel.
- Une feuille de Baustein est importée par son `.jsx` ; Vite (`cssCodeSplit`, actif par défaut) l'émet avec le chunk qui contient le Baustein. Pour que les Bausteine ne gonflent pas le boot du Mitarbeiter (14,4 s à froid, §9), `scripts/lib/chunk-plan.mjs` reçoit un groupe `bausteine` (priorité entre `vendor-start` et `geteilt`) : un seul fichier CSS pour les Bausteine, chargé une fois, en cache (L0, `vite.config.js` + `chunk-plan.mjs` ; bancs `k4-chunk-plan`, `r35-chunk-gruppen` révisés dans le même commit).
- `src/zentralen-css/<ressort>.css` est importé par le module d'entrée du Ressort (`src/modules/<ressort>/index.jsx` ou le fichier que `manualChunks` par Ressort désigne, §9) : la feuille arrive avec le chunk du Ressort, le bureau de la Disposition ne charge pas le CSS du Lohn. Deux feuilles de Ressort vivent dans la même couche `zentralen` : à spécificité égale, la dernière chargée gagne, et l'ordre de chargement dépend de la navigation. D'où la règle : chaque feuille de Ressort s'écrit sous `[data-ressort="<id>"]` (attribut posé par la Schale sur `.content`, lu aussi par le banc Falz) et ne nomme jamais une classe `bs-*` sans ce préfixe de portée. Deux Ressorts ne peuvent alors pas se recouvrir.
- Dépôt des dossiers : `src/modules/` porte déjà `fahrgemeinschaft`, `fuhrpark`, `koordination`, `kraftstoff`, `ln`, `lohn`, `material`, `mitteilungen`, `unterkunft`, `projekte`, `statistik`, `stammdaten`, `ma`… ; la table du §11.10 nomme la feuille de chaque lot.

Coût : petit (des dossiers). Lot : L0 crée `grund/`, `zentralen-css/` vide avec un `README` d'une page (les règles du §11.6), `.gitignore` ; chaque lot crée les siens.

### 11.6 Les règles de rédaction (die Schreibregeln)

Elles valent pour `src/styles/grund`, `src/bausteine`, `src/zentralen-css`, `src/schale`. Elles sont tenues par stylelint (absent du dépôt aujourd'hui : `package.json` ne le cite pas ; L0 l'ajoute en dépendance de développement avec `.stylelintrc.json`) et par le banc d26 sur la feuille CONSTRUITE (`dist/`), qui lit ce que le navigateur reçoit et non ce que l'auteur a écrit.

| Règle | Comment elle est tenue | Pourquoi |
| --- | --- | --- |
| Zéro hexadécimal, zéro `rgb()`/`hsl()` hors `tokens.css` | stylelint `color-no-hex` + `function-disallowed-list: [rgb, rgba, hsl, hsla]` ; `overrides` : `tokens.css` exempt ; d26 compte les hex de `dist/**/*.css` hors `tokens` : 0 | « un jeton corrigé ne corrige que ce qui le cite » (DESIGN-PREMIUM §0) ; le sombre par construction (03.11) |
| Rayons, ombres, graisses, durées, z-index, tailles de police par `var()` | `declaration-property-value-disallowed-list`: `border-radius: /^[0-9]/`, `box-shadow: /(px|rgba)/`, `font-weight: /^[0-9]/`, `transition|animation-duration: /(ms|s)$/`, `z-index: /^[0-9]/`, `font-size: /px|rem|em/` ; d26 : compteurs à cliquet | 78 rayons, 309 ombres, 10 graisses aujourd'hui ; charte 453 « cohérence absolue » |
| Pas de `!important` | `declaration-no-important` ; d26 : 0 hors `legacy` | les 99 inversent l'ordre des couches |
| Pas de `[data-theme=dark]` hors `tokens.css` | `selector-disallowed-list: ["/\\[data-theme/"]` avec exemption de `tokens.css` | §11.3 |
| Spécificité ≤ (0,2,0) dans `bausteine`, ≤ (0,3,0) dans `zentralen` | `selector-max-specificity: "0,2,0"` / `"0,3,0"` par `overrides` ; `selector-max-id: 0` | une couche gagne par sa place, pas par son poids |
| `@container` dans les Bausteine, `@media` réservé à la coque | `at-rule-disallowed-list: [media]` dans `src/bausteine/**` sauf dans un bloc `@supports not (container-type:inline-size)` (le repli pour Safari < 16, tablettes de chantier : réserve des utilisateurs) ; `@media` autorisé dans `src/schale/**` et `grund/` ; les seuils de coque sont les six nommés ci-dessous (regex `max-width:(430|620|820|1020|1280|1600)px`) | « mobile responsive … téléphone ET ordinateur » (29.09, 228) ; une Kennzahl s'adapte à sa colonne, pas à la fenêtre (Seitenflügel §6) |
| Pas de `transform`, `filter`, `backdrop-filter` sur la coque ni sur une grille | `declaration-property-disallowed-list` dans `src/schale/**` et sur `.bs-tafel`, `.wm-*` ; les mouvements autorisés : `opacity`, `box-shadow`, `color`, `background-color`, et `scale(.985)` sur `.bs-knopf` seulement | n°301, n°438 (un ancêtre transformé recadre un `fixed`) ; 374 (l'alignement de la grille) |
| `z-index` par jeton `--z-*` | voir ci-dessus ; d26 liste tout `z-index` littéral hors `legacy` | 43 valeurs distinctes aujourd'hui |
| Chaque fichier = une seule `@layer` | d26 : première ligne non vide `@layer <nom>{`, dernière `}` | §11.2 (hors couche = gagne sur tout) |
| Commentaires sans accent grave, sans commentaire ouvert | la règle de `design.kein-backtick-in-styles` et de `r355-css-waisen` ne lit que les `.js` ; les `.css` gardent la même habitude (un bloc peut être recopié dans une couche `.js` pendant la transition sans refermer le literal) ; stylelint `comment-no-empty` | leçon r355 : deux règles « galten nie » |
| Classes préfixées | `selector-class-pattern: "^(bs|schale|z)-"` par dossier | §11.2 (les `!important` legacy) |
| Ancre et focus | chaque Baustein interactif a `:focus-visible{outline:var(--fokus-rand);outline-offset:var(--fokus-abstand)}` et un `data-anker` ; d26 le vérifie par Baustein | bancs LAUF 4, §10 |

**Les six seuils de la coque (die sechs Schwellen).** `BP = {430, 620, 820, 1020, 1280, 1600}`, écrits en `max-width` (le téléphone garde le dernier mot, DESIGN-PREMIUM §10.4), nommés en commentaire dans `ebenen.css` (une propriété personnalisée ne peut pas servir dans une `@media`) :

| Seuil | Ce qui bascule | Seuils legacy fusionnés (parité voisine) |
| --- | --- | --- |
| ≤ 430 | téléphone étroit : Formular 1 colonne déjà sous 620, Daumenleiste texte 10,5 px, Kasten compact | 340, 360, 370, 379, 390, 420, 430, 431 (73 + 15 + 8 + 2 + 4 règles) |
| ≤ 620 | Tafel → cartes, Formular → 1 colonne, Kopfleiste titre une ligne, Werkzeugleiste défilante | 480, 520, 540, 560, 561, 600, 616, 620, 621, 640, 641 (118 + 40 + 39 + 24 + 9 + 6 + 5 + 4 + 1) |
| ≤ 820 | Daumenleiste visible, Ressort-Leiste 48 px, Falten après la grille, Seitenflügel après la liste | 700, 720, 721, 759, 760, 768, 820 (34 + 19 + …) |
| < 1020 | tiroir au lieu de la barre, ☰, loupe dans la Kopfleiste | 899, 900, 980, 1000, 1020, 1021, 1024, 1100 (13 + 13 + 5 + 4 + 6) |
| ≥ 1280 | Seitenflügel 8 + 4, Werkbank ancrée en volet | 1180, 1280 |
| ≥ 1600 | Werkbank 320 px sans rail forcé, `--inhalt-max` | 1400, 1500, 1900, 2400 |

La fusion ne réécrit AUCUNE `@media` legacy (zeilenneutral) : elle dit à quel seuil neuf une règle legacy migre quand son lot la réécrit dans un Baustein ou une feuille de Ressort. Chaque fusion est vérifiée au résolveur aux 93 largeurs (méthode l.2947) et, pour les bandes où la bascule change (620-640 : ≈ 44 règles ; 390-430 : 15 ; 1020-1024 : 9), sur la planche Musterbuch à 630, 410 et 1022 px. La marche de police téléphone `TELEFON_MEDIA` 640 (`ui-schrift.js:371`) et le plancher `messung-k1843` (≥ 390) ne sont pas touchés par L0 ; l'alignement de 640 sur 620 est proposé au lot Mein Konto (Schrift) après mesure, pas décidé ici. Les `@media` de préférence (`prefers-reduced-motion` ×30, `print` ×17, `hover`, `pointer:coarse`) restent libres dans toutes les couches.

Coût : petit (configuration) ; le coût réel est la discipline, tenue par la machine. Lot : L0 (stylelint, d26 dans L5a).

### 11.7 Faire citer les jetons à la place de `C.x` dans la couche legacy (die Altschicht spricht in Marken)

La couche legacy n'est pas abandonnée : tant qu'un écran n'est pas migré, c'est elle qui le peint, en clair et en sombre. La méthode pour qu'elle serve le sombre (03.11) sans attendre son lot, et pour que les plafonds hex descendent, est celle que DESIGN-PREMIUM §10.6 nomme et que la phase D du LAUF 4 a payée dix fois : **reprendre une règle, c'est la faire citer un jeton.**

1. **Règle par règle, zeilenneutral.** La ligne de `styles.js` garde son numéro ; `${C.paper}` devient `var(--grund)` dans la même déclaration ; une reprise `[data-theme=dark] .x{background:#1B222D}` devenue redondante est vidée sur sa ligne (la ligne reste, son contenu devient un commentaire daté « 05.11 : repris par var(--flaeche) l.NNN » sans accent grave). Les 10 bancs à 21 440 lignes, les ancres `== ANKER-x ==` et les marqueurs `---- fin WORTLAUT n ----` ne bougent pas.
2. **Valeur claire identique par construction.** Le bloc P0 déclare `--grund:${C.paper}`, `--flaeche:${C.card}`, `--tinte:${C.ink}`, `--linie:${C.line}`, `--linie-weich:${C.lineSoft}`, `--akzent:${C.prim}`, `--akzent-weich:${C.primPale}`, `--st-ok:${C.green}` … (`styles.js:9400-9440`) : en clair, la règle rend le même pixel. En sombre, elle rend la valeur du jeton, qui est précisément celle que la reprise `[data-theme=dark]` écrivait en dur (le sombre « a été dessiné en dur d'abord, nommé ensuite », §11.1) : la reprise devient redondante mot pour mot.
3. **Table de correspondance** (la seule autorisée ; une correspondance absente = la règle attend son lot) :

| `C.x` | Jeton | Condition |
| --- | --- | --- |
| `paper` | `--grund` | fond de page |
| `card` | `--flaeche` ; `--flaeche-hoch` si la carte porte `--sh-3` | fond de carte |
| `lineSoft` | `--linie-weich` (bordure) ou `--flaeche-tief` (fond) | selon la propriété |
| `line` | `--linie` | |
| `ink`, `ink2` | `--tinte` | texte et icône |
| `body` | `--tx-body` | texte secondaire |
| `slate`, `muted` | `--tx-muted` (texte) ou `--st-neutral` (pastille) | |
| `prim` | `--akzent` (fond, liseré, filet) ; `--akzent-tx` si `color:` sur surface pâle | DESIGN-PREMIUM §4 : « l'or de la marque n'est pas l'or du texte » |
| `primPale` | `--akzent-weich` | |
| `primSoft` | `--akzent` en sombre uniquement ; sur navy : `--buehne-gold` | |
| `shell`, `shell2`, `shell3` | `--buehne`, `--buehne-hoch`, `--buehne-hoch` | scène ; identiques dans les deux thèmes |
| `green/greenSoft`, `red/redSoft`, `amber/amberSoft`, `blue`, `slate` | `--st-ok/-fl`, `--st-gefahr/-fl`, `--st-warn/-fl`, `--st-info`, `--st-neutral` | pastilles d'état seulement (charte 4B.6) |
| `bordeaux`, `bordeauxPale` | `--bordeaux`, `--bordeaux-fl` | Kasten (374) |
| `nacht*`, `wm*`, `sky*`, `lilac*` | aucun : attendent le lot Wochenplan (L6) ou restent | le lilas du Zwilling disparaît au §5.7 |

4. **Preuve au résolveur** (§11.8) : avant/après sur la pile d'ancêtres de chaque sélecteur touché, à 375 et 1280 px, clair et sombre : la propriété gagnante et sa valeur calculée ne changent pas en clair ; en sombre elles deviennent celles du jeton (le résolveur rend la valeur du jeton par `jeton(nom,"dunkel")`). C'est la méthode des 1 057 propriétés gagnantes du Wortlaut 454.
5. **Les plafonds descendent, deux domiciles dans le même commit** : chaque conversion retire au moins un hex du gabarit (plafond 1 742, `p2:916` et DESIGN-PREMIUM §8.1) et un du construit (3 843, `wortlaut-444:34`) ; une reprise sombre vidée en retire un de plus. La marge zéro du 900 (135) et la marge 4 des hex construits sont les deux digues que L0 fait descendre en premier : les quatre `!important` et le filtre (§11.2) = −7 hex, −5 `!important` (99 → 94 ; ENTSCHEIDUNGEN compte 95 : le chiffre exact est celui que le résolveur confirme).

Qui le fait : chaque lot de Ressort (L15-L28) pour les règles legacy des écrans qu'il ne remplace pas par un Baustein (les règles d'un écran migré deviennent du code mort et sont vidées, §11.9) ; L4 pour `.side*`, `.mainbar*`, `.mobbar` (22 `!important` sur `.side*` : la coque neuve ne les rencontre pas, la coque ancienne derrière le drapeau les garde jusqu'à L30). Coût : grand en tout, petit par règle, risque de régression faible (clair identique par construction). Il n'est jamais fait « en un seul passage aveugle » (DESIGN-PREMIUM §10.6).

### 11.8 La sonde `_kaskade.js` étendue à `@layer` (der Kaskadenprüfer)

`src/__tests__/_kaskade.js` (256 lignes) rend, pour une pile d'ancêtres, une largeur et un thème, la valeur gagnante de chaque propriété : spécificité (`spezifitaet`, l.17), ordre, `!important` (`wichtig`, l.125), `@media` (`medienOk`, l.86), jetons racine (`jeton`, l.142 : ignore toute règle dont le parent est une `atrule`). Il ne connaît pas `@layer` : nourri de la feuille construite (`ebenen` + `tokens` + `legacy` enveloppée + `bausteine`), il donnerait la victoire à la règle legacy la plus spécifique là où le navigateur donne la victoire à la couche la plus récente ; et `jeton()` rendrait `null` pour tout jeton de `tokens.css`, puisque `@layer tokens{:root{…}}` est une règle sous `atrule`. Les bancs de cascade mentiraient dans les deux sens. Extension, dans L0, avec ses propres cas de test (`_kaskade.ebenen.test.js`) :

1. **Lecture de l'ordre** : la déclaration `@layer a, b, c;` (atrule `layer` sans bloc) fixe `ORDRE[a]=0, [b]=1…` ; un `@layer x{}` rencontré sans déclaration préalable prend le rang suivant ; les règles hors couche prennent le rang `Infinity` (elles gagnent) ; un `@layer` imbriqué (`a.b`) n'est pas pris pour cible : le banc échoue s'il en rencontre un.
2. **Rang de chaque règle** : en remontant les parents jusqu'à la racine, le premier `atrule` nommé `layer` donne la couche ; `@media` et `@supports` sont transparents pour la couche (ils restent évalués par `medienOk`).
3. **Comparaison des candidats** (l.125-139) : pour deux déclarations normales, `ORDRE` croissant d'abord, puis `spezifitaet`, puis `ordre` d'apparition ; pour deux `!important`, `ORDRE` DÉCROISSANT (la couche antérieure gagne), puis spécificité, puis ordre ; une `!important` bat toujours une normale. C'est la lettre de CSS Cascade 5.
4. **`jeton()` et `regeln()`** : un parent `atrule` de nom `layer` est traversé comme s'il n'existait pas ; `@media` reste exclu de `jeton()` sauf `print`/`prefers-color-scheme` sur demande (`thema="druck"`, `thema="system-dunkel"`) ; `regeln()` rend en plus `ebene` pour que d26 puisse compter par couche (hex par couche, `!important` par couche).
5. **Une entrée commune** `gesamtStil({dist:true})` : concatène `ebenen.css`, `tokens.css`, `reset`, `schrift`, `bewegung`, `legacy.css` (généré) et les feuilles de `dist/assets/*.css` (ou, hors build, les `.css` de `src/bausteine/**` et `src/zentralen-css/**` dans l'ordre d'import) ; c'est elle que d26, Falz et les tests de Bausteine appellent. Le résolveur d'aujourd'hui (nourri de `css` seul) reste disponible et inchangé pour `p0`, `p2`, `p3` : leurs questions portent sur la couche legacy seule et restent justes.

Ce que la sonde ne modélise toujours pas, et pourquoi ce n'est jamais un faux vert (en-tête du fichier) : les combinateurs de frères, la largeur d'un glyphe, le rendu réel. La preuve d'écran reste `scripts/design-haut/messen.cjs` (Playwright, styles calculés) ; le résolveur dit QUI gagne, Playwright dit CE QUE l'on voit. La garde `charte4b.sweep-29-09` garde son propre moteur (c'est une garde : on ne la refactorise pas) et continue de lire `css` règle par règle. Coût : petit. Lot : L0 (fichier `_kaskade.js` et son test ; d26 dans L5a le consomme).

### 11.9 Le gel et la vidange des 30 couches (Einfrieren und Leeren)

**Gel (L0).** Un banc `d26.altschichten-eingefroren` tient, pour `src/styles.js` et chacun des 30 fichiers `src/styles/*.js`, le nombre de lignes et un hash du texte hors commentaires ; il ne rougit pas sur une conversion §11.7 (le hash est recalculé par le lot qui convertit, dans le même commit, avec la liste des lignes touchées), il rougit sur une RÈGLE NEUVE : une déclaration de plus, un sélecteur de plus, un `@media` de plus. Tout ce qui est neuf va dans `bausteine`, `zentralen` ou, avec son numéro de défaut, dans `korrektur`. Les deux couches débranchées : `wochenplanPremium.js` est rebranchée et finie par L6 (ENTSCHEIDUNGEN §8), `kopfPremium.js` reste débranchée (05.11 : « non retenue par le propriétaire ») et son import (`breiteFein.js:43`) tombe avec la couche à L30.

**Vidange (lot par lot).** Une couche est vidée quand TOUS les écrans qu'elle rattrape sont migrés : ses règles ne trouvent plus de nœud (les classes legacy ont quitté le DOM ou sont recouvertes par la couche `bausteine`), le résolveur le confirme sur les écrans restants (aucune propriété gagnante ne change quand on retire la couche), et le fichier devient `export const X_CSS = ""` sous son en-tête daté ; l'import dans `qualitaet.js:21` et la place dans la concaténation l.178 restent (zeilenneutral) jusqu'à L30. `styles.js` lui-même n'est jamais vidé avant L30 : il porte la coque ancienne derrière le drapeau (§10) et les 69 écrans tant que leur lot n'est pas passé.

| Couche (`src/styles/`) | Lignes | Écran(s) qu'elle rattrape | Vidée par |
| --- | --- | --- | --- |
| `tablet.js` | 58 | cibles 44 px tablette, `table.loehne` | L3 (Tafel) + L23 |
| `signatur-quer.js` | 88 | signature paysage | L16 |
| `unterkunft-bedarf.js` | 82 | Unterkunft › Bedarf | L19 |
| `ma-start.js` | 506 | Heute, Plan MA | L12 |
| `material-ux.js` | 75 | radar, Erfahrung | L17 |
| `qualitaet.js` propre (Q1-Q14) | 155 | zébrage, première colonne collante, 17 hex | L3 (Tafel) ; hex → `tokens.css` en L0 |
| `wochenplan.js` | 287 | Wochenplan téléphone | L6 / L8 |
| `startseite.js`, `startseiteFein.js`, `startseiteReal.js` | 156 + 111 + 244 | la Lage, Heute MA | L10 (Lage), L12 (Heute) |
| `lnZentrale.js`, `lnModul.js` | 30 + 122 | LN-Zentrale, module LN | L16 |
| `modulPremium.js` | 184 | Material, Material-QR, Kraftstoff, Unterkunft, Fahrgemeinschaft, Projekte, Papierkorb | L17, L18, L19, L20, L15 (Projekte) ; vidée au dernier |
| `menueZentralen.js` | 73 | barre par Zentralen, pied | L4 |
| `dunkel.js` | 45 | symptômes sombres de 67 écrans | L30 (quand plus rien ne les cite) |
| `maWoche.js`, `maPremium.js`, `maPlanFein.js` | 79 + 132 + 250 | calendrier MA, onglets MA, Plan MA | L12, L13 |
| `hautDeGamme.js` | 176 | `.sec/.kpi/.tbl/.btn-*/.wchip/.inp/.seg/.okrow/.toast/.nav-faden` sous `.shell` | L30 (globale : tombe quand le dernier `.sec` est un `Abschnitt`) |
| `mitteilungen.js`, `mitteilungenChat.js`, `baustellenChat.js` | 113 + 112 + 45 | Mitteilungen, chats | L25 |
| `dispoTeam.js` | 208 | présence, Dispo-Team | L4 (présence Kopfleiste) + L15 |
| `zentraleV2.js` | 192 | scène des Zentralen, `.mod-kopf`, `.ln-kopf` | L4 (Ressort-Leiste, Ressortseite, ModulKopf soudé) |
| `scrollFein.js` | 102 | défilement Projekte, Planungsassistent, Register, voile | L15, L7, L3 ; vidée au dernier |
| `cssSweep0411.js` | 56 | alarmes, lucarne, barre du haut téléphone | L4 + L24 |
| `tutorialSeite.js` | 52 | tutoriel intégré (autre fenêtre) | jamais par ce concept : hors périmètre, non gelée par nous |
| `breiteFein.js` propre | 100 | Wochenbilanz, QM-Übersicht, largeur des Schirme | L15, L27, L30 |
| `kopfPremium.js`, `wochenplanPremium.js` | 120, 149 | débranchées | L30 (suppression), L6 (reprise) |

Coût : petit par couche, mesuré par le résolveur ; le coût est de refuser la 31e. Lot : L0 pour le gel, chaque lot nommé pour sa vidange, L30 pour `styles.js`.

### 11.10 La table des lots (die Lose)

Fichiers disjoints : deux fenêtres n'écrivent jamais le même fichier (§12). Les lots L4-L14 et L29-L30 sont au §12 ; ici ceux qui portent la feuille.

| Lot | Fichiers | Dépend de | Bancs à réviser (nommés) | Critère de rendu | Taille |
| --- | --- | --- | --- | --- | --- |
| **L0 Grund** | `src/styles/grund/{ebenen,tokens,reset,schrift,bewegung}.css` ; `scripts/stil/legacy-css.mjs` ; `src/hooks/useAppStil.js` ; `vite.config.js` et `scripts/lib/chunk-plan.mjs` (groupe `bausteine`, `manualChunks` par Ressort, plugin legacy) ; `index.html` (preload) ; `public/sw.js` (1 ligne), `public/_headers` (`/stil/*`) ; `.stylelintrc.json`, `package.json` (devDependency) ; `src/__tests__/_kaskade.js` + `_kaskade.ebenen.test.js` ; `src/__tests__/d26.altschichten-eingefroren.test.js`, `d26.legacy-identisch.test.js`, `d26.dunkel-zwilling.test.js` ; `.gitignore` ; `src/zentralen-css/README.md` ; `styles.js` l.1672-1673 et l.1698 (§11.2, quatre `!important` et un filtre, zeilenneutral) ; `docs/DESIGN-PREMIUM.md` §8 et `p2.phasec-premium.test.js:942` (plafond) | rien | `k4-chunk-plan`, `r35-chunk-gruppen`, `r355-css-kommentare-build` (identifiant), banc PERF de `useAppStil`, `p2:942` + doc §8.2 | `ebenen.css` première feuille ; `legacy.css` = 1 158 999 octets à l'octet près ; 165 jetons dans `tokens.css`, 0 hex hors lui ; les 30 contrastes P0 verts sur `tokens.css` ; `_kaskade` rend la couche gagnante sur 20 cas ; toute la suite verte (≈ 45 000 cas) ; `ma-boot-bank` publié avant/après | moyen |
| **L1 Bausteine A** | `src/bausteine/{Knopf,Marke,Filterchip,Symbol,Leer,Zaehler}/*` ; registre `LinienIcon` étendu (~90 noms, le fichier du composant) ; `src/lib/zaehler-ton.js` | L0 | aucun legacy (Bausteine neufs) ; `design.klassen-existieren` étendu aux `bs-*` | muster × 2 thèmes × 2 largeurs ; 44 px ; `:focus-visible` ; 0 hex ; `--ic-*` cités ; table de correspondance des 20 classes de bouton dans `Knopf/README.md` | moyen |
| **L2 Bausteine B** | `src/bausteine/{Kennzahl,Abschnitt,Zeile,Hinweis,Feld,Formular,Skelett}/*` | L0, L1 | aucun | idem ; Kennzahl « — nicht gemessen » jamais 0 ; Skelett même géométrie | moyen |
| **L3 Bausteine C** | `src/bausteine/{Tafel,Reiter,Bereiche,Schalter,Dialog,Blatt,Seitenblatt,Frage,Werkzeugleiste,Meldung}/*` ; vidange de `tablet.js`, `qualitaet.js` propre | L0, L1, L2 | les ~30 bancs `max-height/457` restent inchangés ; `tablet.js` et `qualitaet.js` : hash gelé recalculé | Tafel : en-tête collant, `height:calc(100dvh − var(--kopf-stack))`, cartes ≤ 620 ; Dialog : hôte unique, piège de focus, `visualViewport` ; `@media print` par Baustein | grand |
| **L15 Disposition hors Wochenplan** | `src/modules/einsatzsteuerung/**`, `src/modules/projekte/**`, `src/modules/dispoteam/**` ; `src/zentralen-css/disposition.css` ; conversions §11.7 des règles de ces écrans ; vidange `scrollFein.js` (part), `dispoTeam.js` (part), `breiteFein.js` (Wochenbilanz) | L1-L3, L4 | les 24 bancs du fil « PLANUNG › » (le fil parle Ressort), `wortlaut-444-dispo-uniformitaet` (plafonds recalés) | Falz ≤ 360 / 420 ; 0 hex neuf ; plafonds baissés avec doc | grand |
| **L16 Leistungsnachweise** | `src/modules/ln/**` ; `zentralen-css/leistungsnachweise.css` ; vidange `lnZentrale.js`, `lnModul.js`, `signatur-quer.js` | L1-L3, L4 | `ln-navigation-bleibt-fest`, `k1sig/signatur-hinweise` (21 440 inchangé), `r3638/dokumente-*` | idem ; ModulKopf soudé 72 px | grand |
| **L17 Material** | `src/modules/material/**`, `erfahrung/**` ; `zentralen-css/material.css` ; vidange `material-ux.js`, `modulPremium.js` (part Material/QR/Papierkorb) | idem | bancs `tempo-mat-*` (CPU, inchangés), `r3638 K1-BAU-MATUX` | idem ; QR or 56 px | grand |
| **L18 Kraftstoff** | `src/modules/kraftstoff/**` ; `zentralen-css/kraftstoff.css` ; `modulPremium.js` (part) | idem | bancs Kraftstoff-Zentrale (03.11) | idem | moyen |
| **L19 Unterkunft** | `src/modules/unterkunft/**` ; `zentralen-css/unterkunft.css` ; vidange `unterkunft-bedarf.js`, `modulPremium.js` (part) | idem | `k1-ukn/ukn-bedarf` (21 440 inchangé) | idem | moyen |
| **L20 Fahrgemeinschaft** | `src/modules/fahrgemeinschaft/**` ; `zentralen-css/fahrgemeinschaft.css` ; `modulPremium.js` (dernière part → vidée) | idem | — | idem | petit |
| **L21 Fuhrpark** | `src/modules/fuhrpark/**` ; `zentralen-css/fuhrpark.css` | idem | bancs Fahrzeugliste sombre | idem ; 11 tuiles → Ressort-Leiste | moyen |
| **L22 Personal** | `src/modules/stammdaten/**`, `abwesenheit/**`, `pflichten/**` ; `zentralen-css/personal.css` | idem | — | Stammdaten 21 746 px → hauteur fixe + scroll (457) | grand |
| **L23 Lohn & Gehalt** | `src/modules/lohn/**`, `abschluss/**` ; `zentralen-css/lohn.css` ; vidange `tablet.js` (`table.loehne`) | idem | `ext08-tarif-matrix` (21 440 inchangé), `ui-bilanz-qm-breite` | Tafel Lohn : première colonne collante, Summe collante | grand |
| **L24 Controlling** | `src/modules/statistik/**`, `datencenter/**`, `audit/**`, `diagnose/**` ; `zentralen-css/controlling.css` ; `cssSweep0411.js` (alarmes) | idem | — | chiffres héros 800, « nicht gemessen » | moyen |
| **L25 Kommunikation** | `src/modules/mitteilungen/**`, `chat/**`, `anschlaege/**` ; `zentralen-css/kommunikation.css` ; vidange `mitteilungen.js`, `mitteilungenChat.js`, `baustellenChat.js` | idem | bancs 04.11 des chats | Falz Mitteilungen ≤ 360 (contre ≈ 850 aujourd'hui) | grand |
| **L26 Koordination / GF** | `src/modules/koordination/**`, `gemeinsam/**` ; `zentralen-css/koordination.css` | idem, L9 | Zähler-Bank | un seul chiffre par fait | moyen |
| **L27 QM** | `src/modules/notation/**`, `zeitbefund/**`, `dokumentation/**` (à confirmer par `zentralen.js`) ; `zentralen-css/qm.css` ; `breiteFein.js` (QM-Übersicht) | idem | `ui-bilanz-qm-breite` | `@container qmu` repris en Baustein | moyen |
| **L28 Protokoll + Mein Konto** | `src/modules/verlauf/**`, `verwaltung/**` (Konto) ; `zentralen-css/protokoll.css`, `konto.css` ; `App.jsx:931` (une ligne : « Standard = système ») ; réglages `Ressortband`, `Hell/Dunkel/System`, `Schrift` | idem, L4 | bancs Konto (03.11), `agenten-responsive-shell` | `prefers-color-scheme` actif pour « System » ; `TELEFON_MEDIA` mesuré à 620 | moyen |

Ce que chaque lot L15-L28 fait pour la feuille, toujours dans cet ordre : (1) `zentralen-css/<ressort>.css` sous `[data-ressort]` ; (2) les écrans composés en Bausteine ; (3) §11.7 sur les règles legacy restantes du Ressort ; (4) vidange des couches de la table §11.9 qui ne servent plus que lui ; (5) plafonds recalés (doc + banc) ; (6) planche Musterbuch de l'écran, deux thèmes, deux largeurs. La vidange de `styles.js`, de `hautDeGamme.js`, de `dunkel.js` et de `scrollFein.js` attend L30, après la bascule par défaut (Q17).
