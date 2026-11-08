# CSS-MOBILE-A (LAUF 4) — le bas des feuilles et ce qui colle, au téléphone, hors MA et KOMM

Suite de `docs/css-mobile-b.md` (B.css-mobile), qui laissait deux sondes à faire : le fond des feuilles et
modales, et le recouvrement par l'en-tête collant. Branche `coord/css-mobile-a`, depuis `origin/coord/train-ecrans-1`.
Mesure : app en **dev local** (`vite`, `?demo=dispo`), Chromium et Playwright préinstallés, contexte tactile.
Captures locales, non commitées.

## Les deux sondes

`scripts/css-mobil/a-sonde-blatt-kopf.mjs` :

- **KOPF** (`--nur kopf`) : sur chaque vue du menu, les titres, les ancres (`[data-anker]`, `[id]`) et le premier
  élément de chaque liste sont amenés en haut par `scrollIntoView({block:"start"})`, comme les sauts de l'app.
  Rouge si ce qui est sous leur coin haut appartient à un élément collé EN HAUT (sticky à `top` fixé, ou fixed).
  Écartés : le bandeau de la cloche (`.nbell-ruf`, passager, avec sa croix), les `.toasts`, les barres collées en
  bas (`.aktionen-unten`) et les colonnes collées à gauche (`top:auto`).
- **BLATT** (`--nur blatt`, `--sofort`) : sur chaque vue, les boutons de `.main` (verbes d'ouverture d'abord,
  30 à 40 par vue, sans gestes destructeurs ni ☰) sont pressés. Chaque feuille ou modale qui s'ouvre est mesurée
  sur place : le geste le plus bas (envoi, pied) est amené dans la vue en faisant défiler la feuille. Rouge s'il
  sort de l'écran ou si quelque chose le couvre. Puis vient le **clavier** : le focus va dans le premier champ et
  la vue web perd 42 % de sa hauteur (debout) ou 55 % (couchée), comme Capacitor la redimensionne. La mesure est
  refaite.

Formats : KOPF sur 320×568, 360×640, 390×844, 414×896, 568×320 et 844×390, clair et sombre, profil Administrator
(68 vues). BLATT, réduite d'accord avec A (21:00Z), sur 320×568, 360×640, 568×320 et 844×390, en clair (la
géométrie ne dépend pas du thème ; le banc de la recherche passe aussi en sombre).

## Tableau des défauts

| # | Écran | Format | Défaut (mesure) | Fichier | État |
|---|---|---|---|---|---|
| K1 | toutes les vues (59 sur 68) | 844×390 (toute largeur 621–1020) | aucun `scroll-padding-top` : `mobilFein.js` le pose sous 621 px, `scrollFein.js` au-dessus de 1020. Titres, ancres et premières lignes finissent 61 px sous `.mainbar` : 1661 cibles | `src/styles/refonte/telefonKlebend.js` | **corrigé** |
| K2 | Wirtschaft (`.wis-kopf`) | 320 à 414, 568×320 | en-tête d'écran collé à `top:0`, caché à moitié sous `.mainbar` (z 40 contre 3), haut de 312 à 349 px : il couvre la page de 236 à 273 px (179 px sur 320 en paysage) | idem | **corrigé** : ne colle plus au téléphone |
| K3 | Meine Aufgaben (`.schirm-kopf.aufg-kopf`) | 320 à 414, 568×320 | collé à `top:0` sous `.mainbar` : titre caché, 170 px collés, filtres couverts de 94 px (26 couché) | idem | **corrigé** : ne colle plus au téléphone |
| K4 | Stundenlöhne (`.kge-kopf`), Unterkunft (`.uke-kopf`), Entscheidungen (`.ef-kopf`) | 320 à 414, 568×320 | idem, de 122 à 183 px collés, page couverte de 46 px (12 couché) | idem | **corrigé** : ne collent plus au téléphone |
| K5 | les autres en-têtes d'écran (`.schirm-kopf`) | ≤ 820 px | collés à `top:0`, leurs premiers 61 px sous `.mainbar` | idem | **corrigé** : collent sous la barre (`--tel-kopf-unten`) ; couché, ne collent plus |
| K6 | Wochenplan en lignes (`.wm-kopfzeile`) | 844×390 | la ligne des jours colle sous l'en-tête (121 à 169 px), le saut s'arrête à 132 : 37 px couverts | idem | **corrigé** : sa hauteur (`--sp-7`) compte dans le `scroll-padding` |
| B1 | recherche de toute l'app (`.suche-modal`), sur toutes les vues | 568×320, clavier sorti (vue de 144 px) | la boîte fait 118 px, son en-tête collé (`.modal-h`) en garde 84 : le champ est couvert par l'en-tête, les résultats défilent dessous | idem (bloc couché) | **corrigé** : couché, l'en-tête défile avec la boîte |
| — | Dispo-Team (`.modal.dt-panel`) | 844×390, 568×320, 320×568 | « couvert par `.side-ov.side-schleier` / `.side` » | — | **faux positif** : la sonde pressait ☰ (`.burger`, dans `.main`), le tiroir s'ouvrait avec son voile (z 9000), puis le panneau s'ouvrait par clic JS sous ce voile. Tiroir fermé, le panneau s'ouvre en entier ; au doigt, on ne peut pas l'ouvrir tiroir ouvert. ☰ est écarté de la sonde |
| — | Stundenlöhne, première ligne du tableau | 360×640 sombre | une seule fois sous son `thead th` collé, non reproduit au rejeu (0 rouge à 360, clair et sombre) | — | **instable**, non retenu |

