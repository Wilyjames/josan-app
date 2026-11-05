## 10 Rien de régressif : la stratégie, les bancs, les épingles (nichts geht verloren)

Le propriétaire a dit le 05.11.2026 : « ton concept ne doit pas être régressif… mais améliorer l'app ». Dans ce dépôt, « non régressif » n'est pas une intention, c'est une quantité mesurée : 4 331 fichiers de test (≈ 45 000 cas) dont une part épingle le dessin d'hier à la ligne près, une seule porte de navigation (`go()`), 3 465 ancres `data-anker`, et un gabarit CSS de 21 440 lignes cité par numéro de ligne. Ce chapitre dit comment la refonte avance sans rien perdre : la coque neuve enveloppe l'app d'aujourd'hui (strangler fig), un drapeau par appareil permet de vivre avec les deux coques, les bancs de qualité tournent sur les deux, les épingles du dessin d'hier sont remplacées par un banc du dessin d'aujourd'hui, et chaque lot livre ses bancs réécrits avec son document dans le même commit.

### 10.1 Les invariants, écrits comme des règles vérifiables

Les invariants d'ENTSCHEIDUNGEN §0 ne sont pas des vœux ; chacun est une règle qu'un banc peut rendre rouge. La table dit la règle, la mesure, et le banc qui la tient aujourd'hui ou qui la tiendra (§10.5).

| Invariant (mot du propriétaire, date) | Règle vérifiable | Banc |
| --- | --- | --- |
| Aucun écran, geste, information, menu, droit retiré ; rien renommé (n°60, 04.08.2026) | Les 68 entrées de `NAVG` (`src/legacy/App.jsx:3426-3500`) gardent `data-view` et `data-anker` dans le DOM des DEUX coques ; chaque `view` ouvre le même écran ; `zentraleSicht` et `DISPO_ALLOW` ne sont lus que par le code existant ; aucun import de `lib/roles.js` dans `src/bausteine/` ni `src/schale/` | `zentralen.test.js` (11 essais), `agenten-konf2-s02` (`data-view`), p3.coque (86 essais), banc neuf `schale-griffe` (§10.2) |
| Allemand seul | Aucune chaîne neuve hors des mots du menu et des écrans ; `i18n.js` reste une identité (`r3637-ma-plan-schirm` l.297) | banc existant, inchangé |
| Identité : `#0C1826` / `#13233A`, `#B0893C` (`#6F5926` texte, `#D4BC85` nuit), `#FAF8F4`, Inter | `tokens.css` est le SEUL fichier à hexadécimaux hors `styles.js` ; `charte4b:351` `C.prim === "#B0893C"` ; p0 : 24 jetons de rôle dans les deux thèmes, `--card === --flaeche`, `--green === --st-ok`, `--akzent-tx === --tx-gold === #6F5926` (l.181-214) | p0, charte4b, d26 (`0 hex hors tokens`) |
| Les Zentralen restent le principe d'organisation (03.11) | Un écran = UNE Zentrale principale ; la bande suit les droits ; la bande est montée une fois avant les écrans | `zentralen.test.js` l.17, 63, 74, 83 |
| Données et serveur intouchés | Aucun fichier sous `src/data/`, `supabase.js`, `public/sw.js` dans un lot de la refonte ; `netzsperre.test.js` reste vert | `setup-netzsperre.mjs` |
| Contraste 4,5, cibles 44 px, focus visible, reduced-motion | Les 30 contrastes de p0 remesurés sur les valeurs LUES ; `.fs-btn` 44 × 44 à 375 px ; aucun `outline:none` sans anneau (DESIGN-PREMIUM §8 n°8) ; `prefers-reduced-motion` → opacité seule | p0, p2, charte4b, `wortlaut-444` l.80, d26 (`:focus-visible` par Baustein interactif) |
| « Josan ne doit jamais être en début de page. Jamais. » (556, 01.11) | Exactement une bande active dans `.content`, après le dernier écran ; `bandInDerReihe(…) === false` partout | `wortlaut-556-josan-nie-oben` (14 essais) : reste vert tel quel |
| « Jamais un zéro inventé » (n°450) | `Kennzahl` et `Zähler` rendent « — » + `title` quand la source est muette ; Zähler-Bank : un seul nombre par fait | p3.coque l.267, 297, 308, 378 ; Zähler-Bank (§10.5) |
| « Le refus s'explique » (11.08) | `go()` reste la seule porte, son refus va au Verlauf ; `title` du bouton désactivé = la phrase du toast | bancs `rechte-leben`, règle 5 de DESIGN-PREMIUM |
| Carte rouge « Nächste Schicht » et cartes verticales (01.11) | `ma-start.js:362` inchangé ; jeton `--held-rot` distinct de `--st-gefahr` ; `.mcard` conservée | `wortlaut-556` l.112, `r3637-ma-plan-schirm`, `hotfix-0311-ma-woche` |
| Rien de religieux sans le mot du propriétaire (446) | Verset du jour : Q11 seulement ; `tagesvers.js` côté MA inchangé | lecture, pas de banc neuf |
| Les barres restent fixes (03.11, n°301 / n°438) | Aucune couche de module ne pose `position`, `z-index`, `transform`, `filter` sur `.side` / `.mainbar` ni sur un ancêtre de `.modal` ; `.shell` sans `transform` / `filter` | `ln-navigation-bleibt-fest` (2 essais), `n301-das-kreuz-lag-unter-der-kopfzeile`, étendu à `src/schale/` et `src/bausteine/` |

Coût : nul en code, petit en bancs (la colonne « banc neuf » est dans L5a). Lot : L5a pour les bancs, chaque lot pour sa ligne.

### 10.2 La stratégie strangler fig : la coque neuve enveloppe, elle ne remplace pas

`PLAN-V2.md` §4.1 (racine du dépôt) décrit la voie de la maison : « `legacy/` (App.jsx intact pendant la migration) », « strangler fig en 5 paliers », « modules extraits un à un ». La refonte prend le même chemin, au niveau du JSX et au niveau du CSS.

