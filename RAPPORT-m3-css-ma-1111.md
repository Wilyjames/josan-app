# RAPPORT — M3.css-ma · wagon W3-ma (app Mitarbeiter)

Branche `m3/css-ma-1111`, née de `origin/coord/train-ecrans-5` @ f2390e145f.
Source des défauts : `origin/m3/css-balayage-1111` → `m3-css-balayage/defauts.json`, filtre `wagon = W3-ma` (23 défauts : 3 G2 + 9 G3 + 11 G4).
Tout est mesuré DANS L'APP RÉELLE (vite + Chromium, `?dev=ma&mid=timon-neuber&welt=ma`, réseau bloqué hors 127.0.0.1), clair ET sombre, 1440 / 1280 / 390.

## Banc

`src/__tests__/css-ma-1111/ma-kontrast-cible.test.js` — 10 épreuves.
Rouge d'abord (9 rouges, 1 vert), vert après le correctif (10 verts).

## Ce qui est corrigé — chiffres avant / après

| # | écran · élément | avant | après |
|---|---|---|---|
| ① | plan · « Meine Verfügbarkeit » (`.mx-q-plan .mx-q-verf`), **sombre** | **1,85:1** blanc sur #D4BC85 | **9,29:1** encre `--auf-akzent` |
| ② | chat · « ✎ Bearbeiten » / « 🗑 Löschen » (`.mx-bm.me .mx-mini`), **clair** | **1,15:1** blanc sur la bulle vert pâle | **13,14:1** encre `--tinte` |
| ③ | chat · heure de la bulle « moi » (`.mx-tm2`) | **4,04:1** clair · **2,04:1** sombre (3,48 au relevé de la sonde) | **7,25:1** · **4,82:1** |
| ④ | chat · compteur d'onglet (`.mx-tseg > button > i`) | **3,03:1** (2 thèmes) | **6,04:1** clair · **9,66:1** sombre |
| ⑤ | chat · pastille non-lu (`.mx-trow .mx-ub`) | **3,03:1** (2 thèmes) | **6,04:1** · **9,66:1** |
| ⑥ | chat · « Einschalten » (`.mx-team-push .mx-btn.pri`) | **3,03:1** (2 thèmes) | **6,04:1** · **9,66:1** |
| ⑦ | `var(--mx-rot)` jamais définie (`.maapp .mx-q-ws-p li.rot`) | couleur MORTE : le point « rot » prenait l'encre du texte (identique à ses voisins) | `--st-gefahr` : #A2332F **6,49:1** clair · #E39A96 **7,83:1** sombre |
| ⑧ | chat · « Vollbild » (`.mx-team-voll`) | **100×28**, aucune zone `::after` | zone **100×44** (la taille visible ne bouge pas) |
| ⑨ | chat · la recherche (`label.mx-team-suche`) | **402×40** (hauteur 40 px imposée par KOMM-12 par-dessus `--mx-ziel`) | **×44** (`--tap`, la hauteur que la palette voulait) |

④⑤⑥ reprennent le vert d'état de la maison : de jour fond `--st-ok` + blanc, de nuit fond `--st-ok` (pâle) + encre `--auf-akzent` — exactement ce que `team-b1.css:148` fait déjà pour `.mx-ub.mx-team-dringend`, et que `src/lib/komm12-ma-premium.css` (`.maapp`×6) écrasait en blanc sur `--wa-knopf` (#00A884).

## Largeurs

Le banc juge 1440 / 1280 / 390. La bulle « moi » (②③) n'existe qu'une fois un fil OUVERT : vérifiée en plus
à 1440 → 820 → 390 → 320 sans re-navigation (comme la sonde du balayage, qui ne change que la fenêtre) :
`.mx-tm2` 7,25:1 (clair) et 4,82:1 (sombre) · `.mx-mini` 13,14:1 et 7,98:1 — **identiques aux 4 largeurs**.
Aucune de mes règles n'est sous media query. Marge la plus mince : `.mx-tm2` en sombre, 4,82 contre 4,50 ; le banc la garde.

## FAUX POSITIFS de la sonde — relevés, NON corrigés