Aucune autre feuille ni modale n'a laissé son geste du bas hors d'atteinte, sur les 4 formats, ouverte ou avec
le clavier.

Hors champ : la barre d'actions collée en bas `.aktionen-unten` (Dokumente, 185 px au-dessus de `.mobbar` à
390×844) est une décision de la maison (« les actions descendent au pouce ») ; non touchée.

## Corrections

`src/styles/refonte/telefonKlebend.js` (nouveau), branché dans `REFONTE_CSS` (`refonte/index.js`), **avant** le
bloc du pouce de B, qui reste le dernier (`css-mobile-b-tap.test.js`). Seulement des jetons (`--tap`, `--sp-*`),
aucun px ni hex :

- `@media screen and (min-width:621px) and (max-width:1020px)` : `scroll-padding-top` de la page, compté comme
  `mobilFein.js` le compte (en-tête et marge ; deux lignes avec la semaine ; plus la ligne des jours au Wochenplan).
- `@media (max-width:820px)` : `.schirm-kopf` colle à `--tel-kopf-unten` (la hauteur de `.mainbar` au téléphone) ;
  `.wis-kopf`, `.ef-kopf`, `.schirm-kopf.aufg-kopf`, `.uke-kopf`, `.kge-kopf` passent en `static`.
- `@media (pointer:coarse) and (max-height:500px)` (couché) : aucun en-tête d'écran ne colle, et l'en-tête de la
  recherche (`.modal-bg>.suche-modal>.modal-h`) défile avec elle.

Le bureau ne change pas : `p3.coque` (« l'en-tête d'écran colle au téléphone » à 375 px) et `e2-konditionen`
restent verts tels quels.

## Bancs et mutants

| Banc | Après | Mutant |
|---|---|---|
| `src/styles/refonte/__tests__/css-mobile-a-klebend.test.js` (statique, résolveur de cascade) | 12/12 | bloc retiré de `index.js` : 7 rouges, EXIT=1 |
| `scripts/css-mobil/a-sonde-blatt-kopf.mjs --nur kopf` (6 formats, clair et sombre) | 1 rouge instable (`a-kopf.json`), 0 au rejeu à 360 | base : 3716 rouges, EXIT=1 (`a-kopf-vorher.json`) |
| `scripts/css-mobil/a-suche-quer-tastatur.mjs` (568×320 et 844×390, clair et sombre, clavier) | 0 rouge, EXIT=0 | base : 4 rouges, EXIT=1 (`a-suche-quer-tastatur-vorher.json`) |
| `scripts/css-mobil/a-sonde-blatt-kopf.mjs --nur blatt --sofort` (4 formats) | voir État | base : B1 et le faux positif Dispo-Team |

Voisins rejoués : `refonte/__tests__` (dont `css-mobile-b-tap`), `p3.coque`, `e2-konditionen-schirm-charte` : 215/215.

## État

08.11 · K1 à K6 et B1 corrigés, bancs verts et mutants rouges. Passe finale BLATT après correction : en cours.