**La coque neuve vit hors d'App.jsx.** `src/schale/` porte `Schale.jsx` (la racine : `Wurzel`), `Leiste.jsx` (barre + rail 72 px), `Kopfleiste.jsx` (56 px, fil-titre, période, présence · cloche · aide · compte), `KontoMenue.jsx`, `Waechter.jsx` (les sept gardiens sortis du `<header>`), `Daumenleiste.jsx` (quatre cases + Mehr, règle déclarée dans `src/modules/schale/mobbar.js` qui existe déjà et n'est branché nulle part), `Schublade.jsx`, `Ressortseite.jsx`, `drapeau.js` (§10.3) et `griffe.js` (la liste nommée des poignées qu'App.jsx passe). La Ressort-Leiste n'est pas un fichier de `src/schale/` : c'est `ZentraleBand.jsx` (`src/modules/gemeinsam`) dans son mode `data-kompakt` généralisé et redessiné sur navy (§3.3), qui lit le mode de coque dans un contexte.

**Trois points d'insertion dans App.jsx, et pas un de plus.** Le fichier fait 22 520 lignes (`wc -l src/legacy/App.jsx`), 40 bancs l'exigent exactement (§10.5). La règle : chaque point remplace une ligne par une ligne, ou bien le banc d'épingle est révisé en connaissance de cause dans le même commit, avec son document. « Zeilenneutral à 100 % » n'est pas promis : il est tenu là où il coûte peu, et dit là où il ne l'est pas.

| Point | Ligne aujourd'hui (`src/legacy/App.jsx`) | Ce qui change | Compte des lignes | Lot |
| --- | --- | --- | --- | --- |
| 1 · la coque Disposition | l.5219 `return(<div className="shell">` ; sa fermeture `</div>)` vers l.6220 | `return(<Schale.Wurzel griffe={{go,view,nav:NAV,navg:NAVG,drole,allow,theme,setTheme,…}}>` sur UNE ligne (longue : App.jsx en porte déjà de plus longues, l.11950), fermeture `</Schale.Wurzel>)`. En mode `alt`, `Wurzel` rend exactement `<div className="shell">{children}</div>`. En mode `2026`, il rend la Leiste, la Kopfleiste, la Daumenleiste, la Schublade et `<Waechter/>`, puis SES ENFANTS sauf les quatre pièces de l'ancienne coque qu'il reconnaît par leur classe de premier niveau (`side`, `mainbar`, `nav-faden`, `mobbar` : liste déclarée dans `griffe.js`, pas devinée) ; `.content`, les toasts, l'hôte des modales, le `JosanKnopf` passent tels quels | 2 lignes remplacées 1:1 : 22 520 tenu | L4 |
| 2 · le Wochenplan | l.11950 `maxH={openBi!=null?mosaicH:null}` ; l.12183 l'ouverture de `<div className="k2-detail" id="k2-detail">` | `maxH={kastenLadeMaxH(openBi,mosaicH)}` (fonction pure exportée par `src/lib/planung/dispoReihenfolge.js`, ajoutée sur la ligne d'import déjà présente) ; `<KastenLade modus={…}><div className="k2-detail" id="k2-detail">` sur la même ligne, fermeture concaténée. `wortlaut-474-portrait` ② continue de trouver `className="k2-detail" id="k2-detail"` dans le bloc `plan` | 2 à 3 lignes 1:1 : 22 520 tenu | L7 |
| 3 · la coque Mitarbeiter | l.19780 `return(<div className="maapp">` ; `<nav className="tabbar" data-anker="ma-tabbar">` l.19914 reste en place | `return(<MaSchale.Wurzel griffe={…}>` ; le Kopf MA (logo, date · KW, nom, Notfall, cloche, loupe, Abmelden) est rendu par `src/modules/ma/MaKopf.jsx` ; la zone MA l.19530-22132 est UN lot qui peut déplacer des lignes à l'intérieur de la zone | le compte 22 520 est RÉVISÉ par L12 dans le même commit (les 40 bancs reçoivent la nouvelle valeur, `docs/` la note) | L12 |

Pourquoi les poignées (Griffe) et pas un contexte global : les gardiens, la cloche, le sélecteur de semaine, le thème, Abmelden vivent dans la fermeture d'App.jsx ; une coque qui les rend ailleurs doit recevoir ces fonctions, et une ligne qui les nomme toutes est lisible par un banc (`schale-griffe.test.js` : chaque poignée de `griffe.js` est présente sur la ligne 5219, et aucune poignée n'est passée qui ne soit déclarée). Ce que la coque neuve ne reçoit jamais : un droit calculé par elle. Elle lit `allow` comme la coque d'aujourd'hui, et un banc interdit tout import de `lib/roles.js` sous `src/schale/` et `src/bausteine/` (angle mort nommé par l'ingénieur : « rien ne dit que le Baustein ne doit JAMAIS décider d'un droit »).

**Les Bausteine enveloppent les composants existants.** `Kennzahl` garde la façade des 7 `Kpi` (`l, v, c, ic, onOpen` : `App.jsx:915`, `RechnungAbgleich:29`, `LeitstandBericht:15`, `DiagnoseView:1522` + 3 alias) ; `Leer` garde celle d'`Empty` / `LeerOderFehler` (`App.jsx:922`) ; `Abschnitt` enveloppe `Sec` et ses 228 copies sans changer leurs ancres ; `Schichtkarte` enveloppe `.mcard` (classes et ancres conservées) ; `Kasten` enveloppe `.wm-card`. Règle de rendu : un Baustein rend sans effet au montage, parce que 429 bancs rendent par `renderToStaticMarkup` et ne jouent aucun `useEffect` ; le banc d26 rend chaque Baustein par `renderToStaticMarkup` et exige une sortie non vide et identique en clair et en sombre (le thème est un attribut, pas un rendu).

**Les feuilles neuves s'ajoutent en bout de chaîne, puis en couches.** Première vague (L0) : `src/styles/grund/tokens.css` et `grund.css`, les feuilles de Bausteine et de Ressort viennent APRÈS `QUALITAET_CSS` dans l'ordre d'injection, là où `menueZentralen.js` et `breiteFein.js` ont déjà appris à recouvrir sans réécrire (`ui-bilanz-qm-breite` l.30 : « `BREITE_FEIN_CSS` est la dernière pièce de `QUALITAET_CSS` »). Seconde étape (L0 encore, après mesure des 99 `!important`) : `@layer tokens, grund, legacy, bausteine, zentralen, korrektur` (§9/§11) ; la feuille d'hier est enveloppée dans `@layer legacy { … }` sans que son texte change.

**`styles.js` n'est jamais réécrit.** Il reste 21 440 lignes, ses 37 citations `styles.js:NNN` restent gelées (`styles-zitate-verankert`, 37 entrées `citee`), ses blocs `== ANKER-x ==` et `---- fin WORTLAUT n ----` restent lisibles par p0, p2, p3, `wortlaut-444` et `wortlaut-474` ⑥. Les 30 couches `src/styles/*.js` sont gelées (plus aucune règle neuve n'y entre) puis vidées lot par lot quand l'écran qu'elles rattrapent est migré, chaque vidage déplaçant d'abord l'épingle correspondante vers d26 (§10.7). Le fichier `legacy.css` généré au build (`scripts/stil/legacy-css.mjs`, L0) évalue `styles.js` : la source lue par les 12 bancs reste la même ; ce qui change est l'enveloppe, pas le texte.

