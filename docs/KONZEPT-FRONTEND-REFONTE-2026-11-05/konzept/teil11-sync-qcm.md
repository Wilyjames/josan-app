## 13 Les autres fenêtres se synchronisent (die anderen Fenster)

### 13.1 Ce que l'ordre impose

Mot pour mot, 05.11.2026 : « quand tu auras fini, les autres fenêtres devront se synchroniser à ton concept ». Et, à 09 h 20 : « tu es libre, tu ne dois t'accrocher à aucun repère pour le tutoriel ; tu fais comme tu veux, ton travail est strictement indépendant ».

Deux conséquences, et pas une de plus.

1. **Le sens de la dépendance est fixé.** Ce document ne s'adapte pas aux travaux en cours ; les travaux en cours s'adaptent à lui. Une branche ouverte avant la publication n'a aucun droit d'antériorité sur une section de ce concept : elle se range dans un lot du §12, ou elle attend, ou elle est abandonnée avec son motif au registre (§13.5). Le seul texte qui gagne sur ce document est un ordre écrit du propriétaire postérieur au 05.11.2026.
2. **Le tutoriel intégré n'est pas une contrainte.** Il n'y a ni lot « tutoriel » au §12, ni réserve « le tutoriel vise cette ancre » dans un chapitre. Les 271 ancres distinctes que ses 82 chapitres lisent (`TUTORIAL-INVENTAR.json`, 12.10) sont une bonne pratique d'ingénierie, parce que les recettes LAUF 4 (`rz-*`) et les bancs d'écran les lisent aussi ; une ancre change quand le chapitre dit laquelle et pourquoi, et le tutoriel se remet dessus après.

Ce qui ne change pas avec cet ordre : les invariants du §0 (aucun écran, geste, information, menu, droit retiré ; allemand seul ; données et serveur intouchés ; les bancs de qualité verts). Se synchroniser au concept, c'est se synchroniser à ces invariants aussi.

### 13.2 La règle pour toute fenêtre, dès la publication

Dès que ce document est au socle (train 12, §13.4), toute fenêtre qui touche au front obéit aux douze lignes ci-dessous. Elles sont la forme du brief ; le fond est dans le chapitre que le lot cite.

| N° | Règle | Mesure qui la tient |
| --- | --- | --- |
| 1 | Lire le §12 en entier, puis prendre UN lot, par son numéro (L0 à L30). Un lot non listé n'existe pas : il se demande à la coordinatrice, qui l'ajoute au §12 avec sa date. | le RENDU cite « L<n> · §<section> » |
| 2 | N'écrire que les fichiers du lot (§12 : fichiers DISJOINTS). `src/legacy/App.jsx` se prend par jeton, un lot à la fois, et ses trois points d'insertion nommés (§10 : `return(<div className="shell">` l.5219 ; `maxH` l.11950 ; l'en-tête/barre MA) sont les seuls autorisés. | `git diff --stat` ⊆ liste du lot ; App.jsx = 22 520 lignes ou le banc d'épingle révisé dans le même commit |
| 3 | Employer les Bausteine dès qu'ils existent (§6) : plus aucun `.sec`, `.kpi`, `.btn-*`, `.kf-item`, `.drow`, `.hint`, `.okrow` NEUF dans un écran migré ou dans un écran neuf. Un écran non encore migré garde les siens tels quels (il n'en ajoute pas). | compteur à cliquet d26 : occurrences de ces classes dans `src/` ne peuvent que baisser |
| 4 | Aucune couleur en dur hors `src/styles/grund/tokens.css` : ni hexadécimal, ni `rgb()`, ni `color-mix()` sur un littéral. | d26 : 0 hex hors tokens ; plafonds `p2` (1 742 / 99 / 178) et `wortlaut-444` (hex ≤ 3 843, 900 ≤ 135) jamais dépassés |
| 5 | Aucun `[data-theme=dark]` hors `tokens.css`. Un Baustein ou une feuille de Ressort parle en jetons et ne connaît pas le thème. | d26 : 0 occurrence dans `src/bausteine/**` et `src/zentralen-css/**` |
| 6 | **La chaîne est gelée** : aucune nouvelle couche `src/styles/*.js` (31 fichiers mesurés le 05.11, `tokens.js` compris), aucun ajout dans `qualitaet.js:178`. Tout style neuf va dans un Baustein (`src/bausteine/<Name>/<Name>.css`) ou dans `src/zentralen-css/<ressort>.css`. Les couches existantes se vident lot par lot (§9), jamais ne grossissent. | `ls src/styles/*.js | wc -l` = 31 ; octets de `styles.js` + `src/styles/*.js` ne montent pas |
| 7 | Aucun `@media` hors coque ; dans un Baustein c'est `@container` ; les six seuils nommés `BP = {430, 620, 820, 1020, 1280, 1600}` sont les seuls. | d26 : compteur `@media` à cliquet |
| 8 | Aucune graisse 500 / 650 / 700 / 750 / 850, aucune taille hors `--fs-*`, aucune police hors Inter ; aucun emoji à une position d'icône dans une couche neuve. | d26 ; `wortlaut-444` |
| 9 | Chaque Baustein interactif a `:focus-visible`, une cible ≥ 44 px au téléphone, un `data-anker`, deux thèmes, et rend sans effet au montage (429 bancs rendent par `renderToStaticMarkup`). | d26 ; bancs C (contrastes, sonde a9) |
| 10 | Les bancs Q (qualité) du lot sont joués sur les DEUX coques (`josan.schale=alt` et `=2026`), au code de sortie nu, avant le RENDU. Un banc révisé l'est en connaissance de cause, nommé (§10 : liste des bancs à réviser), dans le même commit que son document. | deux codes de sortie dans le RENDU |
| 11 | Le RENDU tient en 12 lignes (forme LAUF 4, `LANCEMENT-CLOUD-LAUF-4.md` §4.5), plus trois mentions propres au front : la section du concept servie, les quatre planches (1440 et 390, clair et sombre) de l'écran touché, et la ligne « Abweichung : keine » ou l'entrée du registre (§13.5). | lecture du RENDU par la coordinatrice |
| 12 | Pas de « ··· » pour un geste que le propriétaire a nommé ; pas de couleur ni de police neuve ; « nicht gemessen » jamais 0 ; rien de religieux à l'écran sans son mot. | relecture + banc Lumière + banc Zähler |