`scripts/m3-css/messen.js:158-167` mesure `getBoundingClientRect()` de l'élément. Il ne lit PAS la zone `::after` que la maison pose déjà (`ma-app.js:1412-1413`, `:184`, `:531` « jeton A 13:27Z » ; `team-b1.css:101`). Mesurée dans l'app, la zone fait bien 44×44 :

| défaut du balayage | boîte | zone réelle |
|---|---|---|
| `.mx-r` « Zum Plan » / « Team öffnen » (heute, G4) | 57×19 / 79×19 | **57×44 / 79×44** |
| `heute.panel.schliessen .mx-x` (profil, G3) | 34×34 | **44×44** |
| `team.ma.emoji .mx-ib0.mx-wa-emo` (chat, G3) | 40×40 | **44×44** |
| `.mx-team-push .mx-ib0` « Später » (G4) | 28×28 | **44×44** |
| `.mx-team-kopfblock .mx-tseg > button` « Chats » (G4) | 111×40 | **111×44** |
| `.mx-btn.glass` « Chat Disposition » (G4) | 126×37 | **126×44** |
| `.mx-einr` « Anträge & Belege » (G4) | 163×40 | **163×44** |
| `.mx-mini` « ✎ Bearbeiten » (G4) | 97×32 | **97×44** |
| `.mx-btn.sm` « Einschalten » (G4) | 86×32 | **86×44** |
| `.mx-tkv` « Verlauf ansehen » (tank, G4) | 123×19 | couverte par la même liste `::after` |

L'épreuve ⑩ du banc le PROUVE (elle était déjà verte avant le correctif).
**Constat pour le chef : la sonde du balayage surcompte la famille `cible<44`.** Les autres wagons ont sans doute les mêmes faux positifs.

## Déjà corrigé en amont du balayage

- `span.mx-tx > span.mx-l1 > small.mx-team-neu` (G3, 3,03:1 annoncé) : mesuré **4,89:1** clair / **5,82:1** sombre sur la tête du train. Corrigé par `L-REFUS-3 · PR-ma-f-04` (`komm12-ma-premium.css:192`, `--wa-knopf-tx`). Rien à faire.

## Hors périmètre (mesure seule)