Coût : moyen (L4 : la coque ; L0 : la chaîne CSS ; L7 et L12 : leur point). Ce que le propriétaire y gagne : il peut ouvrir la coque neuve demain sur un appareil et revenir en un geste.

### 10.3 Le drapeau par appareil : `josan.schale`

Le propriétaire doit pouvoir « vivre avec » la coque neuve avant de la donner à tous. Le drapeau se lit par appareil, jamais par compte, parce que le serveur n'a rien à savoir d'un dessin.

| Pièce | Forme | Où |
| --- | --- | --- |
| La clé | `localStorage["josan.schale"] ∈ {"alt","2026"}` ; toute autre valeur = `alt` (comme p3.coque l.215 : « une valeur douteuse dans la clé ne devient pas un choix ») | `src/schale/drapeau.js`, pur, testé hors DOM |
| L'adresse | `?schale=2026` ou `?schale=alt` écrit la clé puis se retire de l'URL (comme `?dev=`) ; valable sur `/plan`, `/ma/plan`, toute adresse N1 | `drapeau.js`, lu AVANT le premier rendu dans `main.jsx`, pour qu'aucune image ne parte dans la mauvaise coque |
| Le réglage | Mein Konto › Anzeige : « Oberfläche : Bisherige (Standard) · Neue Schale 2026 », avec la phrase « gilt nur für dieses Gerät » ; le même réglage dans Profil › App du Mitarbeiter | `src/modules/stammdaten` (Mein Konto) et zone MA (L13) |
| Le défaut | `alt` jusqu'au lot L30 ; L30 passe le défaut à `2026` et garde `alt` accessible par la clé pendant deux trains (Q17 : vitrine → téléphone du propriétaire → bureau → tous) | L30 |
| Ce que le serveur ne sait pas | Rien : aucun champ `profiles.einstellungen`, aucune colonne, aucun événement ; le drapeau ne voyage pas entre appareils (lecture (c) de Wilfrid du 21.10.2026 : `josan:anzeige` « meurt avec le poste », même doctrine) | `lib/geraete-konto.js` inchangé |
| Les deux coques dans les bancs Q | Chaque banc Q qui rend la coque (jsdom, Playwright) est joué DEUX fois par un `describe.each(["alt","2026"])` ; la valeur se pose par `drapeau.setzen()` avant le rendu ; un rouge en `2026` bloque le train comme un rouge en `alt` | L5a pose l'outil `_zweiSchalen.js` ; chaque lot y branche ses bancs |

Au support : deux collègues peuvent voir deux coques. Parade (§10.8) : les ancres `data-anker` et le fil « Disposition › Wochenplan » sont identiques dans les deux coques, et la ligne « Oberfläche » de Mein Konto dit laquelle est allumée ; le diagnostic (`Diagnose`) l'affiche aussi.

Coût : petit. Lot : L4 (clé, URL, outil des bancs), L13 (réglage MA), L30 (défaut).

### 10.4 Le lot vitrine : la porte de validation du propriétaire

Le propriétaire a refusé ce matin une autre identité (« ça ne vaut pas la peine ») et débranché la couche « éclatante » : il juge sur un écran complet, pas sur un Musterbuch. La vitrine est le premier moment où il VOIT la refonte, et c'est une porte : rien de la vague 2 ne part avant qu'elle soit passée.

| La vitrine | Contenu | Lots qui doivent être fusionnés | Mesure de porte |
| --- | --- | --- | --- |
| Lage | salutation deux lignes, Nächster Schritt minimal (« Öffnen → »), portes citant l'Arbeitsvorrat, Ressort-Leiste Assistenz sous la salutation, Josan en bas | L0, L1, L2, L4, L9 | Falz ≤ 360 / 420 ; Zähler-Bank verte ; Lumière : 1 prénom, ≤ 2 ors, 1 scène |
| Wochenplan | première case ≤ 320 / 300 px, grille collante + sous-grille, Kasten 4 zones, 3 états, densités, Werkbank fermée par défaut | L0, L4, L6 (L7 ouvre la Werkbank et le tiroir : vague 2) | `wochenplan-schirm-bank.mjs` T1-T11 verts + mesure `y` ; `wortlaut-474-portrait` vert |
| Un Ressort complet | Leistungsnachweise (`einzeln`, ModulKopf soudé 72 px, Kopfzeile, Werkzeugleiste, Tafel, Hinweise triés) | L0-L4 + L16 avancé de la vague 3 | Falz ; Lumière ; d26 : 0 hex hors tokens dans `zentralen-css/ln.css` ; `ln-navigation-bleibt-fest` vert |

Le propriétaire regarde la vitrine à 1440 et à 390, clair et sombre, sur son appareil avec `?schale=2026`. Son mot ouvre la vague 2 ; son refus ne coûte que la clé : l'app d'aujourd'hui n'a pas bougé.

