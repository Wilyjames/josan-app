# Audit CSS 1111 — profil **Mitarbeiter** (code sonde `ma`) — RÉSUMÉ

Base d'audit : worktree local **e5cf6541b9 + `PATCH-App.jsx` (arbre)** (= prod @8ccb1e3112 + têtes livrées W1…W7, has-invalidation,
ma-gold + `PATCH-App.jsx-has-invalidation.diff` dans l'arbre). Mesure seule, local (vite DEV + Chromium,
réseau coupé hors 127.0.0.1). Données brutes : `ma.json`.

> **État : partiel.** Les 7 écrans sont mesurés sur toute la matrice. La mesure des **modales et tiroirs**
> est écrite et prête mais **non lancée** : ordre d'arrêt navigateur d'A (…bg3j), relayé par M3.chef-css le
> 12.11 à 06:29Z — plus aucun navigateur jusqu'au feu vert. Ce résumé sera complété ensuite.

## 1. Couverture

| | |
|---|---|
| Écrans mesurés | **6** |
| Largeurs | 10 (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) |
| Thèmes | 2 (hell, dunkel) |
| **Cases passées** | **120 / 120** |
| Cases en erreur | **0** |
| Cases manquantes | **0** |
| Cases avec au moins un défaut | 24 |
| Cases sans défaut | 96 |

Tactile simulé (`hasTouch`, `pointer:coarse`) ≤ 1180 px, souris au-delà.

## 2. Écrans, onglets et modales mesurés

**Le profil Mitarbeiter a 6 écrans + 1 modale de tête**, pas 7 écrans.

**Écrans (6)** — lus à l'exécution dans la barre `[data-anker^="ma-tab-"]` :
`heute` · `plan` · `stunden` · `chat` (Team) · `tank` · `material`.
Le 7e bouton de la barre, `profil`, **n'ouvre pas un écran** mais la feuille de tête (§ 6) : sa case
s'appelle `profil⧉menu-tete` et compte parmi les modales. Les 20 anciennes cases `view="profil"` du premier
balayage — qui mesuraient en réalité l'écran précédent — ont été **retirées** du `.jsonl` avant agrégation
(`grep -v '"view":"profil"'`), et non pas laissées à côté des nouvelles : leurs clefs diffèrent, la dernière
mesure ne les aurait pas remplacées.

Les ancres `ma-tab-antr`, `ma-tab-fl`, `ma-tab-fremd` existent dans les sources mais **ne sont pas rendues** :
`src/modules/maTabbar/MaNav.jsx` rend `MA_NAV_TABS` (6 onglets) + le bouton profil, et le repli historique
de `src/legacy/App.jsx` l. 19918 rend les mêmes 6. Elles viennent d'autres modules (tutoriel, tests).

**Onglets internes : AUCUN.** Vérifié deux fois — par `--onglets` de la sonde (`[role="tab"]`) et par un
balayage bien plus large (`[role="tablist"]`, `.seg`, `.pills`, `.chips`, `.segmented`, `[data-anker*="tab"]`,
hors barre MA et menu latéral) : les 7 écrans du Mitarbeiter n'ont pas de barre d'onglets interne.

**Modales et tiroirs principaux (14, la feuille de tête comprise) — repérés DANS LE CODE, PAS ENCORE MESURÉS** (feu vert navigateur attendu) :