- `.mx-lead > b` « Kraftstoff » et `.mx-tkv` (écran **tank**) : kraftstoff est EXCLU (M1.zero-responsive).
- `.mx-btn.gold > span > small` **3,62:1 en clair** (5,27:1 en sombre : sain). Reproduit et tracé : la porteuse n'est PAS `ma-app.js:77` comme le balayage le supposait, mais **`src/styles/ma-app.js:738`** — `.maapp .mx-mt-scan small{…;opacity:.75}`. Le voile de 75 % sur l'encre `--auf-akzent` fait tomber le ratio. Le bouton n'existe que dans l'écran **material** (je ne l'ai trouvé ni en `profil` à 1440 ni à 390, contrairement au balayage).
  `ma-app.js` est au compte A **et généré** → **patch « FAUTE » écrit, NON appliqué** : `FAUTE-ma-gold.patch` (sortie + bloc `W3_MA` du générateur `scripts/maquette/palette-zu-modul.cjs` + épreuve ⑤ du banc `mq2-generator-regen`), banc rouge `src/__tests__/css-ma-1111/faute-ma-gold.rouge.mjs` (EXIT 1 sans le patch, EXIT 0 avec).
- `[data-anker="team.ma.emoji"]` : **DÉMENTI**. J'avais signalé l'icône à 1,32:1 en sombre — c'était une erreur de ma sonde de reconnaissance (lecture naïve de l'alpha d'un `color(srgb …)`). Mesurée au canvas : **5,37:1** en sombre et **4,14:1** en clair ; c'est une icône, seuil 3:1 → **saine**. Rien à corriger.

## Fichiers

- `src/modules/maDesign2/stil.js` — ⑦ (`--mx-rot` → `--st-gefahr`) et ① (une règle de nuit).
- `src/modules/maTeamB1/team-kontrast-1111.css` — **NEUF** : ②③④⑤⑥⑧⑨.
  Pourquoi un fichier neuf : `team-b1.css` est à sa borne de banc (79 règles sur 80, `team-ma-jetons ④`) et **on ne monte jamais une borne**. Le fichier neuf suit les mêmes règles de maison (jetons MA seulement, aucun px brut, aucune couleur écrite) et le gardien `team-ma-jetons` le couvre (il lit tout le dossier).
- `src/modules/maTeamB1/{TeamChats,TeamFuerDich,TeamGesendet,TeamFil,DispoFaden}.jsx` — une ligne d'import chacun.
- `src/__tests__/css-ma-1111/ma-kontrast-cible.test.js` — le banc.

Aucun fichier du compte A touché. `src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js` : **inchangés**. Aucun `:has()` neuf. Aucun interrupteur (couleur et taille pour atteindre un seuil : pas un changement de comportement).

## POINT D'ARRÊT

Les 9 défauts corrigibles du wagon sont verts, le reste est classé (faux positifs, amont, hors périmètre).
Tête du train a6d314d568 **fondue** (merge, jamais rebase) ; banc et `npm run build` rejoués verts après la fonte.
Patch « FAUTE » demandé par le chef : **écrit et prouvé**, `FAUTE-ma-gold.patch` (non appliqué). Il attend le jeton d'A.
Plus rien en attente de mon côté.

## Bancs rejoués (codes nus)

| banc | code |
|---|---|
| `src/__tests__/css-ma-1111/ma-kontrast-cible.test.js` (le mien) | 0 — 10/10 |
| `src/modules/maTeamB1` + `src/modules/maDesign2` | 0 — 133 fichiers, 512 épreuves |
| `src/__tests__/mod-mateam-1111` + `rev-mateam-1111` + `design-0311` + `src/modules/{ma-design,maB3,chat}` | 0 — 167 fichiers, 895 épreuves |
| `design.klassen-existieren`, `design.kontrast-kopfzeile`, `design.klassen-profil-mx`, `design.kein-backtick-in-styles`, `design.schrift-einheitlich`, `v10.loi` | 0 — 71 épreuves |
| `ERZEUGEN=1 … gate-sweep.test.js` | 0 — 40 épreuves (aucun fichier BEWEIS / drehbuch / JOURS-BANC modifié : `git status` vide) |
| `node scripts/v10/lauf4/kontrollen.mjs` | 0 |
| `src/modules/diagnose` | 0 — 171 épreuves |
| `src/__tests__/wortlaut-*` (30 fichiers) | 0 — 427 épreuves |
| `src/__tests__/hotfix-*` (49 fichiers) | 0 — 301 épreuves |
| `npm run build` | 0 — `✓ built`, SW étampé |
| `npx eslint` sur mes fichiers | 0 erreur |

**Rouge DÉJÀ EN PROD, nommé, pas caché** : `npx eslint src/modules/maDesign2` sort 1 erreur —
`src/modules/maDesign2/__tests__/audit1111-wochenbalken-zeitumstellung.test.js:7:11 'process' is already defined as a built-in global variable (no-redeclare)`.
Le fichier est identique à `origin/coord/train-ecrans-5` (dernier commit ea4e6274d9, hors de ma branche) : je n'y touche pas.

## FAUTE « ma-gold » — patch écrit, NON appliqué

`FAUTE-ma-gold.patch` (racine) + `src/__tests__/css-ma-1111/faute-ma-gold.rouge.mjs`.

- **Fichier:ligne** `src/styles/ma-app.js:738` — `.maapp .mx-mt-scan small{display:block;font-size:var(--mx-fs-sm);font-weight:500;opacity:.75}`
- **Correction** : retirer `opacity:.75` → **3,62 → 5,32:1** (clair) et 5,27 → 9,29:1 (sombre).
- **Le générateur dans le même patch** : `ma-app.js` est généré depuis la palette (`coord/uebergabe`) ; le patch ajoute un bloc `W3_MA` à `scripts/maquette/palette-zu-modul.cjs`, sur le modèle exact de `ZWEI_B`, avec la même garde d'arrêt. `ZWEI_B` n'est pas touché, son inventaire reste à 5 : **aucune borne de banc montée**. Une épreuve ⑤ garde le nouveau bloc.
- **Preuve des deux côtés** : banc rouge EXIT 1 sans le patch (2/4 mesures sous 4,5), EXIT 0 avec (4/4) ; et, patch posé, `mq2-generator-regen` 7/7 vert dont ① *octet pour octet* (non sautée).
- `git apply --check FAUTE-ma-gold.patch` : propre sur la tête du train a6d314d568.