Coût : nul en code (c'est un ordre de fusion), moyen en coordination. Lot : le train qui suit la vague 1.

### 10.5 Les bancs : qualité gardés, contrastes remesurés, épingles remplacées

Trois familles. (Q) les bancs de QUALITÉ mesurent ce que l'utilisateur vit : ils restent et tournent sur les deux coques. (C) les bancs de CONTRASTE mesurent des valeurs de jetons : ils sont remesurés sur `tokens.css`. (L) les bancs qui épinglent la FORME du fichier (lignes, texte littéral, plafonds exacts) gardent la feuille d'hier et sont remplacés, pour la feuille neuve, par d26.

**(Q) Les bancs de qualité, gardés et joués sur les deux coques.**

| Banc | Ce qu'il tient | Essais | Sur les deux coques |
| --- | --- | --- | --- |
| `p3.coque.test.js` | repli des groupes, compteurs (zéro se tait, inconnu se dit, > 99 rien ne se perd), les quatre de la barre mobile (jamais davantage, jamais sous le pouce, motif DIT), magasin de l'appareil, cascade de la coque à 375 / 1280, deux thèmes | 86 | oui : `Daumenleiste` lit `mobbar.js`, mêmes règles |
| `agenten-responsive-shell.test.jsx` | tiroir fixe fermé par défaut, voile sous 1021 px, ☰ 44 px, pied atteignable, fermeture au choix / voile / Échap, actions 44 px, `.content` 10 px sous 560, aucune taille en px hors `--fs-*` | 25 | oui ; l'essai l.114 « le titre n'est plus tronqué : il passe à la ligne, avec un plancher » est RÉVISÉ (Kopfleiste 56 px, une ligne, ellipse avec `title` : Q3) |
| `lauf4/harmonie-mobbar.test.js` | bouton actif de la barre du pouce ≥ 4,5 en clair (`--akzent-tx`), 8,63 en sombre, une seule règle porte la couleur | 6 | oui ; RÉVISÉ pour 4 cases + Mehr et pour la hauteur 56 px + zone sûre |
| `lauf4/harmonie-coque-menu.test.js` | les noms du groupe « Mitarbeiter-Ansicht » se lisent en entier ; la navigation ordinaire garde son ellipse ; `.kst-sr` 1 × 1 px | 8 | oui, inchangé : la Leiste rend les mêmes `.side-nav button>span` |
| `zentralen.test.js` | un écran = une Zentrale ; la bande suit les droits ; montée une fois | 11 | oui, inchangé |
| `ln-navigation-bleibt-fest.test.js` | aucune couche LN ne décroche les barres ; `.side` et `.mainbar` restent collées | 2 | oui ; étendu : la liste `FEUILLES` reçoit `src/zentralen-css/ln.css` et `src/schale/*.css` |
| `wortlaut-556-josan-nie-oben.test.jsx` | une bande, après le dernier écran, compacte ; aucune au-dessus ; dans les deux coques (« der J-Knopf bleibt in beiden Schalen », l.92 : le banc connaît déjà deux coques) | 14 | oui, inchangé |
| `n301-das-kreuz-lag-unter-der-kopfzeile`, n°438 | la modale n'est pas recadrée par un ancêtre transformé ; `.content>*` n'est pas un bloc conteneur | — | oui ; `Dialog` (hôte unique) y ajoute un essai |
| `wortlaut-474-portrait.test.js` | ordre des blocs par `dispoReihenfolge`, dépliants au téléphone, « au bureau aucun nœud de plus », bloc 474 aux jetons | 24 | oui ; RÉVISÉ pour le drapeau Werkbank (ci-dessous) |
| `css-einmal.test.jsx` | un seul `<style>` dans `<head>`, 7 `<AppStil css={css}/>` | 3 | oui ; en `2026` le second `<style>` (feuilles neuves) est posé par `useAppStil` sous un second `id`, l'essai compte deux noeuds nommés |

**(C) Les contrastes, remesurés sur `tokens.css`.** p0 l.181-293 lit les jetons par `R.jeton(nom, thema)` dans `:root` et `[data-theme=dark]` de la feuille `css` ; quand les jetons passent dans `tokens.css` (L0), la sonde reçoit la feuille construite (§10.6) et les mêmes 30 couples sont remesurés : `--akzent` sur `--akzent-weich` 2,73 témoin, `--st-info` sombre `#9CC0EA` / `#16212E` exacts, aucun jeton ancien perdu (`ALTBESTAND`, p0 l.85-91), les alias égaux (`--card`, `--green`). S'ajoute la table PAR ÉTAT du sombre (§8 : liseré ambre, vert, bordeaux sur `#141922`, texte 10-11 px, danger `#E39A96` sur `#2A1614`, présence `#9AA4B2` sur `#232D3A`) : chaque valeur est « à mesurer » avant d'être posée, jamais recopiée d'un document (p3 : « aucune valeur de ce banc n'est recopiée d'un document »).

**(L) Les épingles du dessin d'hier.** Mesuré par le lecteur des bancs : 65 fichiers portent 185 règles mot pour mot (`.sec-b{padding:17px 20px}`, `.sec-h{background:linear-gradient…`, `.modal-weit` 880 px, les seuils 620 / 621 / 1020 / 1021…). Elles décrivent la feuille d'hier et elles restent vraies pour elle : `styles.js` ne change pas. Pour la feuille neuve, elles sont remplacées par d26. Famille par famille :

| Famille | Chiffre | Ce que la refonte fait |
| --- | --- | --- |
| Règles CSS littérales | 65 fichiers / 185 règles (`.sec-b{padding:17px 20px}`, `.sec-h{background:linear-gradient…`, `.modal-weit` 880, 620 / 621 / 1020 / 1021) | GARDE : elles lisent `styles.js`, qui ne change pas. La feuille neuve n'est pas lue par elles ; d26 la lit |
| Plafonds exacts de p2 (`p2.phasec-premium.test.js` l.916-955) | hex du gabarit 1 742 (`toBe`), `!important` 99 (`toBe`), dégradés 178 (`toBe`) | GARDE, REMESURE : la couche neuve n'en ajoute AUCUN (ces trois compteurs ne lisent que `styles.js`) ; quand un lot en retire (vidage d'une couche, L30), il recale p2 ET `docs/DESIGN-PREMIUM.md` §8 dans le même commit (le banc p0 l.997-1038 lit les trois nombres dans le document et les compare) |
| Plafonds à marge nulle de `wortlaut-444-dispo-uniformitaet` l.33-35 | `font-weight:900` ≤ 135 (mesuré 135 : marge 0) ; hex du css construit ≤ 3 843 (mesuré 3 839 : marge 4) ; `rgba(` ≤ 601 (marge : à mesurer) | GARDE : ces compteurs lisent `css` (le gabarit + ses couches) ; les feuilles neuves vivent dans d'AUTRES fichiers et n'y entrent pas ; aucun 900 neuf nulle part (`--fw-zahl` réservé au chiffre de la Lage par le jeton existant) ; aucun hex neuf hors `tokens.css` |
| Compte des lignes d'App.jsx | 40 fichiers exigent 22 520 (`ui-bilanz-qm-breite` l.34 ; `css-einmal` l.45 compte 22 521 `split`) | GARDE en L4 et L7 (lignes 1:1) ; RÉVISE en L12 (zone MA) : la nouvelle valeur est écrite dans les 40 fichiers par un script `scripts/stil/zeilenzahl.mjs` qui ne touche que le nombre, dans le même commit que le lot et sa note dans `docs/` |
| Compte des lignes de `styles.js` | 12 fichiers exigent 21 440 (`ui-bilanz-qm-breite` l.35, k1sig, ext28, k1-ukn, r3638 ×3, ext08, w2, r355-css-waisen…) | GARDE : jamais réécrit |
| Compte des lignes de `qualitaet.js` | 1 fichier exige 178 (`ui-bilanz-qm-breite` l.36) | GARDE : `qualitaet.js` est gelé ; les feuilles neuves ne s'y concatènent pas (elles sont des fichiers `.css`) |
| Autres fichiers épinglés à la ligne | 8 (`roles.js` 1 901, `MaDokument` 514, `DokumentAnsicht` 1 824, `tokens.js:23/24`, `styles.js:6`, …) | GARDE : aucun lot de la refonte n'écrit dans ces fichiers |
| Bancs lisant App.jsx en texte | 344 (`readFileSync("src/legacy/App.jsx")`, `corps("PlanEdit")`, `ab("function MA(", …)`) | GARDE en L4/L7 ; RÉVISE en connaissance de cause là où une ligne citée change (L7 : `wortlaut-474` ②, `r3637` l.287 ; L12 : `r3637`, `ma-plan-design` l.64 « App.jsx zeilengenau », `hotfix-0311-ma-woche` l.79) : la liste des essais révisés est dans le document du lot |
| `data-anker` littéraux attendus | 229 fichiers | GARDE : chaque Baustein porte l'ancre de ce qu'il remplace ; une ancre ne change que si le chapitre le dit (ENTSCHEIDUNGEN §0) ; d26 exige `data-anker` par Baustein |
| `className` littéraux attendus | 233 fichiers | GARDE : les classes d'hier restent posées à côté des classes `b-*` des Bausteine (`Zeile` rend `class="kf-item b-zeile"`), jusqu'au gel de `styles.js` (L30) |
| `renderToStaticMarkup` | 429 fichiers | GARDE : règle de rendu sans effet au montage (§10.2) |
| Citations `styles.js:NNN` gelées | 37 (`styles-zitate-verankert`, table `citee`) | GARDE : `styles.js` ne bouge pas |