| case prévue | ouvreur | calque | source |
|---|---|---|---|
| `profil⧉menu-tete` | bouton `profil` de la barre MA (`.mx-me`) | `.mx-sheet.on` | `maTabbar/MaNav.jsx:38` — écrit par la sonde @d9c838bf1a |
| `heute⧉menu-tete` | `[data-anker="ma-kopf-menu"]` | `[data-anker="heute.panel"].mx-sheet.on` | `src/modules/ma-design/MaKopfTor.jsx:137` |
| `heute⧉abweichung-melden` | `[data-anker="heute.abweichung"]` | `.mx-sheet.on` | `src/modules/ma-design/MaHeute.jsx:510` |
| `chat⧉antraege-belege` | `[data-anker="ma-team-b1.antraege"]` | `.mx-sheet.on.mx-sh-b` | `maTeamB1/AntraegeKnopf.jsx:12` → `ma-einreichen/MaC2Einreichen.jsx:10` |
| `chat⧉neue-nachricht` | « Neue Nachricht » | `.mx-sheet.on.mx-sh-b` | `maTeamB1/NeuNachrichtBlatt.jsx:21` |
| `chat⧉antrag-detail` | carte d'un antrag envoyé | `.mx-sheet.on.mx-sh-b` | `maTeamB1/GesendetBlatt.jsx:20` |
| `plan⧉schicht-detail` | carte d'une schicht | `.mx-sheet.mx-q-blatt.on` | `maDesign2/plan/Plan.jsx:302` |
| `plan⧉verfuegbarkeit` | `[data-anker="ma-plan-verfuegbarkeit"]` | `.mx-sheet.mx-q-blatt.on` | `maDesign2/plan/Plan.jsx:317` |
| `stunden⧉urlaub-beantragen` | `[data-anker="ma-stunden-urlaub"]` | `.mx-sheet.mx-q-blatt.on` | `maDesign2/stunden/Stunden.jsx:295` |
| `stunden⧉glocke` | `[data-anker="schale-glocke-knopf"]` | `.mx-sheet.on` (« Benachrichtigungen ») | `notifications/components/NotificationBell.jsx:273` |
| `tank⧉neue-anfrage` | « Neue Anfrage » | `.mx-sheet.on` | `maB3/TankBlattNeu.jsx` |
| `tank⧉kraftstoff-konto` | « Mein Konto » | `.mx-sheet.on` | `maB3/TankBlattBeleg.jsx` |
| `material⧉qr-scannen` | `[data-anker="ma-material-scan"]` | `.modal-bg` | `material/components/MaterialScan.jsx` (ouvreur `MaterialMaBereich.jsx:203`) |
| `material⧉stueck-detail` | carte d'un article | `.modal-bg` | `material/components/MaterialAktionSheet.jsx` |

Liste établie **depuis le code** (`role="dialog" aria-modal="true"` dans les modules `ma-*`, `maB3`,
`maTeamB1/B2`, `maDesign2`, `material`), recoupée avec le repérage au navigateur fait avant l'arrêt.
Les demandes de la pile « Anträge & Belege » (Urlaub, Krankmeldung AU, Sonstiger Antrag,
Mitarbeitergespräch, Vorschuss) s'ouvrent **dans** `chat⧉antraege-belege` : elles sont couvertes par cette
case et par `chat⧉antrag-detail`. Les feuilles « Suchen », « Info zur Gruppe », « Problem melden » et les
tiroirs de `maB3` (Beleg, Material-Übergabe) sont repérées mais hors des 13 les plus utilisées.

> **Masquage** : au moment du commit, tout texte relevé dans `tank⧉kraftstoff-konto`, `chat⧉antrag-detail`
> et la pile Vorschuss (montants, noms) sera remplacé par « [masqué] » — sélecteur et mesure gardés.

## 3. Défauts par critère (120 cases d'écran)

| critère | occurrences | cases touchées |
|---|---|---|
| `var-non-definie` | 96 | 24 |
| défilement horizontal de page | **0** | 0 |
| texte qui déborde / coupé | **0** | 0 |
| chevauchement de textes | **0** | 0 |
| cible < 44×44 — **tactile** (≤ 1180 px) | **0** | 0 |
| cible < 44×44 — **souris** (> 1180 px) | **0** | 0 |
| contraste < 4,5:1 (3:1 gros texte) | **0** | 0 |
| sticky/fixed à fond transparent | **0** | 0 |
| CLS > 0,1 | **0** | 0 (CLS maximum relevé : **0,000**) |
| mode sombre cassé (fond clair résiduel) | **0** | 0 |

Le critère `var-non-definie` ne tourne qu'à la **première largeur de chaque passe** (320 en tactile,
1280 en souris) : 6 écrans × 2 thèmes × 2 passes = 24 cases, 4 variables chacune = 96.

**Ce zéro porte sur des écrans réellement peints**, pas sur des coquilles vides : contrôle à l'œil à 390 px,
hell et dunkel — 32 à 65 feuilles de texte par écran, hauteurs de contenu 643 à 1857 px, 3 à 25 cibles,
`data-theme` = `light` / `dark` conforme, photos prises pour les 7 écrans dans les deux thèmes.

