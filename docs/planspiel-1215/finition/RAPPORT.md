# Planspiel 1215 · O12 — finition visuelle et performance

- Mesuré sur `origin/reprise/planspiel-prod-1215` @ **8cba4a8774** (worktree jetable, `npm ci`), comparé à la prod **6346443653**.
- Référence de forme : la page V23 validée telle que publiée, `origin/reprise/planspiel-maquette-1215:docs/planspiel-1215/veroeffentlicht/index.html`
  (assemblée par `scripts/planspiel-1215/plan-bauen.mjs` depuis `plan.html` + `plan/*.js`), servie en local.
- Aucun réseau sortant : chaque page Playwright bloque tout hôte ≠ 127.0.0.1 (`page.route`) ; seul hôte demandé et refusé :
  `fonts.googleapis.com` (police Inter de la maquette). Supabase : jamais appelé — la scène du banc de l'hôte
  (`host/__tests__/browser/planspiel.jsx`, `setDemo(true)`, lectures `laden` inventées, clé `concept:planspiel_1215` posée par
  `schalterLeserSetzen` + `_readFromFuerBank`). Données : l'Übungswelt inventée de la ville.
- Pour les temps, la scène du banc est construite en production (vite build, plugin react seul) et servie en statique ;
  profil `chefin` (Geschäftsführung), sauf mention.
- Aucun fichier de `host/` ni du code de l'app n'est modifié sur cette branche : les corrections sont des patchs.

## 0. Ce qui a été comparé, et une décision

Les captures `docs/planspiel-1215/captures/planspiel-{1440,390}-{hell,dunkel}.png` de la branche maquette **ne sont pas la V23** :
elles datent du commit `26dba996dc` (« captures et page assemblée du brouillon », très en amont de V19) et montrent l'ancien
schéma « Der Zwilling, lebendig » (réseau de points), pas la ville. `index.html` de la maquette est la version three.js
(CDN jsdelivr, bloqué hors réseau : rien ne s'affiche) ; `plan.html` est un gabarit (`<!--SCHICHTEN-->`, `<!--PLAN-->`).
**Décision** : la référence est `veroeffentlicht/index.html` (= `plan.html` assemblé, celui que `app-bauen.mjs` emballe dans
`planspiel.gen.js`). Les quatre vieilles captures sont à remplacer (hors de mon lot) ; les nouvelles sont dans `captures/`.

## 1. Forme de la ville : identique

| Mesure | 1440 clair | 1440 sombre | 390 clair | 390 sombre |
|---|---|---|---|---|
| Éléments de forme du SVG (`path`, `polygon`, `line`, ancres des pastilles) app / maquette | 1633 / 1633 | 1633 / 1633 | 1633 / 1633 | 1633 / 1633 |
| Éléments de forme différents | 0 | 0 | 0 | 0 |
| Écarts restants | cadrage caméra + contre-échelle des pastilles + 30 points animés | idem | idem | idem |

À scène de même hauteur (app en 1440 × 1147, maquette en 1440 × 900 : 834 px de scène chacune, zoom 0,4351 / 0,4395), l'image
de l'app recalée sur celle de la maquette ne diffère que par du bruit de bord (7,1 % de pixels > 40, 1,8 % > 80, aucune zone
pleine) : mêmes îlots, mêmes routes, mêmes tours, mêmes 7 Bahnhöfe. Capture : `captures/forme-maquette-gauche-app-droite.png`.
**La forme validée par la Chefin est conservée.**

Différences de LECTURE (pas de forme), notées une par une :