**Le banc d26 : `src/__tests__/d26.design-2026.test.js`.** Il lit la feuille CONSTRUITE : `scripts/stil/bausteine-css.mjs` assemble `grund/tokens.css`, `grund/grund.css`, `src/bausteine/*/*.css`, `src/zentralen-css/*.css` dans l'ordre des couches, exactement comme l'entrée Vite les importe ; une fois par train, le banc compare cet assemblage au `.css` de `dist/` (même texte à l'ordre près des hachages). Ce qu'il exige, pour la feuille neuve seule :

| Exigence | Mesure |
| --- | --- |
| 0 hexadécimal hors `tokens.css` | `#[0-9a-fA-F]{3,8}` dans toute feuille autre que `tokens.css` = 0 ; stylelint `color-no-hex` en doublon |
| Rayons, ombres, graisses par jeton | `border-radius`, `box-shadow`, `font-weight` n'écrivent que `var(--r-*)`, `var(--sh-*)`, `var(--fw-*)` ; graisses permises par le jeton : 400 / 600 / 800 / 900 (`--fw-zahl`, jamais déclaré dans une couche neuve) ; interdits 500 / 650 / 700 / 750 / 850 (ENTSCHEIDUNGEN §5 ; pas la liste « 400-700 » de l'esquisse) |
| Tailles par l'échelle | `font-size` n'écrit que `var(--fs-*)` ou `var(--t-*)` |
| Deux thèmes par Baustein | AUCUN `[data-theme=dark]` dans `src/bausteine/` ni `src/zentralen-css/` : le sombre vient de `tokens.css` seul ; chaque Baustein rendu par `renderToStaticMarkup` donne le même HTML sous `data-theme=light` et `dark` |
| `:focus-visible` par Baustein interactif | pour chaque `Knopf`, `Filterchip`, `Reiter`, `Schalter`, `Zeile` cliquable, `Feld`, `Dialog` : une règle `:focus-visible` avec `outline` ou `box-shadow` citant `--fokus` |
| `data-anker` par Baustein | chaque Baustein rend `data-anker` (le sien ou celui qu'il reçoit) |
| Pas de `@media` dans les Bausteine | `@container` seulement ; `@media` réservé à `src/schale/` et aux six seuils `BP = {430, 620, 820, 1020, 1280, 1600}` |
| Compteurs à cliquet | hex hors tokens (0), `!important` (0 dans la feuille neuve), emoji aux positions d'icône, `@media`, rayons et ombres littéraux, poids gz de la feuille neuve : chaque compteur est écrit dans `docs/DESIGN-2026-ZAEHLER.json` et ne peut que baisser ; une hausse rougit le train. Le point de départ est MESURÉ au premier passage de d26, pas promis (l'ingénieur a mesuré 126 `!important` là où l'esquisse en disait 153 : « un banc à cliquet doit démarrer sur des compteurs justes ») |

**Les bancs neufs.**

| Banc | Fichier | Ce qu'il mesure | Seuil |
| --- | --- | --- | --- |
| Falz | `scripts/design-haut/falz-bank.mjs` (Playwright, localhost `?dev=dispo` / `?dev=ma`, comme `css-qualitaet-bank.mjs`) | `y` de la première ligne de données (`[data-inhalt]` posé par la Werkbank de chaque écran, sinon la première `.b-zeile`, `.b-tafel tr`, `.wm-card`) ; nombre d'ascenseurs imbriqués au téléphone (élément `overflow:auto` dont un ancêtre hors `html` défile verticalement) | ≤ 360 px à 1440 × 900, ≤ 420 px à 390 × 844 ; 0 imbriqué au téléphone ; 69 écrans × 2 largeurs × 2 thèmes = 276 mesures ; liste d'exceptions nommées (Ressortseite, Lage : la salutation est le contenu) |
| Lumière | `scripts/design-haut/messen.cjs` étendu (15 écrans × 2 thèmes × 2 largeurs aujourd'hui) | surfaces navy soudées ≤ 1 (+ la barre), aplats `--akzent` pleins ≤ 2, pastilles `--st-gefahr` = dangers renvoyés par `lib/zaehler-ton.js` sur le même jeu de données, occurrences du prénom salué = 1 | par capture et thème ; exceptions nommées par capture |
| Zähler-Bank | `src/__tests__/zaehler-bank.test.jsx` (jsdom) | rend Lage, Leiste, cloche, J, Koordination sur UN jeu de données inventé ; relève chaque nombre affiché avec son fait (`data-fakt`) | un fait = un nombre, partout ; une source muette = « — » + `title`, jamais 0 |
| Wochenplan `y` | `wochenplan-schirm-bank.mjs` T12 (à côté de T10 `planstart`) | `getBoundingClientRect().top` de la première `.wm-card` après `scrollTo(0,0)`, 1440 × 900 et 390 × 844, clair et sombre | ≤ 320 bureau, ≤ 300 téléphone (§5.1) |
| Impression | `scripts/design-haut/druck-bank.mjs` | `page.emulateMedia({media:"print"})` sur Wochenplan, Leistungsnachweise, Lohn-Monat, Wochenbilanz : `.side`, Kopfleiste, Ressort-Leiste, Werkbank, tiroir, barre Zwilling absents ou `position:static` ; aucun `max-height` avec `overflow` sur une liste (motif `ui-bilanz-qm-breite` l.68 « à l'impression, rien n'est coupé ») ; chaque état rendu par un mot ou un glyphe en plus de la couleur | 0 collant, 0 coupé, 0 état couleur seule |

**Les bancs à réviser, nommés, en connaissance de cause.** Chaque révision est faite par le lot qui la rend nécessaire, dans son commit, avec la phrase du concept qui la justifie dans l'en-tête du banc (la maison écrit déjà ainsi : `wortlaut-474` ⑥ « Chaine 8 : le banc exigeait… la règle gardée : … »).

| Banc | Ce qui reste | Ce qui s'ajoute ou change | Lot |
| --- | --- | --- | --- |
| `scripts/r363/wochenplan-schirm-bank.mjs` | l.254 « ⋯ am Rechner sichtbar » = rouge (aucun « ⋯ » au bureau) ; l.258-263 : les 7 `AKTIONEN` visibles dans `.wm-linie` sans clic, ≥ 44 px au téléphone ; T1-T11 | T12 `y` première case ; T13 mode Werkbank (ouverte et épinglée : la barre passe au rail 72 px sous 1600, la grille garde ≥ 112 px par jour) ; T14 tiroir ouvert : la case ouverte garde son cadre or dans la grille | L6 (T12), L7 (T13, T14) |
| `wortlaut-474-portrait.test.js` | ① ordre par `dispoReihenfolge` (téléphone : Falten repliées avant la grille, 502 ; bureau : rien ne bouge par défaut) ; ④ « au bureau aucun nœud de plus » POUR LE DÉFAUT ; ⑥ bloc 474 aux jetons, 48 px | ④ reçoit un second essai : `DispoFalten` avec `werkbank: true` rend chaque `DispoFalte` dans la colonne (portail) et le défaut reste byte pour byte `<div class="geld-banner reihe">x</div>` ; ② continue de trouver `k2-detail` | L7 |
| `wortlaut-556-josan-nie-oben.test.jsx` | tout | rien : reste vert ; la Werkbank met Josan en DERNIÈRE ligne et la bande reste en fin de page | — |
| `r3637-ma-plan-schirm.test.jsx` (33), `design-0311/ma-plan-design.test.jsx` (7), `hotfix-0311-ma-woche.test.jsx` (9) | start-Reiter, « Plan bestätigt » dans le flux, LN-Zeile une ligne, Josan-Zeile repliée, `rolltWache` du J, MaIcon sans emoji, une seule action principale, `naechsteAktion` | l'anatomie de la Schichtkarte (quatre zones, tri-état en trois boutons texte 44 px) ; l'`Aktionsleiste` collante EN PLACE dans `.mcard` (pas de portail : les bancs cherchent les boutons dans `.mcard`) ; `cbar-status` devient la tête collante de 120 px (l.115-129 révisés) ; les essais « App.jsx zeilengenau » (`ma-plan-design` l.64) sont réécrits sur le nouveau texte de la zone MA | L12 |
| `lauf4/harmonie-mobbar.test.js` | contraste du bouton actif, une seule règle | 4 cases + Mehr, 56 px + zone sûre, `BREITEN` étendues à 820 px | L4 |
| `lauf4/harmonie-coque-menu.test.js` | tout | rien | — |
| `agenten-responsive-shell.test.jsx` | 24 essais | l.114 : « une ligne, cran `--fs-md`, puis ellipse avec `title` » remplace « passe à la ligne, avec un plancher » ; la Kopfleiste 56 px fixe (`flex-wrap:nowrap`) | L4 |
| les 24 bancs du fil « PLANUNG › » (`n2-faden`, `n3-lupe`, `sim5-x16-der-faden-verliert-seine-ahnen-am-telefon`, `agenten-11-09-side-nav-fixe`, …) | `faden.js` lit `NAVG` par conception (407 / 417 : « les mots sont ceux du MENU ») ; le groupe reste une donnée | le fil VISIBLE parle Ressort (« Disposition › Wochenplan ») ; l'ancien mot du groupe est dans le `title` de la première miette ; les essais qui lisent le texte du fil cherchent le Ressort et le `title` | L4 |
| les ~30 bancs `max-height` / 457 (`wortlaut-442-scroll-ueberall`, `wortlaut-444`, …) | tout | rien : 457 est tenue à la lettre (`Tafel` à hauteur fixe + défilement, listes secondaires plafonnées) | — |
| les 13 bancs des `hint` (`p1.schirme-premium`, `ext11.ma-mobil-390`, `wortlaut-308`, `breiter-schirm-21-9`, `agenten-format-*`, …) | la règle `.hint` de `styles.js` | chaque lot de Ressort qui trie ses 102 bandeaux (Hinweis repliable / Fußnote / `ton=gefahr`) réécrit l'essai de SON écran ; pas de codemod | L15-L28 |
| `ln-navigation-bleibt-fest.test.js` | ① ② | `FEUILLES` + `zentralen-css/ln.css`, `schale/*.css` | L16, L4 |
| `zentralen.test.js` | 11 essais | rien ; Ressortseite ajoute un essai : chaque Zentrale a une page et une adresse | L4 |
| p0 / p2 / p3 | tout | p0 : la sonde lit la feuille construite pour les jetons (C) ; p2 : plafonds inchangés jusqu'au premier vidage ; p3 : `Daumenleiste` joue les mêmes essais « quatre au plus » | L0, L4 |
| `ui-bilanz-qm-breite.test.jsx` | 15 essais ; 22 520 / 21 440 / 178 | la ligne 34 reçoit la nouvelle valeur en L12 ; « Mein Konto porte sa Zentrale » reste | L12 |
| `styles-zitate-verankert.test.js` | 37 citations gelées | rien ; les feuilles neuves ne sont pas citées par numéro de ligne (interdit : d26 remplace la citation par la mesure) | — |
| `messung-k1843-k1844-cascade-css-corrections.test.js` | `.table-scroll .tbl td.b:first-child` sticky + fond opaque ; `.anw` 44 px | rien tant que `Tafel` n'a pas remplacé la matrice des documents (L28 : l'essai migre sur `.b-tafel`) | L28 |
| `perf-0311/css-einmal.test.jsx` | un `<style>` par feuille, écrit une fois | deux `id` nommés (`josan-app-stil`, `josan-stil-2026`) | L0 |

Coût : moyen (L5a : d26, Falz, Lumière, Zähler-Bank, print, `_zweiSchalen.js`) ; petit par lot ensuite.

### 10.6 La sonde `_kaskade.js` et les mesures d'écran

**Ce que la sonde sait.** `src/__tests__/_kaskade.js` (partagée par p0, p2, p3, `harmonie-*`, `wortlaut-*`) parse la feuille avec postcss et, pour un élément décrit par sa pile d'ancêtres, une largeur et un thème, rend la valeur GAGNANTE de chaque propriété par spécificité, ordre et `!important` (l.129-163) ; elle éclate `padding` / `margin` / `overflow` ; elle lit `@media` (largeur, `print` / `screen`, `prefers-color-scheme`, `prefers-reduced-motion`, `hover: none` / `pointer: coarse`) ; elle lit un jeton dans `:root` et `[data-theme=dark]` (`jeton()`, l.201-213) ; elle mesure un contraste WCAG (`kontrast`). Son en-tête le dit : « une règle ignorée ne peut que RATER une mise en forme, jamais en inventer une ».

**Ce qu'elle ignore, et pourquoi c'est un faux vert possible dès L0.**

| Trou | Fait dans le code | Conséquence sur la feuille neuve |
| --- | --- | --- |
| `@layer` | `rechnen` ne filtre que `keyframes`, `supports`, `media` (l.137-140) : une règle sous `@layer` est traitée comme une règle nue, par ordre et spécificité | Faux dans les deux sens : au navigateur une couche postérieure bat une couche antérieure QUELLE QUE SOIT la spécificité, et un `!important` d'une couche ANTÉRIEURE bat les suivantes. La sonde dirait « la règle de `styles.js` (spécificité 0,3,0) gagne » là où `bausteine` gagne, et dirait « `bausteine` gagne » là où un `!important` legacy gagne. Les 99 `!important` du gabarit sont exactement le cas |
| `@supports` | ignoré en bloc (l.138) | le repli `align-items:stretch` des navigateurs sans sous-grille et le `@supports (container-type:inline-size)` des Bausteine sont invisibles |
| `@container` | non filtré : une règle sous `@container` compte toujours | la sonde croit qu'une Kennzahl dans un Seitenblatt de 480 px a la mise en forme large |
| Nesting CSS | postcss garde les règles imbriquées sous leur parent ; `trifft` ne connaît pas `&` | les règles imbriquées ne matchent jamais : une règle `&:focus-visible` imbriquée serait « absente » (faux rouge), et un `outline:none` imbriqué serait invisible (faux vert) |
| Frères `~` / `+` | ignorés par décision (l.19-22, 158) | inchangé : les Bausteine n'en posent pas (règle d26) |
| Jetons sous `@media` | `jeton()` saute toute règle sous un at-rule (l.204) | `@media (prefers-color-scheme: dark) { :root { … } }` pour « Standard = système » (§9) serait invisible : tous les jetons sombres rendraient `null` et p0 l.181 crierait « jetons absents » |

**L'extension (L0, avant toute feuille en couche, sinon les bancs de cascade mentent).** Dans `_kaskade.js` : (1) `@layer` : chaque règle reçoit l'indice de sa couche selon l'ordre déclaré par le premier `@layer a, b, c;` rencontré (règles hors couche = dernière couche) ; la comparaison devient `wichtig` inversé par couche, puis couche, puis spécificité, puis ordre ; (2) `@supports` et `@container` : évalués par le contexte (`ctx.unterstuetzt`, `ctx.behaelter` en px), jamais supposés ; (3) nesting : les règles imbriquées sont aplaties par `postcss-nesting` avant la marche ; (4) `jeton()` lit aussi `:root` sous `@layer tokens` et sous `prefers-color-scheme` quand `ctx.thema === "system"`. Le banc de la sonde (`_kaskade.test.js`, à écrire) se calibre comme l'original « sur les trois chiffres publiés par le sweep du 29.09 » plus quatre cas de couche écrits à la main (couche antérieure + `!important` ; couche postérieure moins spécifique ; règle hors couche ; nesting). La garde `charte4b.sweep-29-09` qui porte le même moteur dans son fichier n'est pas touchée (l.4-10 : « une garde qu'on refactorise est une garde qu'on peut affaiblir ») : elle continue de lire la feuille d'hier, qui n'est pas en couche.

**Les mesures d'écran réelles.** Un banc n'est pas un navigateur (DESIGN-PREMIUM : « ne se mesure pas sans navigateur »). Trois scripts mesurent l'écran et sont étendus plutôt que réécrits :

| Script | Aujourd'hui | Extension |
| --- | --- | --- |
| `scripts/r363/css-qualitaet-bank.mjs` (387 l.) | par écran à 1440 × 900 et 390 × 844 : ① querscroll, ② ausbruch, ②b rand, ②c angeschnitten, ③ ueberlapp, ④ reihe (boutons d'une rangée inégaux > 2,5 px), ⑤ umbruch, ⑥ etikett, ⑦ spalte, ⑧ klasse sans règle | joué sur les deux coques (`?schale=`) ; ⑨ Falz (`y` première donnée) ; ⑩ ascenseur imbriqué ; ⑪ zone sûre : rien sous la Daumenleiste |
| `scripts/design-haut/messen.cjs` (60 l.) | 15 écrans × clair/sombre × 1440/390, styles CALCULÉS de `.sec`, `.kpi`, `.tbl th/td`, `.btn-*`, `.inp`, `.seg2`, `.wchip`, `.okrow` → `stile.json` | Lumière (§10.5) ; les `PROBEN` reçoivent les classes `b-*` ; 69 écrans au lieu de 15 ; sortie `licht.json` par capture |
| `scripts/responsive-fields-smoke.mjs` (82 l.) | champs et date aux 7 largeurs 320…1440 × 2 échelles × 2 thèmes, sur la feuille `css` seule | la feuille construite neuve est ajoutée au `<style>` ; `Feld` et `Formular` prennent la place du gabarit `.fgrid` quand le lot L2 les pose ; le chemin Chrome Windows (`BROWSER_PATH`) reste tel quel |

Coût : moyen (la sonde), petit (les trois scripts). Lot : L0 pour la sonde (bloquant pour toute feuille en couche), L5a pour les scripts.

### 10.7 La règle du commit : un lot = ses bancs réécrits + son document

La maison a déjà la règle pour les plafonds (DESIGN-PREMIUM §8 : « deux domiciles, doc + banc ») et pour les citations (`styles-zitate-verankert` : « une ligne citée porte encore ce pour quoi on la cite »). La refonte la généralise, mot pour mot :

1. Un lot qui rougit un banc le RÉVISE dans le même commit, et écrit dans l'en-tête du banc la phrase du concept qui justifie la révision (« §10.5 : la Kopfleiste tient sur une ligne, Q3 »), à la manière de `wortlaut-474` ⑥. Un banc n'est jamais sauté (`it.skip`), jamais effacé, jamais élargi (« ≥ 1 » au lieu de « = 1 ») sans cette phrase.
2. Un lot qui change un nombre épinglé (22 520, un plafond, un compteur de cliquet) change le nombre dans TOUS ses domiciles (les 40 fichiers par `zeilenzahl.mjs`, p2 + `DESIGN-PREMIUM.md` §8, `DESIGN-2026-ZAEHLER.json`) dans le même commit ; le train refuse un commit où un domicile diffère (banc p0 l.997-1038 et d26 le mesurent).
3. Un lot qui vide une couche `src/styles/*.js` déplace d'abord vers d26 l'essai qui l'épinglait, puis vide ; jamais l'inverse.
4. Un lot qui change une ancre `data-anker` nomme l'ancienne et la nouvelle dans son document et dans le banc qui la lit ; le tutoriel intégré n'est pas une contrainte (ordre du 05.11, 09 h 20), les recettes LAUF 4 le sont.
5. Un lot livre son document (`docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/lots/L<n>.md`) : fichiers touchés, bancs révisés (liste nommée), mesures de rendu (Falz, Lumière, d26 avant / après), ce qui a été mesuré « nicht gemessen ».
6. Deux fenêtres n'écrivent jamais le même fichier (§12) ; App.jsx n'est ouvert que par L4, L7, L12, en série.

Coût : nul en code ; c'est l'ordre de travail. Il sert le mot du 05.11 : « les autres fenêtres se synchroniseront à ton concept ».

### 10.8 Les risques nommés et leurs parades

| Risque | Fait mesuré | Parade | Lot |
| --- | --- | --- | --- |
| Double coque au support : deux collègues décrivent deux écrans | drapeau par appareil (§10.3) | ancres et fil identiques dans les deux coques ; Mein Konto et `Diagnose` disent laquelle est allumée ; défaut basculé pour tous en L30 après Q17 ; `alt` gardé deux trains | L4, L30 |
| `!important` legacy sur `@layer` | 99 `!important` dans le gabarit (p2 l.942) + 22 sur `.side*` ; dans une cascade en couches, un `!important` d'une couche ANTÉRIEURE gagne | audit des 99 AVANT L0 (liste : sélecteur, propriété, ce qu'il bat) ; préfixe `b-` sans chevauchement ; d26 liste tout `!important` legacy portant sur un élément nu (`button`, `input`, `a`, `th`, `td`) ; les `!important` sombres sur th/td sont neutralisés dans `korrektur` ; la sonde étendue (§10.6) avant toute couche | L0 |
| Sticky et modales (n°301 / n°438) | la modale a été recadrée par un ancêtre `transform` ; `.content>*` bloc conteneur | aucun `transform` / `filter` sur `.shell`, la Leiste, la Kopfleiste, une barre collée ou une grille (374) ; UNE pile collante par écran posée par la coque (`--kopf-stack`), rien dans les sections ; `Dialog` dans l'hôte unique de `.shell` ; `ln-navigation-bleibt-fest` étendu | L4, L3 |
| Sous-grille (`subgrid`) | Safari ≥ 16, Chrome ≥ 117 ; tablettes de chantier plus anciennes | `@supports (grid-template-rows: subgrid)` avec repli `align-items:stretch` (déjà dans `wochenplanPremium.js` ①) ; la sonde étendue lit `@supports` | L6 |
| iOS Safari : colonne collante + `scroll-snap` | « clip » posé à `styles.js:1792` POUR le sticky du Wochenplan (W2) ; `overflow:hidden` sur un ancêtre tue le sticky ; comportement iOS « à mesurer » (§5.8) | mesure Playwright WebKit dans `wochenplan-schirm-bank.mjs` (T3 quer, T7 haften) avant de promettre ; repli : sans snap, colonne collante seule | L6 |
| Des chiffres qui changent de sens | `zaehleUngelesen` est « l'unique autorité » (`notifications/logic.js:459`, bancs n191, agenten-r17) ; `e5-heute-und-antraege-zaehlen-gleich`, `r3638-startseite-warm` lisent des chiffres littéraux | aucune règle métier nouvelle : l'Arbeitsvorrat cite les sources existantes, la cloche garde son chiffre à elle (deux onglets, Q13) ; les bancs qui lisent « N Punkte warten » sont repris sciemment en L9 / L11 avec la phrase du concept ; Zähler-Bank au-dessus | L9, L11 |
| Concurrence entre planificateurs | « la main qui travaille retient le rechargement » (16.10) ; `uebernahmeAufgabe` existe | la coque neuve ne touche pas au cycle de rafraîchissement ; « Übernommen von … » est une LECTURE ; le tiroir du Kasten garde `openBi` / `offenGemerkt` ; aucun écrit depuis la coque | L7, L10 |
| Performance du contexte de coque | un `VorratProvider` au niveau `.shell` qui change d'objet chaque minute re-rend barre + Kopfleiste + bande + contenu | valeur de contexte découpée par tranche (`jeTuer` stable par égalité structurelle, `erste` séparée, `gesamt` seul) ; le tic existant `menueTaktFrage` (App.jsx l.4578) est réutilisé, pas doublé ; mesure : nombre de rendus de `.content` par tic = 0 (banc jsdom avec compteur de rendu) | L9 |
| Boot MA alourdi par les Bausteine | tout Baustein partagé par ≥ 2 chunks tombe dans `geteilt` (1,2 Mo) selon `scripts/lib/chunk-plan.mjs` | groupe `bausteine` déclaré dans `chunk-plan.mjs` en L0 ; `k4-chunk-plan.test.js` et `ma-boot-bank.mjs` (budget 600 Ko gz, kalt 5 000 ms, warm 3 000 ms) jouent à chaque train | L0, L14 |
| Deux feuilles pendant la migration | `legacy.css` ≈ 874 Ko + feuilles neuves ; double rendu sur un écran à moitié migré | un écran est migré en entier ou pas du tout (lot = Ressort) ; poids total mesuré par d26 et publié par train ; les classes d'hier et `b-*` cohabitent jusqu'à L30 | L15-L28 |
| Épingles qui rougissent en silence hors du lot | 344 bancs lisent App.jsx en texte ; une ligne déplacée à l'intérieur de la zone MA décale `ab("function MA(", "function MaPlan(")` | la suite complète (`npx vitest run`, 4 workers, 20 s) joue à chaque train sur les deux coques ; aucun lot ne part sans la liste nommée de ses bancs révisés (§10.7) | tous |

Ce que ce chapitre ne promet pas : que la sonde étendue mesure un pixel (elle ne le fera jamais : les trois scripts d'écran le font), que le compte 22 520 tienne au-delà de L12 (il est révisé, et dit), que la bascule par défaut ait lieu avant que le propriétaire ait vu la vitrine et répondu à Q17.