## 4. Les défauts les plus répandus

Il n'y a que **4 défauts distincts** sur tout le profil (moins que les 15 demandés : il n'y en a pas plus).
Chacun touche les **24** cases où le critère tourne, soit les 6 écrans × 2 thèmes × 2 passes.

Aucune photo n'a encore confirmé l'un de ces quatre défauts : ils sont tous **À VÉRIFIER à l'œil**.
Le porteur et la définition des variables sont lus **dans l'arbre mesuré** (`--racine`), pas dans la branche
de rapport.

| # | critère | sélecteur | pire mesure | cases | porteur probable | à l'œil | état du correctif |
|---|---|---|---|---|---|---|---|
| 1 | `var-non-definie` | `--st-err` | sans repli, dans `.macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff` | 24 | `src/styles/maPremium.js:126` (classe `cak-ic` : `modules/chat/components/MaChatSchichten.jsx`, `MaEinreichen.jsx`) | **À VÉRIFIER** | corrigé par `m3/css-styles-1111` (non fondu) |
| 2 | `var-non-definie` | `--slate` | sans repli, dans `.fuss-fremd` | 24 | `src/styles.js` (**fichier unique, compte A**) | **À VÉRIFIER** | corrigé par `m3/css-styles-1111` (non fondu) |
| 3 | `var-non-definie` | `--t-basis` | sans repli, dans `.ze-abr-vor b, .ze-abr-end b` | 24 | `src/styles.js` (**fichier unique, compte A**) | **À VÉRIFIER** | corrigé par `m3/css-styles-1111` (non fondu) |
| 4 | `var-non-definie` | `--line-soft` | sans repli, dans `.vb-kopf:hover` | 24 | `src/styles.js:18249` | **À VÉRIFIER** | corrigé par `m3/css-styles-1111` (non fondu) |

Les quatre sont confirmés à la source : `git grep -E "\-\-<nom>\s*:" -- src index.html` ne rend **rien**,
et aucun `var(--x, repli)` — la déclaration tombe donc, et la couleur revient à l'héritage ou à l'initial.

**Portée réelle, dite honnêtement** : le critère balaie **toutes les feuilles de style chargées**, pas les
seuls nœuds de l'écran. Les n° 2, 3 et 4 (`.fuss-fremd`, `.ze-abr-*`, `.vb-kopf`) sont des règles **d'autres
écrans** — elles pèsent sur l'app, pas sur ce que voit le Mitarbeiter. Le **n° 1 est le seul qui vise
vraiment le profil** : son sélecteur commence par `.macontent[data-ma-tab]`, c'est-à-dire le contenu du
Mitarbeiter, pour l'icône « Kraftstoff » des cartes de demande sur tous ses écrans sauf `heute` et `plan`.
Vérification à l'œil du n° 1 (couleur réellement peinte de `.cak-ic.ton-kraftstoff`) : **À VÉRIFIER**, au feu vert.

### Masquage — contrôle fait

Aucun nom de la démo (`src/lib/demoData.js`, 39 formes extraites : collègues, lieux, fichiers) n'apparaît
dans `ma.json`, dans ce résumé, dans le RAPPORT, ni même dans les `.jsonl` bruts — **0 occurrence**,
vérifié par `grep -F -f` sur toutes les formes à la fois. C'est attendu : les seuls défauts retenus sont des
`var-non-definie`, dont la mesure ne porte que des sélecteurs CSS, jamais du texte de page. Le masquage
restera à faire sur les modales, qui, elles, relèveront du texte (`tank⧉kraftstoff-konto`,
`chat⧉antrag-detail`, pile Vorschuss).

### Où en est le correctif (vérifié à la source, pas repris de confiance)

Les quatre sont **déjà corrigés sur `m3/css-styles-1111` @e2e8eaedbb**, branche **non fondue et absente de
la base d'audit** : sur la base mesurée, les quatre défauts sont donc bien réels. Contrôlé commit par commit :