| # | Différence | Mesure | Qui a raison | Suite |
|---|---|---|---|---|
| F1 | En 1440 × 900, la scène de l'app fait 1390 × 585 (maquette 1440 × 835) : zoom 0,292 au lieu de 0,4395 (−34 %). Sous 0,3, la ville passe au niveau de détail « 0 » : **59 noms disparaissent** (Geschäftsführung, Projektmanager, « Beauftragt 280,5 Std. », « Bestätigt … hier hakt es » …), il ne reste que des icônes. Le téléphone (390, zoom 0,356) montre donc plus de noms que l'ordinateur. | `svg[data-lod]` = « 0 » app, « a » maquette | la maquette (lecture validée) | patch 02 |
| F2 | En 390, scène 368 × 683 (maquette 390 × 843), zoom 0,356 au lieu de 0,449 (−21 %), même niveau de détail ; 3 noms de moins. | | conséquence du cadre de l'app | aucun patch (la hauteur `clamp(35rem,100dvh − 11rem,62rem)` est celle de l'hôte) |
| F3 | En 390, la carte d'accueil empile « Rundgang » et « Der Regelkreis » (296 px de haut, la ville est cachée) ; la maquette les met côte à côte (≈ 215 px). | hauteur 296 → 220 px après patch | la maquette | patch 04 |
| F4 | Cadre de l'app : carte d'en-tête crème et or (« Mein Zwilling · Planspiel / Dein Betrieb als Stadt / Du bist … »), pas de « Ich bin », bouton Vollbild. | — | l'app (03898f1383, 4899daec72 : demande de la propriétaire) | rien |
| F5 | Dans la fiche claire, les cartes de dossier (`.pl-dz`) restent en nuit (règle `NACHT` de `app-bauen.mjs`) : îlots sombres dans un panneau blanc. Contraste interne bon. | — | à trancher (cohérence clair) | noté, pas de patch : c'est le générateur |
| F6 | Police : la maquette demande Inter à Google (bloqué) ; l'app prend `var(--jf)`. | — | l'app (aucun réseau tiers) | rien |

## 2. Texte coupé, débordement

Contrôle automatique (chaque élément de texte visible : texte plus large que sa boîte coupée, hors fenêtre, coupé par un
cadre `overflow:hidden`) sur la page d'ouverture et une fiche ouverte, 4 configurations ; puis les **59 fiches × 4 onglets**
(« Was ist das? », « Was passiert hier? », « Einstellen », « Was wäre, wenn? ») en 390, l'onglet « Was » en 1440.