Une fenêtre qui ne peut pas tenir une de ces lignes n'écrit pas : elle rend « BLOQUÉ » avec la ligne et la question exacte. C'est la règle du LAUF 4, inchangée.

### 13.3 Ce que deviennent les travaux en cours connus

Lu dans `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU-DES-FENETRES.md` (tours 1 à 4, 13.10), `LANCEMENT-CLOUD-LAUF-4.md` (14-15.10, §3 : 26 agents), les pages `TABLEAU/*.md`, et dans les branches du dépôt au 05.11 (tête de l'app : `origin/audit/integration-20261104`, train 11, `3028c797`). Chaque chantier a une ligne : ce qu'il est, où il se range.

| Chantier | Ce qu'il porte (mesuré) | Où il se range |
| --- | --- | --- |
| **Tutoriel intégré** (K16 phase 1, concept 12.10 ; K16V animé, concept 12.10) | Phase 1 fondue au socle sous drapeau fermé `josan:tutorial:integriert` (`sichtRegister.js:25`) ; `TutorialAnstoss` rend null (`App.jsx:615`, monté l.5550 bureau et l.19802 MA) ; 82 chapitres, 271 ancres, lecteur sur l'écran réel. | **Libre.** Il reprend APRÈS la publication et se pose sur la coque neuve : son amorce bureau est le bouton « Hilfe » de la Kopfleiste (§3.2, pièce 4 : l'amorce de CET écran avec son compte de chapitres), son amorce MA la tête MA (§7). Il lit les ancres telles que les chapitres de ce concept les posent. Aucun lot du §12 ne l'attend ; il n'attend aucun lot pour continuer à écrire ses chapitres (données pures). |
| **`claude/refonte-frontend-2026`**, « Rendu, lot 1 » (`57fdde80`, 05.11, +75 lignes dans `breiteFein.js`) | Têtes de module chauffées d'or (liseré, halo d'angle en ombres internes), hauteurs égales des tuiles du Ressort et des Bereiche, `line-clamp`. Mot servi : « corriger et améliorer le rendu de l'existant, sans changer le fond ». | **N'est pas fusionné tel quel.** La partie A contredit §8.1 (le halo-cercle disparaît ; une scène bleu nuit par écran) et la règle 6 du §13.2 (la chaîne est gelée). La partie B (hauteurs égales, phrase lisible en entier) est juste et va dans le Baustein `Karte` et la Ressortseite (L4, L15 et suivants). La fenêtre prend un lot du §12 ; sa branche est fermée avec son motif au registre. |
| **`claude/design-haut`**, `hautDeGamme.js` (03.11, `DESIGN-KONZEPT-HAUT-2026-11.md`) | Déjà dans la chaîne (`qualitaet.js:178`) : jetons `--hg-*`, graisses 650 / 700, verset du jour, ombres longues. | **Gelé.** Ses jetons `--hg-r-*` / `--hg-sh-*` reçoivent en L0 les alias vers `--r-*` / `--sh-*` sur la valeur gagnante (§9, jamais de retrait) ; ses graisses 650 / 700 ne sont pas reprises (§8 : 400 / 600 / 800 / 900) ; le verset du jour est la question Q11. La couche se vide à L30. |
| **`kopfPremium.js`** et **`wochenplanPremium.js`** (débranchés le 05.11, 05 h 20, `60171c93` ; `breiteFein.js:43,45`) | « Non retenus par le propriétaire, refonte front-end dédiée en cours » ; fichiers gardés. | `wochenplanPremium.js` est **repris et fini par L6** (§5 : hauteur naturelle, sous-grille, liseré d'état). `kopfPremium.js` reste débranché (rails d'or, soleils, halos : rejetés le 05.11) et est vidé à L30 avec les autres couches gelées. |
| **`claude/serene-cray-0ys45e`** (audit E6 ; `af001d66`, 05.11 : `src/modules/verwaltung/logic.js`, deux migrations SQL, bancs pglite) | Notifications, paie, renouvellement ordre-indépendant : rien dans la coque ni dans les feuilles. | **Continue** par le train comme aujourd'hui. Si un de ses lots touche `App.jsx`, il prend le jeton (§13.2 règle 2) et ne touche aucun des trois points d'insertion ; s'il ajoute un écran, l'écran naît en Bausteine. |
| **Gate-sweep et ancres d'écran** (trains 10-11 : ancres Kasten `kasten-titel`, `kasten.tag`, `kasten.mitarbeiter-plus` ; Kraftstoff ; `data-baustelle` / `data-uhrzeit` sur MaPlan ; lots ANC1-3 du LAUF 4, forme K16 ④ : `data-anker` stable + `data-id`) | Posent des ancres dans les écrans d'aujourd'hui, par fichiers disjoints, « lignes inchangées ». | **Continuent.** La coque neuve reproduit à l'identique les ancres de coque (`lage.tor`, `konto.schirm`, `zentrale.<id>.<view>`, `menue-*`, `mobbar-*`, `schale-*`) : c'est la condition des bancs Q sur les deux coques. Une ancre posée après la publication dans une zone qu'un lot du §12 migre est annoncée au registre, et le lot la porte. |
| **LAUF 4, agents hors front** (K1 liens, K2 banc, K3 oracle, K4 kontrollen, K7 lecteurs, M4, D1-D3, D-IDEM, CET + S1-S3, K12, K13 ; `LANCEMENT-CLOUD` §3) | Données, portes, Drehbuch, bancs : aucun fichier du §12. | **Inchangés.** Ils ne lisent pas ce chapitre, sauf la règle 2 (jeton App.jsx) quand un correctif D1-D3 touche l'écran. |
| **LAUF 4, écran** (K9 exécuteur, E1, F-COND / F-CLASS ; recettes `rz-*` : `rz-ma-anwesenheit`, `rz-ks-freigabe`, `rz-el-schicht` au train 11 ; M3 écran à blanc ; M7 invariants) | Jouent les gestes à l'écran par `data-anker`, sur l'app servie. | **Jouent sur `josan.schale=alt` jusqu'à L30**, puis sur 2026. Les ancres d'écran (hors coque) ne bougent pas pendant la migration (strangler fig : les écrans d'aujourd'hui sont enveloppés, pas réécrits) ; les ancres de coque sont reproduites. Un rouge d'écran qui apparaît seulement sur 2026 est un défaut du lot de coque, pas de l'écran. |
| **Lot « Bilanz · QM · Breite »** (04.11, tête de `breiteFein.js`) | Wochenbilanz défilable par bloc, QM pleine largeur par `@container` : la lettre de 457 et du 04.11. | **Reste** tel quel jusqu'à ce que L15 (Disposition hors Wochenplan) et L27 (QM) reprennent ces écrans en `Tafel` et `Raster` ; ses règles sont alors vidées dans le même lot. |
| **Concept « Geist »** (autre identité, 05.11 matin) | Refusé par le propriétaire. | Clos. Rien n'en est repris (§0). |
| **Production** (`main`, `npm run deploy:beide`, Wilfrid seul) | Hors de tout tableau. | Inchangé. La bascule par défaut (L30) est un déploiement comme un autre, précédé d'une note de déploiement. |