| variable | sur la base d'audit @8ccb1e3112 | sur @e2e8eaedbb | remplacée par |
|---|---|---|---|
| `--st-err` | 1 usage (`maPremium.js`) | **0 usage** | `var(--st-gefahr)` — définie (`styles.js:9444/9491/9512`, `styles/ma-app-tokens.js:145`) |
| `--slate` | 1 usage | **0 usage** | jeton de surface/texte (`60af5dd887`, `.fuss-fremd`) |
| `--t-basis` | 1 usage | **0 usage** | idem |
| `--line-soft` | 6 usages | 3 usages, **plus aucun dans une feuille chargée** | `var(--linie-weich)` — définie (`styles.js:9405`) |

Deux précisions que la correction ne couvre pas :
- `--line-soft` subsiste **3 fois** dans `src/modules/smart/verbunden.css.txt` (l. 45, 76, 91). Ce fichier
  `.txt` n'est pas une feuille chargée — il n'entre donc pas dans la mesure — mais c'est une copie des mêmes
  règles qui, elle, garde la variable morte. À signaler au porteur de `smart`, pas un défaut de ce profil.
- `audit-json.mjs` jugeait « définie » toute variable trouvée par `git grep` dans `src`, **fichiers de test
  compris** : une variable définie seulement dans un test passait pour vivante. **Corrigé depuis dans
  l'outil partagé** (@a403f1e598, `git grep` hors `__tests__` et `*.test.js(x)`), et cette sortie est
  régénérée avec. Le compte ne change pas : les 4 mêmes variables, et aucune des 5 autres relevées en brut
  (`--wallc`, `--text`, `--menue-oben`, `--tc`, `--dg-soft`) n'était définie seulement dans un test.

## 5. Faux positifs relevés

- **Aucun faux positif prouvé dans `ma.json`** à ce stade — et aucun défaut confirmé à l'œil non plus :
  les 4 variables sont vérifiées **à la source** (aucune définition hors tests, aucun repli, dans l'arbre
  mesuré), mais **aucune photo** ne les confirme encore. Elles restent donc **À VÉRIFIER à l'œil**, et ce
  mot ne sera retiré qu'une fois la photo prise.
- Les 5 autres variables que la sonde avait relevées en brut — `--wallc`, `--text`, `--menue-oben`, `--tc`,
  `--dg-soft` — **sont définies** dans `src` : `audit-json.mjs` les écarte déjà. Elles ne sont pas des défauts.
- **Faux positif d'un de mes outils, pas de la sonde** (noté pour la suite) : mon pilote de découverte
  prenait le dernier calque correspondant, or `.mx-sheet.mx-q-blatt` (13 px de haut) est présent en
  permanence dans le DOM. Règle corrigée : exiger `.mx-sheet.on` / `.modal-bg` / `[aria-modal]` **et** une
  hauteur > 80 px. Trois modales (`plan⧉verfuegbarkeit`, `stunden⧉urlaub-beantragen`, `stunden⧉glocke`)
  restent « à confirmer » pour cette raison.

## 6. Réserve de mesure à lever (constat remonté à M3.chef-css)

L'onglet **`profil`** de la barre MA ne change pas l'écran : `MaNav.jsx` l. 38-39, le bouton
`.mx-me[data-anker="ma-tab-profil"]` fait `kopfMenuOeffnen() || setTab("profil")` — il **ouvre la feuille de
tête**. La sonde le compte comme un écran : ses 20 cases `profil` mesurent en réalité l'écran précédent
(photo à l'appui : `profil` à 390 px est identique à `material`, titre « Material »). Donc **6 écrans
distincts + 1 doublon**, et le menu de tête n'est pas mesuré comme la modale qu'il est.
Les 20 cases `profil` restent dans `ma.json` (couverture prouvée, statut `ok`) mais **ne valent pas** comme
mesure d'un 7e écran. **Corrigé depuis dans la sonde partagée par M3.chef-css** (@35a774b863,
`sonde.mjs` l. 82-97 : si `.macontent[data-ma-tab]` ne bouge pas après le clic, la case s'appelle
`<écran>⧉menu-tete` et ne compte pas comme écran). Au feu vert, seul `profil` sera rejoué — les 6 écrans
sont acquis. **Rien corrigé ici** : mesure seule ; le correctif est celui du chef, dans l'outil partagé.