| Constat | Où | Patch |
|---|---|---|
| Aucun défilement horizontal de la page (scrollWidth = clientWidth) | 4 configurations | — |
| Aucun « undefined », « NaN », « [object », aucune heure en « h » (toujours « Std. ») | 236 fiches | — |
| 390 : titre « Dein Betrieb als St… » coupé (221 px de texte pour 214) | `.pl-in-app .pl-titel b` | 04 : 1,25rem sous 30rem |
| 390 : onglet « Was wäre, wenn? » de la fiche coupé au bord droit (rangée défilante sans indice) | `.pl-in-app .pl-reiter` | 04 : la rangée passe sur deux lignes sous 30rem |
| 390 : contenu de la fiche visible sur ≈ 150 px (en-tête, onglets et pied prennent le reste) | `.pl-seite` `height:min(58%,32rem)` | 04 : `min(70%,32rem)` dans l'app sous 30rem (≈ hauteur absolue de la maquette) |
| 390 : chemins d'écran de la fiche « Verwaltung › Dokumente & Scheine » etc. finis en « … » | `span.pl-app` | voulu (ellipse prévue), pas de patch |

## 3. Contraste (WCAG AA : 4,5 : 1, 3 : 1 pour le grand texte)

Calcul sur la couleur rendue (opacités composées) contre le premier fond opaque ; texte SVG contre sa pastille ou la nuit
(`#050D14`). 1440 et 390, clair et sombre, ouverture + fiche ; les 236 fiches en clair.

| Texte | Avant | Après | Patch |
|---|---|---|---|
| Nombre d'étapes en or dans « … ist dran » (fiche, onglet « Was passiert hier? »), clair | **2,36 : 1** (`--akzent` #C9A44C sur blanc) | 6,70 : 1 (`--akzent-tx` #6F5926) | 04 |
| `.pl-pille.wartet` (texte en `--akzent`), clair | même famille, même défaut | `--akzent-tx` | 04 |
| « DER WEG DER STUNDE » (sol de la ville, 17 px gras, `fill-opacity:.55`) | **4,11 : 1** | 4,93 : 1 (`.62`) | 04 |
| Tous les autres textes HTML de la page et des fiches | ≥ 4,5 | — | — |

Cause commune (pour le générateur, hors patch) : `app-bauen.mjs#farbe()` traduit un or de TEXTE en `var(--akzent)` (l'or des
fonds) ; l'app réserve `--akzent-tx` au texte (`src/styles.js:442`). 7 règles de `PS_CSS` utilisent `color:var(--akzent)` ;
2 sont du texte (corrigées par 04), 5 des icônes (Vollbild, menu actif, carte d'accueil) : non-texte, laissées.

## 4. Focus clavier

Tab depuis le haut, 45 arrêts relevés par configuration (élément, anneau visible, `:focus-visible`, position).

- **Visible** : 45/45 arrêts avec un anneau (outline ou ombre) et `:focus-visible`, dans les 4 configurations.
- **Ordre (avant)** : 73 arrêts ; après les 7 boutons de l'en-tête viennent **59 bâtiments de la ville**, puis seulement
  la carte d'accueil (« Rundgang »), « Zeichen » et le menu du bas (« Überblick … Einstellen »). Entrée sur un bâtiment ouvre
  la fiche mais **le focus reste dans la ville** : la fiche n'arrive qu'après tous les bâtiments restants.
- **Ordre (après 03)** : Mein Zwilling → Planspiel → Alles finden → Kleiner → Größer → Ganze Stadt → Vollbild → Schließen →
  Rundgang → Der Regelkreis → Zeichen → Überblick → Was läuft? → Mein Platz → Was wäre, wenn? → Einstellen → la ville ;
  Entrée sur un bâtiment → focus sur « Schließen » de la fiche. Empilement inchangé (tous les calques ont un z-index ≥ 3,
  la carte aucun) ; aucun sélecteur `~`/`:first-child` ne dépend de la place de `.pl-karte`.
- Noté sans patch : les onglets « Mein Zwilling / Planspiel » ont `role="tab"` sans `aria-controls` ni flèches (les deux sont
  atteignables par Tab, rien n'est bloqué).

## 5. Temps d'ouverture (mesuré)

Clic sur « Planspiel » → `window.PL_BEREIT === true` ; première image = deux `requestAnimationFrame` après. 5 essais, page neuve
à chaque essai ; « wieder » = retour à « Mein Zwilling » puis réouverture (la ville déjà démarrée).

| | ouverture (ms) | médiane | 1re image | réouverture | tas JS |
|---|---|---|---|---|---|
| 1440, prod-1215 | 810 · 724 · 814 · 781 · 766 | **781** | 811 | 107 (93–133) | 38 Mo |
| 390, CPU × 4, prod-1215 | 2914 · 2682 · 3271 · 3109 · 3008 | **3008** | 3061 | 425 (392–458) | 38 Mo |
| 1440, avec 01 | 760 · 733 · 743 · 800 · 712 | 743 | 787 | 106 | 38 Mo |
| 390, CPU × 4, avec 01 | 2865 · 2915 · 2837 · 3108 · 3113 | 2915 | 2962 | 426 | 38 Mo |

Chargement de la scène (navigation → « Mein Zwilling » affiché, clé AUS, médiane de 5) : 455 ms → **416 ms** avec 01 ; CPU × 4 :
1330 → **1245 ms** (le module de 4 Mo n'est plus lu au chargement). Serveur local : le téléchargement réel (611 Ko gzip) s'ajoute
à la PREMIÈRE ouverture avec 01, puis le cache du SW. Profil de l'ouverture (1440) : ≈ 960 ms échantillonnés, surtout le
script de la ville (`planspielStarten`), mise en page 34 ms, ramasse-miettes 22 ms — pas de patch : c'est le code de la maquette.

## 6. Poids du bundle (build de prod, `NODE_ENV=production npm run build`)

| | 6346443653 | prod-1215 8cba4a8774 | écart | prod-1215 + 01…04 |
|---|---|---|---|---|
| Fichiers sous `assets/` (comptés contre `MAX_ASSETS`) | **137** | **137** | 0 | **138** |
| Fichiers de `dist/` | 176 | 176 | 0 | — |
| Octets `assets/` | 33 298 477 | 36 816 478 | **+3 518 001** | 36 817 531 |
| Octets `dist/` | 65 545 584 | 69 063 585 | +3 518 001 | — |
| Somme gzip −9 de `assets/` | 8 678 124 | 9 324 552 | **+646 428** | — |
| `tagesbericht-*.js` | 549 213 (gz 142 016) | **4 065 698 (gz 788 347)** | +3 516 485 (gz +646 331) | 695 534 (gz 177 755) |
| `planspiel.gen-*.js` | — | — (dans `tagesbericht`) | — | 3 371 217 (gz 610 725) |

- **Aucun nouveau morceau** dans prod-1215 : mêmes 137 noms de fichiers ; la borne `MAX_ASSETS = 140` (`public/sw.js`) n'est
  **pas atteinte** (137/140, marge 3) — l'énoncé « déjà atteint » ne correspond pas à la mesure.
- Mais tout le poids est dans `tagesbericht-*.js` : ce morceau porte AUSSI « Mein Tagesbericht » (`App.jsx` : `import("./tagesbericht-…").then(e => e.MeinTagesbericht)`).
  Chaque ouverture de « Mein Tagesbericht » ou de « Mein Zwilling » télécharge et lit **+646 Ko gzip / +3,5 Mo**, clé AUS comprise.
- Le patch 01 ramène `tagesbericht` à +35 Ko gzip (le code de l'hôte, des lecteurs et des gestes) et met la ville dans
  un morceau chargé à la demande — **+1 fichier (138/140)**, ce qui contredit la consigne « aucun nouveau chunk ». Voir 01.

## 7. Règles de style

- `<select>`, `type="date|time"`, `#000`, « h » pour les heures : aucun (code de l'hôte, `PS_CSS`, textes rendus de 236 fiches).
- `px` autre que 1px : **dans prod-1215** — `PlanspielTor.jsx` `KNOPF.borderBottomWidth: 2` (React écrit « 2px ») → corrigé
  par 04 (`.125rem`) ; dans `PS_CSS` : `999px` × 9, `1.5px` × 2, `2px` × 2 (`0 1px 2px`). Source : maquette
  `docs/planspiel-1215/plan/plan-app.css` lignes 10, 37, 56, 58, 61, 78, 80, 86, 87, 91, 95. À corriger à la source puis
  régénérer (`999px` → `62rem` ou `50%`, `1.5px` → `1px`, `0 1px 2px` → `0 1px .125rem`) : je ne patche pas la ligne générée
  de 75 Ko.
- Crème et or : respectés (jetons `--flaeche`, `--akzent`, `--akzent-tx`) ; la nuit de la ville est voulue (validée).
- Mes patchs : aucune valeur en px sauf `1px`, aucun `#000`, aucun `<select>`.

## 8. Les patchs

Tous : `git diff` sur la tête de `reprise/planspiel-prod-1215` (8cba4a8774). Vérifié dans le worktree jetable :
`git apply --check` OK pour **chacun seul**, et la série 01 → 04 s'applique dans l'ordre sans conflit.
Avec les quatre : bancs `src/modules/planspiel1215/` (dont le banc Chromium de l'hôte) **156/156 en UTC, 156/156 en
Europe/Berlin** ; build de prod OK (138 fichiers). Aucun patch ne touche la paie, `App.jsx`, `AssistentFrage.jsx` ;
fichiers touchés : `host/PlanspielTor.jsx` (01, 04) et `host/planspiel.gen.js` (02, 03).

### 01-stadt-erst-beim-oeffnen.patch — la ville chargée à l'ouverture de l'onglet
- Constat : +646 Ko gzip pour chaque « Mein Tagesbericht » (§ 6).
- Changement : `PlanspielTor.jsx` n'importe plus `planspiel.gen.js` ; `import()` au premier montage de `PlanspielBuehne`
  (une fois par session, promesse gardée), « Die Stadt wird geladen … » pendant le chargement, « Die Stadt lädt gerade nicht.
  Prüfe die Verbindung und öffne den Reiter noch einmal. » si le morceau manque. La porte `starten` des bancs reste.
- Mesure : `tagesbericht` 788 → 178 Ko gzip ; chargement de la scène −39 ms (−85 ms en CPU × 4) ; ouverture inchangée en local.
- Risque : **+1 fichier sous assets/ (138/140)** — contraire à la consigne « aucun nouveau chunk » ; **à trancher par REPRISE /
  la Chefin, ne pas appliquer sans accord**. Hors ligne, la première ouverture sans visite préalable montre la phrase au lieu de la
  ville (avant : la ville venait avec `tagesbericht` s'il était en cache). Une version « 0 fichier de plus » demanderait de
  payer ce fichier par un autre (comme Q11, `FAUL_KLEIN` dans `scripts/lib/chunk-plan.mjs` + son banc qui compte 14) : hors de ce lot.

### 02-beschriftung-in-der-app.patch — les noms de la ville en 1440
- Constat : F1 (59 noms cachés en 1440 × 900).
- Changement : dans l'app seulement (`svg.closest(".pl-in-app")`), le niveau de détail « 0 » commence sous k = 0,25 au lieu
  de 0,3. La maquette publiée ne change pas.
- Mesure : `data-lod` « 0 » → « a » en 1440 × 900 ; la ville se lit comme la page validée (`captures/patch02-1440-hell.png`).
  En dessous de 501 px de scène, les icônes seules reviennent.
- Risque : fichier GÉNÉRÉ — à reporter dans la maquette `plan/p3-karte.js:424`, sinon perdu à la prochaine génération ;
  entre 0,25 et 0,3 l'évitement des pastilles en masque quelques-unes (Materialwirtschaft, Kraftstoff restent en icône) et
  la pastille « Der Zwilling » touche le bord haut.

### 03-tastatur-reihenfolge.patch — l'ordre du clavier
- Constat : § 4 (59 bâtiments avant le menu ; fiche hors d'atteinte après Entrée).
- Changement : `.pl-karte` passe après les calques dans `<main class="pl-buehne">` (avant `.pl-decke`) ; Entrée sur un
  bâtiment → focus sur « Schließen » de la fiche ouverte.
- Mesure : « Überblick » (menu du bas) au 12e Tab au lieu du 71e ; focus dans la fiche après Entrée ; capture 390 identique.
- Risque : fichier GÉNÉRÉ — à reporter dans `plan/p6-seite.js:19` et `:313`. Ordre de lecture d'un lecteur d'écran :
  menu avant la ville (la ville garde son `aria-label`).

### 04-schmal-und-kontrast.patch — 390, contrastes, un px
- Constat : § 2 (titre, onglet, carte d'accueil, hauteur de fiche), § 3 (or en texte, sol), § 7 (`2px`).
- Changement : `FINITION_CSS` dans `PlanspielTor.jsx`, posée une fois (`#ps1215-finition`) quand l'onglet Planspiel s'ouvre,
  sélecteurs `.ps1215-tor .ps1215 …` (plus précis que `PS_CSS`, donc indépendants de l'ordre et d'une régénération) ;
  `KNOPF.borderBottomWidth` `.125rem`.
- Mesure : 0 texte coupé, 0 contraste < AA dans les 4 configurations (ouverture + fiche) ; carte d'accueil 296 → 220 px.
- Risque : dépend des noms de classes de la ville (`.pl-titel`, `.pl-start`, `.pl-reiter`, `.pl-seite`, `.pl-dran`,
  `.pl-pille`, `.t-boden`) ; ne s'applique qu'à l'intérieur de la porte (`.ps1215-tor`) : une vue O6 qui monterait
  `PlanspielBuehne` seule devra appeler la même feuille (`FINITION_CSS` est exportée).

## 9. Captures (`captures/`, réduites)

`maquette-v23-1440.png` (référence), `prod-1440-hell.png`, `patch02-1440-hell.png`, `prod-390-hell.png`,
`patch04-390-hell.png`, `patch04-390-dunkel-fiche.png`, `forme-maquette-gauche-app-droite.png`.