Deux fenêtres ne doivent plus se partager un écran : à partir de la publication, la coordinatrice attribue les lots du §12 et tient le jeton `App.jsx` ; une fenêtre qui veut « améliorer un rendu » sans lot n'a pas de fichier où écrire.

### 13.4 Les trains : où se fusionne quoi, et dans quel ordre les portes

**Les branches.**

| Branche | Rôle | Qui écrit |
| --- | --- | --- |
| `claude/konzept-frontend-refonte-2026-11` | Le concept (ce document), ses rapports, ses planches, ses maquettes : `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/`. Rien dans `src/`. | La fenêtre du concept, jusqu'à la publication ; ensuite le registre des décisions (§13.5) seulement. |
| `claude/refonte-<lot>` (ex. `claude/refonte-L4-schale`) | Une branche par lot du §12, partie de la tête du train d'intégration au moment de l'ouverture (hash cité dans la page d'état du lot). | La fenêtre du lot, et personne d'autre. |
| `origin/audit/integration-20261104` (train 11, `3028c797`, 05.11) | La branche de train de l'app : c'est là que les lots sont posés, par la coordinatrice seule, train après train (train 12 = le concept ; puis la vague 0). | La coordinatrice. |
| `v2-socle` (branche de train du LAUF 4 : 74 trains au 14.10) | Non visible dans le clone du 05.11 (`origin` ne porte que `main`, `audit/integration-20261104`, `claude/serene-cray-0ys45e`, `claude/refonte-frontend-2026`) : à vérifier au premier `git fetch --prune` de la coordinatrice. Si elle vit, elle reçoit le train d'intégration APRÈS lui, dans cet ordre, jamais l'inverse. | La coordinatrice. |
| `main` | La production. | Wilfrid seul (`npm run deploy:beide`). |

**L'ordre des portes d'un train** (le train du LAUF 4, `lauf4-train`, reste : fetch, `merge-tree`, chaîne LAUF 4 quand `src/` bouge, les deux portes en clair, le banc au code de sortie nu, build, push ; les portes du concept s'insèrent après son étape 6 et avant le build) :

| Ordre | Porte | Ce qu'elle mesure | Verte quand | Naît au lot |
| --- | --- | --- | --- | --- |
| 1 | **Q sur `alt`** | Les bancs de qualité d'aujourd'hui (4 331 fichiers, ≈ 45 000 cas) avec `josan.schale=alt` : rien de ce qui existe n'a bougé. | code de sortie 0 | existe |
| 2 | **Q sur `2026`** | Les mêmes bancs qui rendent la coque (`agenten-responsive-shell`, `wortlaut-556`, `harmonie-mobbar`, `wochenplan-schirm-bank`, `wortlaut-474-portrait`, les 24 bancs du fil, les ~30 bancs `max-height/457`, les recettes `rz-*`), avec `josan.schale=2026`. Un banc révisé l'est nommément (§10). | 0 | L4 (coque), L6 (Wochenplan) |
| 3 | **d26** (`src/__tests__/d26.design-2026.test.js`, lit `dist`) | 0 hex hors `tokens.css` ; rayons, ombres, graisses par jeton ; deux thèmes par Baustein ; `:focus-visible` et `data-anker` par Baustein interactif ; compteurs à cliquet (hex, `!important`, emoji-icônes, `@media`, rayons et ombres littéraux). | 0, et aucun compteur ne monte | L5a |
| 4 | **Falz** | Première ligne de données ≤ 360 px au bureau, ≤ 420 px au téléphone ; zéro défilement imbriqué au téléphone ; 69 écrans × 2 largeurs × 2 thèmes. Wochenplan : `y` de la première `.wm-card` ≤ 320 / 300. | 0 | L5a (le banc), vert écran par écran à mesure des lots |
| 5 | **Lumière** (`scripts/design-haut/messen.cjs` étendu) | Par capture et thème : surfaces navy ≤ 1 bloc soudé (+ la barre) ; aplats or plein ≤ 2 ; pastilles rouges = dangers renvoyés par `lib/zaehler-ton.js` ; prénom salué = 1. | 0 | L5a, L1 (`zaehler-ton`) |
| 6 | **Zähler** | Lage + barre + cloche + J + Koordination sur UN jeu de données : un seul nombre par fait ; « nicht gemessen » jamais 0. | 0 | L9 |
| 7 | **Build** | `npm run build` vert ; à partir de L14 : budget 600 Ko gz au premier clic MA (`scripts/r355/ma-boot-bank.mjs`) ; avant L14 : le poids ne monte pas. | 0 | existe / L14 |

Une porte qui n'existe pas encore (d26 avant L5a) est « nicht gemessen », écrit tel quel dans le message du train ; jamais un vert supposé. Un train qui pose un lot de vague 0 ou 1 est poussé sur l'intégration avec le compte des portes dans son message (forme du LAUF 4 : le triplet, les rouges qui restent et leur propriétaire). La **vitrine** (Lage + Wochenplan + un Ressort, sous `?schale=2026`) est le premier train que le propriétaire regarde sur son téléphone (Q17) ; aucun lot de vague 2 n'est fusionné avant son mot.

### 13.5 Le registre des décisions

Ce document est le registre. Il tient en trois règles.

1. **Chaque lot cite sa section.** Le nom de la branche porte le lot ; le message de fusion de la coordinatrice porte « L<n> · §<section> » ; le RENDU cite la même chose. Une ligne de code qui ne peut pas citer une section du concept est hors lot et ne se fusionne pas.
2. **Une déviation est une entrée datée, jamais un silence.** Quand un lot ne peut pas faire ce que sa section dit (une mesure qui contredit un chiffre du concept, un banc qu'il faut réviser autrement, un coût mal estimé, une ancre à renommer), il écrit UNE ligne dans `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/ENTSCHEIDUNGSREGISTER.md`, dans le même commit : date · lot · section · ce que le concept dit · ce que le lot fait · pourquoi (la mesure, `fichier:ligne`) · qui a décidé (la coordinatrice, ou le mot du propriétaire avec sa date) · les bancs touchés. Une déviation qui change la forme à l'écran (une dimension, une place, une couleur par jeton) est aussi une question Q<n+> pour le propriétaire, posée une fois, avec recommandation, par la coordinatrice seule.
3. **Le concept se corrige par ses chapitres, pas par les lots.** Si une déviation est acceptée, la section du concept reçoit un alinéa daté « Geändert am … (L<n>) » ; le texte d'origine reste lisible (barré ou cité). Les chiffres mesurés du §1 ne se corrigent jamais : ils datent, on ajoute une mesure, on ne remplace pas.

Ce qui n'est pas une déviation et ne s'inscrit pas : un détail que la section laisse ouvert (« à mesurer »), le choix d'une valeur entre deux jetons existants, l'ordre interne des commits d'un lot.

### 13.6 Ce que la coordinatrice vérifie à chaque train

Dix points, tous mesurables, dans cet ordre ; un seul rouge arrête le train.

| N° | Point | Mesure | Attendu |
| --- | --- | --- | --- |
| 1 | Le lot est un lot du §12 et ses fichiers sont les siens | `git diff --stat <base>..<tête>` contre la liste du lot | aucun fichier hors liste ; `App.jsx` seulement avec le jeton |
| 2 | Les épingles tiennent | `wc -l src/legacy/App.jsx src/styles.js` ; sha du texte de `styles.js` | 22 520 / 21 440, texte de `styles.js` inchangé — ou le banc d'épingle révisé dans le même commit avec son entrée au registre |
| 3 | La chaîne est gelée | `ls src/styles/*.js \| wc -l` ; octets de `qualitaet.js` | 31 ; `qualitaet.js:178` inchangé |
| 4 | Les plafonds ne montent pas | `p2.phasec-premium` (hex 1 742, `!important` 99, dégradés 178), `wortlaut-444` (900 ≤ 135, hex ≤ 3 843) | verts ; si un lot en retire, `DESIGN-PREMIUM.md` et le banc sont dans le même commit |
| 5 | La couche neuve est propre | d26 sur `dist` | 0 hex hors tokens, 0 `[data-theme=dark]` hors tokens, 0 `@media` dans `src/bausteine/**`, compteurs à cliquet en baisse ou égaux |
| 6 | Rien d'aujourd'hui n'a bougé | bancs Q du lot sur `alt`, au code de sortie nu | 0 |
| 7 | La coque neuve tient ce qu'elle enveloppe | les mêmes bancs sur `2026` | 0 (ou le banc révisé est nommé au §10 et au registre) |
| 8 | Le pli, la lumière, les chiffres | Falz, Lumière, Zähler (dès qu'ils existent) | 0 ; « nicht gemessen » écrit tel quel pour une porte qui n'existe pas encore |
| 9 | Le RENDU est complet | 12 lignes, la section citée, les quatre planches 1440 / 390 × clair / sombre, « Abweichung : keine » ou l'entrée du registre | présent ; une planche manquante = BLOQUÉ, pas un train |
| 10 | Le poids | `npm run build` ; à partir de L14 `ma-boot-bank.mjs` | vert ; ≤ 600 Ko gz au premier clic MA, ou « ne monte pas » avant L14 |

Et deux points de conduite, non mesurables mais tenus : une seule question au propriétaire à la fois, avec sa recommandation (forme du §14) ; aucune pose sur l'intégration d'un lot de vague 2 avant le mot du propriétaire sur la vitrine.

## 14 Les questions au propriétaire (die Fragen an den Inhaber)

Dix-sept questions, dans la forme que tu as acceptée le 07.10 (clause 417 : « 1A 2B 3A … »). Chacune porte une recommandation et son coût ; chacune a un défaut : **si tu ne réponds pas, le défaut s'applique** et le lot concerné est codé ainsi. Un mot par réponse suffit : « d'accord », ou « d'accord sauf Q7 B, Q11 B ».

**Q1 — La bande du Ressort : une Leiste de 56 px ou la scène pleine sur chaque écran ?**

Mesuré : la bande occupe ≈ 240 px au bureau et ≈ 150 px au téléphone sur chaque écran du Ressort (Fuhrpark : 383 px, 11 tuiles sur trois rangées) ; Leistungsnachweise ≈ 700 px avant la première donnée, Wochenplan 2 120 px avant la première case (§1.2, §5). Dans les deux cas la scène pleine reste sur la page du Ressort (§3.3).

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Ressort-Leiste bleu nuit 56 px (48 au téléphone) sous la Kopfleiste : « ‹ Disposition » + tous les modules en pastilles de texte, l'active en or ; la scène pleine sur UNE page par Ressort ; réglage Mein Konto « Ressortband : Leiste (Standard) · volle Szene » | Le contenu commence à 112 px ; un clic passe d'un module à l'autre ; la scène ne se répète plus | moyen (L4) | 03.11 « la même bande montre tous ses modules, un clic passe de l'un à l'autre » ; 01.11 « il doit pouvoir voir tout son plan d'un coup d'œil, ne pas trop scroller » ; 03.11 « il ne doit plus y avoir trop de menus à cliquer » |
| **B** La scène pleine (icône 56, titre 26, phrase, tuiles) sur chaque écran du Ressort, redessinée sur navy, un seul bleu nuit par écran | Comme aujourd'hui, plus propre ; ≈ 240 px avant le contenu sur 69 écrans | petit (L4, moins à faire) | 03.11 « en tête de chacun de ses écrans » |

Défaut A : la lettre du 03.11 (« tous ses modules », « un clic ») est tenue par la Leiste ; la scène ne disparaît pas, elle a une page et un réglage. Sans réponse : A.

**Q2 — Les modules sous le Ressort, dans la barre et le tiroir : dépliés ou non ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non : la barre montre les Ressorts seuls (8 à 18 lignes selon le profil) ; les modules sont dans la Ressort-Leiste | Une barre courte ; deux clics pour atteindre un module depuis un autre Ressort (Ressort, puis module) | petit | 03.11 « rien que les Zentralen ont le droit d'y être » (lecture stricte) |
| **B** Oui : le Ressort ouvert déplie ses modules en lignes de 36 px indentées, dans la barre et le tiroir ; les autres Ressorts restent repliés | Un clic de moins ; la barre s'allonge (Disposition : 7 modules, + 252 px) ; les 68 boutons `NAVG` déjà dans le DOM changent de lecture, pas de contenu | petit à moyen (L4) | 03.11 « tout ce qui est sur la barre de navigation doit être soit inclus dans une Zentrale, soit être une Zentrale lui-même » (lecture souple : un module « inclus » peut se lire sous sa Zentrale) |

Défaut A : la lecture stricte est la plus sûre face au mot « rien que » ; B ne retire rien et peut venir après sans défaire A. Sans réponse : A.

**Q3 — Le titre au téléphone : ellipse avec `title`, ou deux lignes sans coupure ?**

Mesuré : « Koordinati / on », « Entscheidu / ngen », « Mitteilunge / n » coupés en milieu de mot sur les planches M01-M17. Largeur restant au titre à 390 px : 390 − 44 (☰) − 3 × 44 (loupe, cloche, compte) − marges ≈ 190 px, à mesurer.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Une ligne : le titre descend au cran `--fs-md`, puis s'ellipse ; le mot entier dans le `title` et dans le fil « ‹ Disposition » | La Kopfleiste reste à 56 px ; « Leistungsnachweise » se lit « Leistungsnach… », entier au survol / appui long | petit (L4) | 03.11 « les écritures débordent le cadre » ; règle 2.4 bis « on s'ellipse avec un title, ou on passe à la ligne sans » |
| **B** Deux lignes, coupure au mot seulement, jamais dans un mot | Tout se lit ; la Kopfleiste passe à 76 px quand le titre est long (contredit « 56 px, jamais sur deux lignes », §3.2) | petit (L4), mais le banc `agenten-responsive-shell` (Kopfleiste 56) est révisé | 270 ③ « pas d'ellipse » |

Défaut A : 270 ③ visait la coupure muette ; la coupure en milieu de mot d'aujourd'hui est pire que l'ellipse avec son `title`. Sans réponse : A.

**Q4 — La barre du pouce : combien de cases, et où va le J ?**

Mesuré : aujourd'hui deux cases + « Mehr » à ≤ 430 px seulement, rien entre 431 et 1020 ; le J flottant chevauche la barre (planche M05).

Q4a, les cases :

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Quatre cases + « Mehr » (Lage, écran de départ du métier, Mitteilungen, l'écran courant ou le Ressort le plus utilisé), ≤ 820 px, règle déclarée dans `schale/mobbar.js`, jamais recalculée sous le pouce | Une barre qui sert : 4 destinations stables | moyen (L4 ; `mobbar.js` existe, non branché) | 08.10 « en bas c'est moche et surchargé » (la refaire) ; 453 « intuitive », « consistante » |
| **B** Deux cases + « Mehr », redessinées | Comme aujourd'hui, plus propre | petit | 07.10 (8A) « barre du bas inchangée » |

Q4b, le J :

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Flottant, à droite, AU-DESSUS de la barre (`bottom` = barre + 12 px), avec son compteur | Plus jamais sur la barre ; la bande « Josan denkt mit » reste en bas de page | petit | 01.11 « Josan ne doit jamais être en début de page. Jamais » (il reste en bas, visible) |
| **B** Une case de la barre | Cinq cases + « Mehr » : chaque case passe sous 44 px de large à 360 px, à mesurer | petit | — |
| **C** Dans la Kopfleiste, à côté de la cloche | Josan en haut de l'écran : contre 556 | petit | — (contre 01.11) |

Défaut A/A : 8A disait « inchangée » quand elle avait deux cases par défaut d'usage mesuré ; quatre cases ne changent pas sa nature (des écrans + « Mehr »), seulement son utilité. Sans réponse : A/A.

**Q5 — Le Kasten incomplet : fond pâle + liseré, liseré seul, ou fond plein ?**

Mesuré : aujourd'hui `--bordeauxPale` + `inset` (fond pâle + liseré) ; 15 Schichten unvollständig sur KW 45.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Fond pâle `--st-gefahr-fl` + liseré gauche 3 px bordeaux + pastille « 2 fehlt » | Comme aujourd'hui ; lisible en Übersicht ; le bordeaux reste rare parce qu'il n'y a que trois états | petit (L6) | 06.10 (374) « rouge foncé » ; concept 374 §6 « sur toute la case » ; 400 / 406 « une marque fine » (les deux tenus) |
| **B** Liseré 3 px + pastille seulement, fond blanc | Plus calme ; en Übersicht (56 px) la case incomplète se distingue moins | petit | 03.11 « très peu de couleurs » |
| **C** Fond plein bordeaux, texte ivoire | 15 blocs sombres sur la grille ; contraste des 11 px à mesurer | petit | 374 « rouge foncé » (lettre) |

Défaut A : c'est ce que la case fait aujourd'hui et ce que les deux clauses demandent ensemble. Sans réponse : A.

**Q6 — La hauteur du Kasten : naturelle plafonnée par Spur, ou fixe par densité ?**

Mesuré : hauteur fixe 150 / 122 / 64 px aujourd'hui ; `overflow: hidden` (`styles.js:15044`) coupe l'équipe en silence à partir de la septième personne.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Hauteur naturelle, plafonnée par densité (`--wm-karte-max`), sous-grille par Spur : toutes les Früh d'une ligne ont la même hauteur, toutes les Nacht aussi ; au-delà « + 4 weitere » cliquable | Des lignes de hauteurs différentes (6 MA plus haut que 2 MA) ; personne n'est coupé ; la Nacht du mardi à la hauteur de la Nacht du lundi | moyen (L6 ; repli `align-items: stretch` sans sous-grille) | 374 « c'est très très important de garder cet alignement » ; « jamais un zéro inventé » (une personne coupée est un zéro) |
| **B** Fixe par densité, comme aujourd'hui, avec « + n » quand ça déborde | Toutes les cases de la même hauteur partout ; « + n » dès la 4e personne en Normal | petit | 399 / 406 « toutes les miniatures ont la MÊME hauteur » (lettre) |

Défaut A : la même hauteur par Spur et par ligne tient l'alignement de 374 sans couper personne ; B oblige à déplier presque chaque case pleine. Sans réponse : A.

**Q7 — Les analyses du Wochenplan au bureau : une Werkbank à droite, ou des pastilles repliées au-dessus ?**

Mesuré : 13 analyses (`DISPO_FALTEN`) au-dessus du plan, 2 120 px avant la première case ; à 1440 px avec Werkbank 300 et rail 72 : 836 px pour sept jours, 119 px par colonne (§5.2). Au téléphone la question ne se pose pas : les Falten restent après la grille (474).

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Werkbank : colonne de 320 / 300 px à droite, 13 lignes de 44 px avec nom et chiffre, un panneau ouvert à la fois, épingle ; la barre latérale passe au rail de 72 px sous 1600 ; Josan dernière ligne ; Instrumentenzeile de 36 px au-dessus de la grille | Le plan entier reste visible pendant qu'on lit une analyse ; première case à ≈ 280 px | moyen à grand (L7 : mode `werkbank` de `DispoFalten.jsx`, drapeau, banc 474 révisé) | 04.11 « tous les écrans doivent bien s'élargir et bien prendre la largeur » ; 03.11 « menus ultra détaillés, pas contractés » (chaque analyse nommée, chiffrée) |
| **B** Pastilles repliées (une rangée de 36 px) au-dessus de la grille ; une pastille ouvre son panneau sous la rangée | Première case à ≈ 300 px fermé ; chaque consultation repousse le plan de la hauteur du panneau | petit à moyen | 338 / 343 / 344 (plus anciennes : les panneaux au-dessus) |

Défaut A : au bureau l'écran est large et le plan est haut ; B repousse le plan à chaque lecture. Sans réponse : A.

**Q8 — Une tête bleu nuit sur la Schichtkarte du Mitarbeiter ?**

Mesuré : le « Billet » à tête navy a été construit le 01.11 et reverté le même jour ; le Plan MA montre jusqu'à 6 cartes de Schicht par semaine.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non : carte blanche à haarlinie, liseré d'état 3 px, heure + Spur en première ligne ; la seule scène navy de Heute est la tête MA | Une scène bleu nuit par écran ; la carte rouge « Nächste Schicht » reste la seule masse colorée | petit (L12) | 01.11 « Heldenkarte wieder rot », « en vertical c'était mieux » (ce qu'il a gardé) ; §8 « une scène bleu nuit par écran » |
| **B** Oui : tête navy de 44 px (heure, Spur en or de nuit) sur chaque carte | Six masses navy sur Plan ; exception à inscrire au banc Lumière | petit | — (le Billet du 01.11, reverté) |

Défaut A : le propriétaire a défait B le jour même. Sans réponse : A.

**Q9 — L'invitation Push du Mitarbeiter : en fin de page, en Blatt après le premier geste, ou inchangée ?**

Mesuré : la bannière Push est le 4e des 12 blocs de Heute (3 447 px).

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** En DERNIER sur Heute, après « Abweichung melden » ; même texte, même geste | Heute commence par la Schicht et « Jetzt zu tun » ; l'invitation reste visible pour qui descend | petit (L12) | 03.11 « même l'app Mitarbeiter sur mobile est trop touffue » ; 453 « rassurante » |
| **B** Un Blatt (feuille du bas) une seule fois, après le premier Bestätigen réussi, mémorisé par appareil ; plus de bannière | Rien sur Heute ; une demande au bon moment | moyen (L12 : logique + mémoire `josan:ma:push-angeboten`) | 453 « guidée », « contextuelle » |
| **C** Inchangée (4e bloc) | Comme aujourd'hui | 0 | — |

Défaut A : rien de nouveau à écrire, l'ordre seul change ; B peut venir après A. Sans réponse : A.

**Q10 — Saisir l'Ist-Zeit depuis l'onglet Stunden ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non : Stunden reste LECTURE (chiffre d'abord, semaines en lignes de 52 px) ; la saisie reste dans la Schichtkarte, niveau 2 « Zeiten erfassen », et dans la phase Danach | Un seul endroit pour écrire ses heures | 0 | clause 303 ⑳ (Stunden = lecture) |
| **B** Oui : sur chaque ligne de semaine un ghost « Zeiten erfassen » qui ouvre le même Blatt que la carte (même porte d'écriture, aucune neuve) | Deux chemins vers la même saisie | petit à moyen (L13) ; rouvre 303 | 11.08 « plus de clic en silence » (le chiffre cliqué mène à sa saisie) |

Défaut A : 303 est un ordre écrit ; B ne se code que sur un nouveau mot. Sans réponse : A.

**Q11 — Un verset du jour à l'écran ?**

Rejeté le 03.11 par la coordination ; aucun mot du propriétaire ne l'a demandé pour l'écran. Son mot du 03.11 : « N'oublie pas que c'est une application consacrée au Seigneur Jésus-Christ ». Invariant 446 : rien de religieux à l'écran sans son mot.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non | Rien de plus | 0 | 446 (rien sans son mot) |
| **B** Oui : une ligne de 13 px sous la salutation (Lage, Heute MA), Lutherbibel 1912, désactivable dans Mein Konto | Une ligne de texte ; un fichier de 365 versets (poids à mesurer) | petit (L10, L12) | 03.11 « consacrée au Seigneur Jésus-Christ » |
| **C** Seulement au Feierabend, en un mot de bénédiction dans l'okrow | Une ligne, le soir | petit (L10) | idem |

Défaut A : la décision du 03.11 tient jusqu'à un mot contraire. Sans réponse : A.

**Q12 — `MaSchlank` allumé en production ?**

Mesuré : boot MA 14,4 s à froid (28.10), 2,1 Mo gz, 5,26 s à 390 px (audit K4, 30.10) ; prod 01.11 « 12-20 s » ; `MaSchlank` mesuré à 2,2 s. La décision #20 est à rouvrir : son motif est à relire avant d'allumer.

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Oui, dès que le banc `ma-boot-bank.mjs` confirme la mesure sur la build du train, et après relecture du motif de #20 | Le Mitarbeiter voit son Heute en quelques secondes | petit (drapeau ; L14 pour le reste) | 16.10 « la main qui travaille retient le rechargement » ; 453 « rapide » |
| **B** Non : attendre L14 (chunks par Ressort, feuille legacy hors du JS) | Rien ne change avant la vague 2 | 0 | — |

Défaut A : le chiffre est mesuré, pas supposé ; la relecture de #20 est la condition. Sans réponse : A.

**Q13 — La cloche compte les devoirs (or) et les infos (gris) à part ?**

Mesuré : cloche 67, bouton J 18 / 24 / 47, barre 21 / 9 / 3 / 4 / 12 / 1 / 25 pour les mêmes faits (§1.2).

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Deux onglets « Zu erledigen (n) · Infos (m) » ; la pastille de la cloche = n en or ; l'infobulle montre les deux ; la classification lit `notifications/logic.js aktionenFuer` (une notification qui sait bestätigen / ablehnen / snooze / antworten est un devoir), aucune règle neuve | Un chiffre qui dit ce qui m'attend, un autre ce que je peux lire | moyen (L11) | 453 « smart », « prédictive » ; « jamais un zéro inventé » (les sources hors file gardent leur chiffre, en Herkunft) |
| **B** Un seul compte, comme aujourd'hui | 67 | 0 | — |

Défaut A. Sans réponse : A.

**Q14 — Le glisser-déposer dans le Wochenplan : plus tard, jamais, ou dans le socle ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Plus tard : lot facultatif L29, après L6-L8 bancés, avec aperçu fantôme, refus expliqué avant d'écrire, Rückgängig 10 s, jamais au téléphone sans test à 390 | Rien dans la vitrine ; le tiroir, le clavier, la feuille Duplizieren et « ⧉ Übernehmen » couvrent les mêmes tâches en deux gestes | grand, plus tard | 374 « dupliquer complètement » (déjà couvert) ; 16.10 « la main qui travaille retient le rechargement » (aucune écriture involontaire) |
| **B** Jamais | idem, sans L29 | 0 | — |
| **C** Dans le socle (L6) | Glisser une personne vers une case ; risque d'écriture involontaire sur un plan de paie ; conflit avec le défilement horizontal de 348 au téléphone | grand, maintenant | — |

Défaut A. Sans réponse : A.

**Q15 — Un réglage de densité global (Dichte-Schalter) dans Mein Konto ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Non : la densité reste propre au Wochenplan (Übersicht / Normal / Detail) ; le zoom de la barre latérale (« − 100 % + ») reste le réglage global | Pas de réglage de plus à retenir | 0 | 453 « cohérence absolue » ; §5.6 « deux réglages concurrents seraient le contraire de cohérence absolue » |
| **B** Oui : « Dichte : Kompakt · Standard », bureau seulement (au téléphone les cibles de 44 px interdisent le compact) ; `Zeile` 56 → 48, `Tafel` 48 → 40, `Kennzahl` 72 → 60 | Plus de lignes par écran pour Lohn et LN | moyen (jeton `--dichte` dans les Bausteine, bancs 44 px) | 453 « personnalisable » ; 08.10 « je trouve le menu mobile trop serré » (contre le compact au téléphone) |

Défaut A. Sans réponse : A.

**Q16 — La page du Ressort (Ressortseite) dans le lot de la coque (L4) ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Oui, minimale : la scène pleine (icône 56, titre 26, phrase, tuiles des modules avec compteurs) sur une page par Ressort, `/ressort/<id>` ; les faits ouverts, les chiffres et les trois dernières choses viennent en vague 2 après L9 | La scène d'aujourd'hui a un lieu dès la vitrine ; un clic sur le Ressort dans la barre l'ouvre | moyen (L4) | 03.11 « crée une Kraftstoff-Zentrale… regrouper les modules séparés en une centrale » ; « la même bande montre tous ses modules en cartes » |
| **B** Complète dans L4 (avec la Lage du Ressort) | Plus riche tout de suite ; L4 attend L9 (Arbeitsvorrat) | grand | — |
| **C** Pas de Ressortseite : le Ressort ouvre son premier module, comme aujourd'hui | La scène pleine n'a plus de lieu : la Leiste seule porte les modules (régression de forme sur le mot du 03.11) | petit | — |

Défaut A. Sans réponse : A.

**Q17 — Le drapeau `josan.schale` : qui bascule, et quand ?**

| Option | Ce que tu vois | Coût | Mot du propriétaire qui plaide |
| --- | --- | --- | --- |
| **A (défaut)** Vitrine (Lage + Wochenplan + un Ressort) sur TON téléphone par `?schale=2026`, puis ton bureau, puis la bascule par défaut pour tous (L30) avec le réglage Mein Konto « Oberfläche : 2026 (Standard) · alt » gardé deux trains | Tu vois un écran complet tôt ; chacun peut revenir à l'ancienne coque pendant deux trains | petit (le drapeau par appareil est dans L4) | 05.11 « c'est moi qui ai fait ce qui est là, va dans le même sens » ; 05.11 « ça ne vaut pas la peine » (la vitrine est la réponse) ; « non régressif » |
| **B** Tous d'un coup à L30, sans vitrine | Personne ne voit rien avant la fin de la vague 2 | 0 | — |
| **C** Par profil : les Mitarbeiter d'abord (L12-L14), le bureau après | Deux coques en production pendant la vague 2 ; le drapeau lit le rôle en plus de l'appareil | moyen | 03.11 « tout le profil du Mitarbeiter haut de gamme » |

Défaut A. Sans réponse : A.

### 14.1 Réponses par défaut (pour répondre « d'accord sauf Q… »)

1. Q1 A — Ressort-Leiste 56 / 48 px, scène pleine sur la page du Ressort, réglage « volle Szene » dans Mein Konto.
2. Q2 A — Pas de modules dépliés dans la barre ni le tiroir (« rien que les Zentralen »).
3. Q3 A — Titre téléphone sur une ligne, réduit puis ellipsé avec `title`.
4. Q4 A/A — Daumenleiste quatre cases + « Mehr » ; J flottant au-dessus de la barre.
5. Q5 A — Kasten incomplet : fond pâle + liseré bordeaux + pastille, comme aujourd'hui.
6. Q6 A — Hauteur du Kasten naturelle, plafonnée, alignée par Spur et par ligne.
7. Q7 A — Werkbank à droite au bureau ; Falten après la grille au téléphone (474).
8. Q8 A — Pas de tête bleu nuit sur la Schichtkarte.
9. Q9 A — Invitation Push en dernier sur Heute.
10. Q10 A — Pas de saisie d'Ist-Zeit depuis Stunden (303).
11. Q11 A — Pas de verset du jour.
12. Q12 A — `MaSchlank` en production, après le banc et la relecture de #20.
13. Q13 A — Cloche en deux comptes : « Zu erledigen » (or) et « Infos » (gris).
14. Q14 A — Glisser-déposer en lot facultatif de deuxième vague (L29).
15. Q15 A — Pas de réglage de densité global.
16. Q16 A — Ressortseite minimale dans L4, enrichie après L9.
17. Q17 A — Vitrine sur ton téléphone, puis ton bureau, puis tous (L30), retour possible deux trains.
