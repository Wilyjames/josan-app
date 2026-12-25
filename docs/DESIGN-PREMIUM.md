# Le langage de design de la maison

Clause 228 du Wortlaut, section 4C du concept de professionnalisation. Proprietaire, le 29.09.2026 : il n'est pas satisfait du design ni du rendu de ce qui a été livré ; tout ce qui a été ajouté en phases A, B et C, et tout ce qui viendra jusqu'à la fin, doit être mobile responsive, bien dessiné, raffiné, plus beau, plus premium, sur téléphone **et** sur ordinateur, pour tous les updates.

Ce document est la règle. `src/styles.js` en est l'outillage, et `src/__tests__/p0.design-premium.test.js` en est la preuve : **aucune valeur écrite ici n'a été recopiée à la main**, toutes sont lues dans la feuille construite et remesurées par le banc. Quand ce document et la feuille divergent, c'est le banc qui tranche, et il rougit.

## 0. Ce qui manquait, mesuré avant d'écrire

La sonde de cascade hors ligne (`src/__tests__/_kaskade.js`) a lu la feuille telle qu'elle est construite. Voici ce qu'elle a trouvé, et c'est ce que P0 vient corriger.

| Constat | Mesure |
|---|---|
| La feuille avait des jetons de **matière** (espacements, rayons, ombres, transitions, liseré, anneau, cible) et trois jetons de texte, mais **aucun jeton de rôle** : ni fond, ni surface, ni encre, ni liseré de rôle, ni accent, ni statut | 0 jeton de rôle |
| Un écran neuf n'avait donc rien à citer et écrivait sa couleur en dur | 1 764 couleurs hexadécimales littérales dans le gabarit, contre 2 486 citations de jeton. Mesure du 29.09 avant P0 |
| Onze tailles de police existaient, et rien ne disait laquelle est un titre et laquelle une étiquette | 11 tailles, 0 rôle |
| `.btn-danger` n'existait nulle part : une action destructrice n'avait aucun bouton normé | absent |
| `.card` et `.field` n'existaient pas davantage | absents |
| Un chiffre dans une **cellule** de tableau n'avait pas de classe pour s'aligner à droite en chiffres tabulaires (`.inp.num` ne vaut que pour un champ de saisie) | absent |
| Les zones sûres du téléphone étaient réécrites à la main, règle par règle | une dizaine de fois |
| Des classes écrites par les écrans n'étaient déclarées nulle part | 6, voir section 9 |

### Le piège que ce relevé a mis au jour

Le sweep visuel du 29.09 (`docs/UPDATES-13/BILD-SWEEP-releve.md`) a relevé sur le staging un gris secondaire `rgb(69, 80, 95)` à 2,11 sur fond sombre. Ce gris est `#45505F`, c'est à dire `C.body`. Or le jeton `--tx-body` **est** basculé en thème sombre, et il y vaut `#A4AFBE`, qui rend 7,93 sur le fond sombre.

La contradiction n'en est pas une : les règles fautives n'écrivent pas `var(--tx-body)`, elles écrivent `${C.body}` en dur. Le thème sombre ne les atteint donc jamais. **Un jeton corrigé ne corrige que ce qui le cite.** C'est la règle la plus importante de ce document, et c'est la raison d'être de la section 10.

## 1. Les principes

1. **Le calme.** Une page montre un fait, pas une vitrine. Pas de dégradé décoratif, pas d'ombre lourde, pas de couleur qui crie. L'accent se mérite : il marque ce qui est en cours, jamais tout ce qui est cliquable.
2. **Dense sans être serré.** Ces écrans sont des outils de travail, pas des pages d'accueil. La densité est haute, mais chaque groupe respire : c'est l'espacement entre les groupes qui fait lire, pas le vide dans les groupes.
3. **Une hiérarchie lisible d'un coup.** En ouvrant un écran, on doit savoir en une seconde de quoi il parle, ce qui s'y décide, et ce qui y est en retard. Six tailles suffisent à le dire ; une septième brouillerait.
4. **Le fait avant l'ornement.** Un statut se lit dans sa pastille, jamais dans la couleur d'un bouton (charte 4B.6). Un chiffre se lit en chiffres tabulaires. Un texte qui ne tient pas porte son `title`. Une valeur inconnue s'écrit « zu ergänzen » ou « nicht gemessen », jamais un tiret muet et jamais zéro.
5. **Le refus s'explique.** Tout contrôle désactivé dit pourquoi : `title={cond ? tt("…") : ""}`. Le CSS ne peut pas poser ce `title` ; il pose seulement l'état visible. C'est à l'écran de le dire, et c'est la garde `audit-knopf-ohne-grund` qui le compte.
6. **Le téléphone n'est pas une réduction.** C'est la même information, réordonnée : une colonne, l'en-tête collé en haut, les actions au pouce en bas. Un écran n'est pas fini tant qu'il n'a pas été vu aux deux tailles et dans les deux thèmes.

## 2. L'échelle typographique

Une seule pile de polices pour l'application et pour les documents qu'elle produit : `FONT_STACK`, autour d'Inter. Les chiffres et le monospace passent par `FONT_MONO`.

Les six tailles ne portent pas de valeur propre : chacune **cite** l'échelle `--fs-*` que la maison avait déjà. Celui qui agrandit la police depuis le pied de la barre latérale les fait donc toutes grandir, sans qu'aucune règle ait à le savoir.

| Rôle | Jeton | Cite | Valeur au repos | Emploi |
|---|---|---|---|---|
| Display | `--t-display` | `--fs-3xl` | 22 px | le nombre d'un cockpit, le titre d'une modale pleine |
| Titre | `--t-titel` | `--fs-2xl` | 19 px | le titre d'un écran |
| Tête | `--t-kopf` | `--fs-lg` | 15 px | la tête d'une carte, d'une section |
| Texte | `--t-text` | `--fs-md` | 13 px | le corps, les boutons, les cellules |
| Petit | `--t-klein` | `--fs-sm` | 12 px | l'aide, le sous titre, l'erreur en ligne |
| Micro | `--t-mikro` | `--fs-xxs` | 10 px | l'étiquette capitalisée, le compteur |

Deux graisses de texte, et une troisième qui n'en est pas une.

| Jeton | Valeur | Ce que c'est |
|---|---|---|
| `--fw-text` | 600 | le corps |
| `--fw-stark` | 800 | ce qui porte : titre, bouton, en tête de tableau |
| `--fw-zahl` | 900 | **pas une graisse de texte** : elle appartient au chiffre et à la pastille. Elle est nommée ici pour qu'on cesse de l'employer ailleurs |

Trois interlignes : `--lh-eng` à 1,25 pour un titre et un bouton, `--lh-text` à 1,5 pour un libellé et une aide, `--lh-lesen` à 1,6 pour un paragraphe qu'on lit vraiment.

## 3. La grille de 4 px, les rayons, les élévations

Tout espacement est un multiple de 4. Les sept pas sont déjà posés et ne changent pas.

| Jeton | `--sp-1` | `--sp-2` | `--sp-3` | `--sp-4` | `--sp-5` | `--sp-6` | `--sp-7` |
|---|---|---|---|---|---|---|---|
| Valeur | 4 px | 8 px | 12 px | 16 px | 24 px | 32 px | 48 px |

Emploi : `--sp-1` entre un libellé et son champ, `--sp-2` entre deux contrôles d'un même groupe, `--sp-3` dans une carte, `--sp-4` entre deux cartes, `--sp-5` et au delà entre deux sections.

Cinq rayons. Ce qui se pose **sur** une surface porte le rayon d'en dessous.

| Jeton | Valeur | Emploi |
|---|---|---|
| `--r-s` | 10 px | ce qui vit dans une carte, un champ, une alerte |
| `--r-knopf` | 13 px | un bouton |
| `--r-m` | 14 px | une carte |
| `--r-l` | 20 px | une modale, un panneau |
| `--r-voll` | 999 px | la pilule : pastille, compteur, bascule |

Trois élévations, et une seule doctrine : en thème **clair**, la hauteur se porte par l'ombre, et `--flaeche` comme `--flaeche-hoch` valent le même blanc ; c'est `--sh-2` contre `--sh-3` qui les sépare. En thème **sombre**, l'inverse : l'ombre ne se voit plus, c'est la **surface** qui monte, de `#1B222D` à `#232C39`.

| Jeton | Emploi |
|---|---|
| `--sh-1` | un bouton au repos |
| `--sh-2` | une carte, un bouton survolé |
| `--sh-3` | une modale, un panneau, une carte haute |

Aucune ombre plus lourde que `--sh-3` n'est permise.

## 4. Les rôles de couleur, et leurs contrastes prouvés

Vingt quatre jetons de rôle, déclarés dans les deux thèmes. **La palette claire ne bouge pas d'un ton** : chaque jeton clair cite la palette `C`, aux trois exceptions près qui étaient déjà employées par la feuille (`#221A08`, l'encre sur l'or ; `#E2D9C8`, le liseré fort ; `#E7EEF6`, le bleu pâle d'information). Le thème sombre n'ajoute que **deux** valeurs neuves, `#9CC0EA` et `#16212E`, parce que la maison n'avait aucun bleu d'information lisible sur du charbon.

| Jeton | Clair | Sombre | Ce que c'est |
|---|---|---|---|
| `--grund` | `#F6F4EE` | `#141922` | le fond de page, valeur **plate** sous le dégradé de `.app-bg` ; c'est elle qu'on mesure un contraste contre |
| `--flaeche` | `#FFFFFF` | `#1B222D` | la surface d'une carte, d'un tableau |
| `--flaeche-hoch` | `#FFFFFF` | `#232C39` | la surface qui monte : modale, panneau |
| `--flaeche-tief` | `#EEEAE1` | `#161C26` | la surface qui rentre : en tête collant, zébrage, ligne décidée |
| `--tinte` | `#1C2027` | `#E4EAF2` | l'encre principale |
| `--linie` | `#E6E1D6` | `#28323F` | le liseré ordinaire |
| `--linie-weich` | `#EEEAE1` | `#242E3B` | le filet qui sépare sans découper |
| `--linie-stark` | `#E2D9C8` | `#3A4656` | le liseré d'un contrôle |
| `--akzent` | `#C9A44C` | `#D4BC85` | l'or de la **marque** : liserés, filets, fonds |
| `--akzent-weich` | `#F8EFD8` | `#26221A` | le fond d'accent |
| `--akzent-tinte` | `#221A08` | `#221A08` | l'encre qui se pose **sur** l'or plein |
| `--akzent-tx` | `#6F5926` | `#D4BC85` | l'or qui porte du **texte**. Il vaut `--tx-gold` en clair, et il l'**écrit** au lieu de le citer : une garde de la charte 4B veut qu'aucune déclaration autre qu'un `color:` ne cite un jeton de texte. L'égalité est prouvée au banc plutôt que portée par un renvoi |
| `--fokus` | `#8A6A1F` | `#D4BC85` | l'anneau de focus | (or foncé en clair depuis la palette canvas v32 validée par Proprietaire le 05.11.2026 : l or de marque rend 2,15:1 sur le fond, sous le 3:1 d un contour)
| `--st-voll-tx` | `#FFFFFF` | `#141922` | l'encre qui se pose sur un statut **plein** |

### L'or de la marque n'est pas l'or du texte

C'est une mesure, pas un goût. `--akzent` sur `--akzent-weich` rend **2,73**, exactement le chiffre que le sweep du 29.09 a relevé à l'écran. `--akzent` peint donc des liserés, des filets et des fonds, **jamais du texte sur une surface pâle**. Le texte prend `--akzent-tx`, qui rend **5,65** sur la même surface. En thème sombre les deux se rejoignent à **8,54**, et c'est mesuré aussi.

### Les cinq statuts

Chaque statut a son encre et sa surface. Une pastille peint son encre sur sa surface. Un **compteur** fait l'inverse : il peint le statut en aplat et pose `--st-voll-tx` dessus, qui s'inverse avec le thème.

| Statut | Clair | Sombre | Encre sur SA surface, clair / sombre | Encre sur `--flaeche`, clair / sombre |
|---|---|---|---|---|
| `--st-ok` | `#376E44` sur `#EAF2EB` | `#8FD19E` sur `#16261A` | 5,29 / 8,88 | 6,04 / 8,97 |
| `--st-warn` | `#8A5119` sur `#F8EFE3` | `#D9A05B` sur `#2E2213` | 5,64 / 6,74 | 6,42 / 6,95 |
| `--st-gefahr` | `#A2332F` sur `#F7E9E7` | `#E39A96` sur `#2A1614` | 5,82 / 7,63 | 6,88 / 7,10 |
| `--st-info` | `#3C6598` sur `#E7EEF6` | `#9CC0EA` sur `#16212E` | 5,12 / 8,63 | 5,99 / 8,48 |
| `--st-neutral` | `#5F656F` sur `#F1ECE2` | `#9AA4B2` sur `#232D3A` | 4,99 / 5,52 | 5,87 / 6,34 |

Aucune de ces vingt mesures ne descend sous 4,5.

### Les trois encres sur les quatre surfaces

Toute encre tient 4,5 sur les quatre surfaces de son thème. Le seuil de 3 pour le grand texte n'est employé nulle part : la maison tient 4,5 partout.

| Thème | Encre | Valeur | `--grund` / `--flaeche` / `--flaeche-hoch` / `--flaeche-tief` |
|---|---|---|---|
| clair | `--tinte` | `#1A2738` | 14,23 / 15,09 / 15,09 / 12,82 |
| clair | `--tx-body` | `#45505F` | 7,72 / 8,18 / 8,18 / 6,95 |
| clair | `--tx-muted` | `#5F656F` | 5,53 / 5,87 / 5,87 / 4,99 |
| sombre | `--tinte` | `#E4EAF2` | 14,56 / 13,21 / 11,64 / 14,13 |
| sombre | `--tx-body` | `#A4AFBE` | 7,93 / 7,20 / 6,34 / 7,70 |
| sombre | `--tx-muted` | `#9AA4B2` | 6,99 / 6,34 / 5,59 / 6,78 |

### L'impression

Le papier reste blanc dans les deux thèmes. Imprimer depuis le sombre poserait sinon de l'encre claire sur du blanc. Une règle `@media print` remet les vingt quatre jetons à leurs valeurs claires, et le banc le vérifie.

## 5. Les composants normés

### Les boutons

| Classe | Ce que c'est |
|---|---|
| `.btn-prim` | l'action principale de l'écran, une par écran |
| `.btn-ghost` | l'action secondaire, liseré et surface |
| `.chip-pick` | le choix discret, dans une rangée d'options |
| `.btn-danger` | l'action qui détruit |

Chacun porte ses quatre états, et ils se lisent tous dans le même langage.

| État | Ce qu'il fait |
|---|---|
| survol | `border-color` monte au ton du bouton, `box-shadow` passe à `--sh-2`, `transform: translateY(-1px)` |
| actif | `translateY(0) scale(.985)` : l'appui s'enfonce |
| focus visible | `outline: 2px solid var(--fokus)` avec `outline-offset: 2px`, **jamais** `outline: none` |
| désactivé | `opacity: .45`, aucun mouvement, `cursor: not-allowed`, et le `title` **obligatoire** qui dit pourquoi |

**Un geste principal se dit par l'encre, pas par l'or pâle** (08.10.2026, clause 444 ②). La bande de Josan l'a tranché le 07.10 (clause 423) : dans une rangée de gestes, celui qui fait le travail est le **seul** plein, et il est plein à l'encre : `background: var(--tinte)`, `color: var(--flaeche)`. Les autres restent sur une surface pleine avec leur filet. La carte des Entscheidungen portait encore l'ancienne façon, un bouton d'or pâle parmi quatre boutons en creux : la clause 311 lui avait demandé un seul geste principal, et elle l'avait, mais l'écart entre lui et les autres ne se voyait pas. L'or pâle contre du transparent se distingue mal ; l'encre contre une surface se distingue toujours. `.ef-btn` et `.ef-btn-stark` citent donc `.jd-g` et `.jd-g-tun`, et **deux écrans qui font le même geste le dessinent pareil**, et le commentaire qui défendait l'encre sombre de l'or (4,66:1 contre 3,24:1) ne s'applique plus : ce bouton n'est plus en or, et son rapport s'inverse au lieu de se dégrader, parce que `--tinte` et `--flaeche` échangent leurs valeurs d'un thème à l'autre.

**Un cadre dans une carte se dit par un trait, pas par une seconde surface.** `.ef-box`, `.ef-betroffen` et `.ef-hinweis` empilaient trois lavis de gris dans une carte qui en était déjà une. Ils prennent le filet beige `--linie-stark` (`#E2D9C8` en clair), celui dont le dossier marque son Warum.

`.btn-danger` mérite son mot : une action qui détruit se lit **avant** le clic, par un liseré et une encre de statut, jamais par un aplat rouge qui crie. Fond `--st-gefahr-fl`, encre `--st-gefahr`, soit 5,82 en clair et 7,63 en sombre.

### Les pastilles de statut

`.wchip` et ses cinq tons, `green`, `amber`, `red`, `blue`, `slate`, lisent désormais leurs deux jetons. Le thème sombre les suit donc sans qu'une règle sombre soit écrite pour chacune, et le filtre général du sombre est neutralisé sur ces cinq là seulement : il servait à rattraper des tons clairs, et un ton juste n'a pas besoin d'être rattrapé.

Une pastille dit un état. **Un bouton n'en dit jamais** : c'est le point 6 de la charte 4B et le « faux vert du pictogramme ».

### Les cartes

`.card` porte une surface, un liseré, `--r-m` et `--sh-2`. `.card.hoch` monte à `--flaeche-hoch` et `--sh-3`. `.card-kopf` porte la tête en `--t-kopf` et `--fw-stark`, et son `.n` pousse un compte à droite, en chiffres tabulaires et en `--tx-muted`.

### Les tableaux

`.tbl` dans `.tbl-wrap`, toujours : c'est l'enveloppe qui défile, et c'est elle qui rend l'en tête collant. Un tableau sans son enveloppe est hors de portée au téléphone, et le sweep l'a mesuré sur `PLANUNG › Datencenter`.

1. L'en tête colle, et il cite `--flaeche` en clair, `--flaeche-tief` en sombre. Il n'est **jamais** un blanc littéral : un thème neuf le laisserait blanc.
2. Le zébrage est discret et existe dans les deux thèmes. La ligne survolée gagne sur le zébrage, et le banc le vérifie par la cascade, pas par l'ordre des lignes dans le fichier.
3. Une colonne de nombres s'aligne à droite en chiffres tabulaires : `td.num`, `th.num`, `td.zahl`, `th.zahl`.

### Les formulaires

`.field` enveloppe un libellé, son contrôle, son aide et son erreur.

| Classe | Rôle |
|---|---|
| `.field > .lbl` | le libellé, en `--t-mikro` capitalisé |
| `.field > .lbl .pflicht` | l'astérisque du champ requis, en `--st-gefahr`. Un champ requis le **dit**, il ne le laisse pas deviner à l'erreur |
| `.field .inp` | le contrôle, **44 px à toute largeur**, pas seulement au téléphone : c'est un formulaire, on y vise |
| `.field textarea.inp` | deux fois 44 px |
| `.field-hilfe` | l'aide, en `--t-klein` et `--tx-muted` |
| `.field-fehler` | l'erreur **en ligne**, sous le champ, en `--st-gefahr` |
| `.field.fehler .inp` | le liseré du champ en faute, et son anneau à `--st-gefahr-fl` au focus |

### Les modales et les panneaux

`.modal` est elle même le conteneur qui défile : `overflow-y: auto`, et une hauteur bornée à 92 vh sur ordinateur, 90 dvh au téléphone. `.modal-b` est son corps, `.m-actions` son pied d'actions, **collant** à `bottom: 0` dans ce défilement là : sur un long formulaire, le bouton qui valide était à 900 px du regard. `.modal-weit` porte la largeur large, 880 px.

Le pied collant et le conteneur qui défile se mesurent **ensemble**, jamais l'un sans l'autre. Un `position: sticky` sans conteneur de défilement ne colle à rien, et un banc qui ne mesurerait que le `sticky` serait vert pour une modale dont le bouton reste hors du regard. Une modale ne porte jamais de contenu long dans un `frage(...)` : c'est le point 5 de la charte 4B.

Piège déjà payé deux fois par la maison (n°301, n°438) : un `transform` ou un `filter` sur un ancêtre recadre une modale `position: fixed`. Aucun composant de ce document n'en pose sur un ancêtre de modale.

### La navigation

1. La barre latérale et son pied. `.side-foot` porte les deux boutons de taille de police, `.fs-btn`. Le sweep du 29.09 les a mesurés à 40 par 40 sur le staging, où ils comptaient 1 452 des 3 056 cibles fautives de toute l'application à eux seuls. Le résolveur hors ligne les lit aujourd'hui à **44 par 44** à 375 et à 768 px, par `.side-foot .ui-tgl .fs-btn`, et à 34 par 30 à 1280 px où le pointeur suffit. L'écart entre les deux chiffres est celui du staging sur la feuille, pas un désaccord : la preuve d'écran reste due à P4. Le témoin `.fs-wert` doit avoir la place de son texte, « 100 % » y débordait 726 fois ; **cela ne se mesure pas sans navigateur** et reste ouvert.
2. La barre mobile, `.mobbar` : **quatre entrées plus Mehr**, absente au bureau, collée en bas au téléphone, zone sûre comprise. Son compteur `.mobbar-n` est une pilule qui peint `--st-gefahr` en aplat et pose `--st-voll-tx` dessus, à 6,88 en clair et 7,83 en sombre.
3. Les menus sont sacrés (n°60) : aucune entrée retirée, renommée ou fusionnée. La seule entrée neuve est « Entscheidungen ».

### Les états vides, et le chargement

`.empty` dit ce qui manque. `.empty-grund` dit **pourquoi** c'est vide, et `.empty-tat` porte le geste qui remplirait l'écran, au pouce. Un écran vide qui ne propose rien laisse le lecteur devant un mur. Un état vide ne dit jamais « aucun » quand la lecture a été **refusée** : `null` n'est pas `[]`.

Les squelettes reprennent la géométrie de ce qu'ils remplacent, jamais un rond qui tourne au milieu d'une page.

### Le mouvement

| Jeton | Durée | Emploi |
|---|---|---|
| `--tr-fix` | 120 ms | un état qu'on provoque : survol, appui |
| `--tr` | 170 ms | ce qu'on déplace |
| `--tr-ein` | 200 ms | ce qui entre |
| `--tr-slow` | 220 ms | les surfaces qui le citent depuis le 05.09 ; une cadence épinglée ne se redessine pas |

Sous `prefers-reduced-motion: reduce`, `--tr-fix` et `--tr-ein` tombent à `0ms`, en plus de la garde globale sur les animations. Sans cela, une règle qui cite `--tr-ein` continuerait de bouger.

## 6. Le téléphone

Sous 430 px, la règle est une seule.

1. **Une colonne.** `.raster` retombe sur une colonne, `.karten` aussi. Entre 430 et 1020 px, les colonnes de 3 et de 4 passent à 6.
2. **L'en tête colle**, et il passe en colonne : titre au dessus, actions en dessous, pleine largeur, chaque action au moins 44 px.
3. **Les actions descendent en bas.** `.aktionen-unten` devient une colonne collante, sur `--grund`, avec la zone sûre du bas dans son rembourrage.
4. **Cibles 44 px.** `--tap` vaut 44. Tout contrôle normé l'atteint, et le banc le vérifie à 375 px.
5. **Aucun défilement horizontal de la page.** C'est le seul point de la charte 4B que le sweep a trouvé tenu partout, 0 sur 741 : il le reste.
6. **Les zones sûres sont nommées une fois** : `--sicher-oben`, `--sicher-unten`, `--sicher-links`, `--sicher-rechts`. Toute barre fixe et tout pied collant les citent.

Les media queries d'un bloc se posent **en fin de bloc**, après toutes ses règles de bureau : le téléphone garde le dernier mot.

## 7. L'ordinateur

1. **Une largeur de lecture.** `--lese` vaut 76 caractères. Une colonne de texte plus large se relit mal : l'œil perd le début de la ligne suivante. `.schirm-lese` et `.schirm-sub` la portent.
2. **Une grille de douze.** `.raster` et ses portées `.sp-3`, `.sp-4`, `.sp-6`, `.sp-8`, `.sp-12`. `.karten` remplit par colonnes d'au moins `--spalte-min`, 240 px.
3. **La densité est choisie**, pas subie : `--sp-3` dans une carte, `--sp-4` entre deux cartes.
4. **Le survol existe** et il est court, 120 ms. Il ne remplace jamais une information : ce qu'on ne voit qu'au survol n'est pas lu sur un écran tactile.
5. **Le focus est visible** partout, et il n'est jamais retiré sans qu'un anneau le remplace. Treize règles de la feuille posent `outline: none`. Huit remettaient un anneau ; **cinq ne remettaient rien**, et sur celles là un clavier ne voyait plus du tout où il était : `.bname-in`, `.hinweis-in`, `.k2-name`, l'entrée de `.fsearch-bar` et la ligne parcourable de `.tbl`. Deux contrôles de plus, `.chip-pick` et le bouton de `.seg`, n'avaient aucune règle de focus du tout, alors que l'Import-Vorschau **se parcourt** par ses `.chip-pick`. Les sept portent désormais le même anneau, celui de `--fokus`, et le banc mesure ce que la cascade rend à chacun au focus clavier, dans les deux thèmes.

## 8. Ce qui est interdit

Trois de ces neuf interdits sont des **plafonds** et non des zéros, et c'est délibéré. La maison n'est pas neuve : elle portait déjà ce qu'ils interdisent quand P0 est arrivé. Un interdit qui exigerait zéro tout de suite serait soit faux, soit un prétexte à réécrire six mille lignes d'un geste. Un plafond, lui, se tient dès aujourd'hui et ne monte jamais : le suivant n'entre pas, et l'existant se reprend écran par écran au fil de P1, P2 et P3.

1. Une couleur écrite en dur dans une règle. Elle doit venir d'un jeton. Les déclarations de jetons elles mêmes ont le droit d'écrire une couleur : c'est leur travail. **Plafond**, à reprendre : 1 590 aujourd'hui, les déclarations de jetons comprises, qui elles sont légitimes. Le 08.10.2026 il descend de trois : la règle `.side` du menu était écrite TROIS fois, à 216, 1159 et 3140, et deux de ces écritures étaient MORTES, la dernière gagnant à chaque fois. Le dégradé à 180 degrés de la première et les deux premières ombres n'atteignaient jamais l'écran. Les trois sont fondues en une, aux valeurs RENDUES, mesurées au navigateur avant et après : rien ne bouge à l'écran, et trois couleurs en dur disparaissent avec le code mort (charte du menu, règle 2.1). Il descend d'une unité de plus le même jour, règle 2.9 : la barre de défilement du menu était peinte DEUX fois, dont une en dur (#3A4656), recouverte par le jeton doré ; l'écriture morte est partie. Le 02.10, la feuille du Tutorial (Wortlaut 361) l'avait fait monter à 1 771 en écrivant quatre teintes dans ses règles, dont trois neuves. Elles sont devenues les jetons `--nacht-creme`, `--nacht-elfenbein`, `--nacht-gold` et `--nacht-dunst`, que tous les endroits qui les écrivaient citent désormais, barre haute, menu et écran d'amorçage compris : le plafond redescend d'une unité sous celui de la veille. Le 12.10.2026 il descend d'une unité de plus, phase D du LAUF 4 (M3 : contraste 2,72 en sombre, 84 occurrences) : `.sec-sub` portait sa couleur DEUX fois, par le jeton `--tx-muted` puis, plus bas et à spécificité égale, en dur, et ce dur était la valeur CLAIRE du même jeton. Il ne changeait donc rien en clair et figeait la teinte claire en sombre, où le contraste tombait à 2,53-2,76 sur le dégradé de `.sec-h` au lieu de 5,90-6,43. L'écriture en dur est partie, le jeton reprend la main ; une reprise `[data-theme=dark]` aurait laissé deux couleurs en dur à tenir. Le 12.10.2026, toujours en phase D, il descend de sept d'un coup avec le quartier du Wochenplan (M3 : wm-d 70 fois, wm-n 20, wm-slot-t 30). Ce que la mesure a renversé : ces défauts étaient ceux du mode CLAIR, pas du sombre, et le fond que la recette avait lu valait `rgba(0, 0, 0, 0)` sur chacun, faute de remonter jusqu'au fond peint. Trois règles citent désormais des jetons qui existaient déjà (`--tx-body` pour la semaine, `--tx-muted` pour le week-end et le slot vide), donc rien de neuf n'entre dans la palette ; trois reprises `[data-theme=dark]` qui répétaient mal ces mêmes teintes sont parties, dont un doublon divergent sur `.wm-dh .wm-d` et une reprise du week-end qui rendait 3,75, sous le seuil, que la mesure d'écran n'avait pas vue ; et la couleur d'une base de `.wm-slot-t` était MORTE, remplacée à chaque fois par une seconde écriture, elle part avec le reste (règle 2.1). Le 12.10.2026, le chiffre de ce paragraphe (1 752) était juste et celui du BANC qui l'écrit en dur (`p2.phasec-premium`) était resté à 1 760 : j'avais mis ce document à jour à chaque lot du sombre en ne relançant que `p0.design-premium`, qui LIT ce paragraphe, et jamais celui qui porte le nombre lui-même. Le banc est resté rouge sans que je le voie, exactement ce que la leçon du 08.10 décrit, dans l'autre sens. Les deux endroits sont recalés à 1 752, et quiconque abaisse ce plafond doit relancer `p2.phasec-premium` et pas seulement `p0.design-premium`. Le 12.10.2026, plus tard dans la phase D, il descend de trois de plus avec les pastilles de statut : les cinq modifiers de `.kf-chip` peignaient avec des constantes de build et seul l'orange avait sa reprise sombre, si bien qu'une pastille bleue restait un îlot clair au milieu d'une carte sombre. Les jetons `--st-*` existaient déjà et valaient exactement ces constantes en clair : les citer répare les cinq d'un coup, le fond bleu en dur part, et la reprise sombre de l'orange devient redondante mot pour mot, donc elle part aussi. Celle qui porte un `!important` reste, elle traite un style posé en ligne (K-1946) et non la feuille. Le 12.10.2026, en fin de phase D, il descend d'une unité par une voie neuve : un jeton CRÉÉ. L'encre qui se lit sur l'accent, ce brun-noir posé sur le doré, était écrite vingt-huit fois en dur sans avoir de nom ; elle devient `--auf-akzent`, déclarée une seule fois, et elle tient sur les deux ors sans avoir besoin de reprise sombre. Seules les trois occurrences déjà touchées ce jour-là sont converties, pour que le compte descende sans élargir le périmètre de son propre chef : une de plus pour la déclaration, deux de moins pour le segment de date. Les vingt-six autres sont un chantier proposé, pas pris. Le 12.10.2026 au soir, il descend de deux avec la décision du contour : une sélection ne se dit plus par un aplat, mais par la bordure et l'encre pour le chip du filtre, par la barre latérale pour la ligne du fil ouverte. Le fond de la sélection redevient celui du repos, ce qui ramène de quatre à deux les fonds sur lesquels les six couleurs de données doivent rester lisibles, et les deux reprises sombres qui posaient ces aplats n'ont plus rien à dire : elles partent avec leurs valeurs écrites en dur. Un plafond ne monte pas. Le 08.11.2026 il descend de 1 741 à 1 597 (HEX-DIGUE, LAUF 4) : `#1b222d` et `#28323f`, répétés dans cent cinquante règles, deviennent les jetons `--hd-nacht-1` et `--hd-nacht-2`, déclarés une seule fois au `:root` ; les déclarations de jetons gardent leur littéral, et le rendu est identique au pixel.
2. Un `!important` neuf. **Plafond de 99** déclarations hors commentaires. Le sweep en avait compté 105 ; P3 en a retiré deux, la clause 311 un troisième le 01.10 (la marque de force des boutons de `.sec-h` sous 760 px n avait plus rien à battre), et le Wortlaut 318 les deux derniers le même jour : `.sendbtn` forçait la cascade DEUX fois, et uniquement pour défaire le `width:100%` que `.btn-prim` prenait d'office. Le défaut corrigé à la racine, les deux marques n'avaient plus rien à battre. Un plafond ne remonte pas derrière celui qui l'a fait descendre. Il est tenu exactement à 99 aujourd'hui. Le 30.11.2026, MOBIL-A P2-3 (`styles/mobilA.js`) en a ajouté deux NÉCESSAIRES : un seul défilement au téléphone, contre une vingtaine de règles `max-height:62vh` de spécificité supérieure à (0,4,0) ; retirés, `mobil-a/p2-bureau-telefon` rougit. Le 03.12.2026 (M13), deux marques MORTES leur font la place, sous `@media (max-width:1020px)` : `.side-brand{display:flex!important}` (toute déclaration `display` qui vise `.side-brand` dit déjà `flex`, dont `.side .side-brand.side-brand` en (0,3,0)) et `.side-close{display:inline-flex!important}` (son seul concurrent, `.side-close{display:none}`, a la même spécificité et vient plus haut). Recensement des 101 marques une à une dans Chromium (tous les écrans du bureau et de l'app MA, 390 et 1280, clair et sombre), puis géométrie et couleurs de toute la barre latérale identiques avant et après, à 390, 768 et 1280, menu fermé et ouvert, et à l'impression. Banc : `src/__tests__/m13-important-1203/zwei-tote-important-chromium.test.js`. Les deux retirés gouvernaient le menu de la barre latérale : `.side-nav .side-grp:not(.mvs-grp) .grp-caret{display:none!important}` cachait le chevron d'un groupe, et `background:none!important` sur l'en-tête de groupe disait qu'il ne se cliquait pas. La règle 4A.2 veut l'inverse, et un `!important` ne se surcharge que par un autre : les deux se corrigent donc à leur source. Voir la section 12.
3. Une ombre plus lourde que `--sh-3`.
4. Un dégradé décoratif **neuf**. La feuille en porte **174** aujourd'hui, sur environ cent trente sélecteurs : `.app-bg` et son pendant sombre, le fond du bouton principal, la barre latérale, les cartes de la matrice du Wochenplan, les héros et les bannières. Deux d'entre eux ne sont pas décoratifs et restent : celui de `.app-bg`, dont `--grund` est la valeur plate qu'on mesure les contrastes contre, et celui de `.btn-prim`, qui est la marque. **Plafond de 174**, et le bloc P0 n'en pose aucun. Le 25.12.2026 il descend de 175 à 174 : le dégradé de la barre latérale était écrit deux fois, il ne vit plus que dans la règle `.side`. Le 08.11.2026 il descend de 178 à 175 (HEX-DIGUE, LAUF 4) : le dégradé doré `linear-gradient(180deg,${C.primSoft},${C.prim})`, écrit huit fois, devient le jeton `--hd-verlauf-prim`, déclaré une fois et cité par six règles ; `.btn-prim` et `.btn-ics` gardent leur littéral. Le 08.10.2026 il descend d'une unité de plus, par la même fonte des couches du menu, conduite cette fois par un vrai analyseur CSS : un dégradé recouvert part avec l'écriture morte qui le portait. Le 08.10.2026 il descend encore d'une unité : la fonte des couches du menu (charte du menu, règle 2.1) a retiré un dégradé mort de plus, celui d'une des cinq écritures de `.side-nav button.on`, recouvert par la dernière. Le 08.10.2026 il descend d'une unité : le dégradé à 180 degrés de `.side` était mort, recouvert par le jeton `--navy`, et il part avec la fusion des trois écritures de ce sélecteur. Le 183e est entré le 07.10.2026 sur ordre de Proprietaire (Wortlaut 443 : « dégradé de fin de liste aux jetons ») : c'est le voile de fin de liste `--voile-fin`, un seul pour toute l'app, que les corps défilants de WORTLAUT 442 lisent comme masque.
5. Un texte coupé sans son `title`. Le sweep a compté 4 847 occurrences de texte que sa boîte coupe : `wm-name`, le nom de la Baustelle dans la matrice du Wochenplan, en fournit 840 à lui seul, dans une colonne de 40 px pour un texte qui en demande 142.
6. Un statut lu dans un bouton. Il se lit dans sa pastille.
7. Un contrôle désactivé sans son motif.
8. Un `outline: none` sans anneau de remplacement.
9. Une valeur inventée : ni un zéro à la place d'un inconnu, ni `x || {}` sur un champ absent, ni `[]` à la place d'un `null` refusé.

## 9. Les classes qui n'existaient pas, et ce que ça coûtait

Une classe citée par un écran et déclarée nulle part ne casse rien. C'est exactement le défaut : elle n'obtient rien, sans erreur et sans trace. Six ont été trouvées, en deux fois.

| Classe | Écran | Ce qui se passait |
|---|---|---|
| `.lnw-tab`, `.lnw-wahl` | LNW-Vorbereitung | l'onglet s'affichait sans mise en forme |
| `.ln-warn` | Baustellen-Postfach | idem, puis voir ci dessous |
| `.iv-dup` | Import-Vorschau | une ligne en double ne se distinguait d'aucune autre |
| `.iv-offen` | Import-Vorschau | le compte des cellules ouvertes collé à sa phrase |
| `.iv-ok` | Import-Vorschau | la porte de l'écran, sans cible au pouce |

`.ln-warn` a demandé plus. La règle posée le 29.09 peignait `#A2332F`, un rouge sombre, sur `#13233A`, un bleu de coque : le résolveur hors ligne lit **2,30** en thème clair et **1,89** en sombre, pour un seuil de 4,5. Le texte de l'alerte était illisible dans les deux thèmes, et elle posait au passage un `font-size: 13px` hors de l'échelle.

La correction est faite **à la source**, dans la règle elle même : ses couleurs et sa taille citent désormais les jetons, sa géométrie reste celle qui avait été posée. C'est une règle de méthode et pas un détail. Recouvrir la règle par une autre, plus bas dans la feuille, aurait rendu l'écran juste **et laissé la garde de la charte 4B rouge**, parce que cette garde lit la feuille règle par règle et non la cascade : une règle illisible recouverte reste une règle illisible. Sur les jetons, l'alerte rend 5,82 et 7,63.

Même famille sur l'Import-Vorschau : `.iv-zeile.offen` portait `border-radius` et 10 px de rembourrage latéral, et une ligne **décidée** n'avait rien. La liste se décalait de 10 px sous le doigt au moment même où on venait de la décider. `.iv-dup` et `.iv-zeile.entschieden` portent désormais la même géométrie que `.offen`.

## 10. Comment on s'en sert, et l'ordre des blocs

1. **Un seul agent à la fois écrit les jetons.** P0 les a posés. P1, P2 et P3 n'écrivent que dans **leur** bloc nommé, et les blocs fusionnent par union.
2. **Un bloc s'ouvre et se ferme par une ancre** en commentaire, de la forme `== ANKER-<phase>-<nom> ==` et `---- fin ANKER-<phase>-<nom> ----`. C'est ce que le banc lit pour ne reprocher à un bloc que ce qu'il contient.
3. **Aucune variable n'est renommée ni retirée.** `--card` et `--green` restent. Un jeton de rôle qui porte la même valeur qu'un ancien est déclaré **égal** à lui, et le banc le vérifie dans les deux thèmes.
4. **Un bloc ne repose pas ce qu'une ronde responsive pose plus haut** : rembourrage de `.sec-b`, largeurs de champs, hauteurs au pouce, rayons du téléphone.
5. **`src/styles.js` est un gabarit JS.** Un accent grave referme le literal. Après chaque écriture, on le réimporte et on mesure la longueur de `css` : c'est ainsi qu'on voit qu'il n'a pas été refermé en cours de route.
6. **Reprendre une règle existante, c'est la faire citer un jeton.** Le gabarit porte encore 1 765 couleurs littérales. Chacune est une règle que le thème sombre n'atteint pas. Elles se reprennent par écran, au fil de P1, P2 et P3, jamais en un seul passage aveugle.

## 11. Ce que le banc prouve, et ce qu'il ne peut pas prouver

`src/__tests__/p0.design-premium.test.js`, 52 cas, deux étages.

Ce qu'il prouve, sur les valeurs **lues** dans la feuille construite : que chaque jeton existe dans les deux thèmes ; qu'aucun ancien n'a disparu ; que les alias valent exactement leur rôle ; que la palette claire n'a pas bougé ; que le sombre n'ajoute que deux valeurs, nommées ; que les six tailles citent l'échelle ; que les trente contrastes tiennent 4,5 ; que chaque composant résout bien ses jetons dans la cascade, à 375 et à 1280 px, en clair et en sombre ; qu'aucun `!important` n'est ajouté ; qu'aucune couleur n'est écrite en dur hors des jetons ; que les cibles atteignent 44 px ; que le mouvement s'arrête sous `prefers-reduced-motion` ; que le papier reste blanc à l'impression. Chaque garde porte son **témoin positif**, c'est à dire une preuve qu'elle sait encore dire non.

Ce qu'il ne peut pas prouver, et qui n'est donc **pas** vert tant qu'un œil ne l'a pas vu : un banc n'est pas un navigateur. Il ne rend aucun pixel, il ne connaît pas la largeur d'un glyphe, il ne sait pas si un texte tient dans sa boîte, il ne sait pas si un écran est beau, il ne voit ni la densité réelle ni l'alignement optique. Le résolveur ignore par ailleurs les combinateurs de frères, `~` et `+` : une règle ignorée ne peut que **rater** une mise en forme, jamais en inventer une, donc il peut crier à tort mais ne peut pas taire un défaut.

La preuve d'écran reste due : c'est le sweep premium de P4, à 375, 768 et 1280 px, en clair et en sombre, écran par écran et profil par profil, relu à l'œil avant toute mise en ligne.

### Un plafond vit à deux endroits, et baisser l'un sans l'autre laisse un rouge

Relevé le 08.10.2026, et la faute est de l'auteur de ce paragraphe. La charte du menu a fait descendre deux plafonds : les couleurs en dur de 1 761 à 1 760 (la barre de défilement peinte deux fois, dont une en dur, dans `8a6ddb4e9`) et les dégradés de 183 à 180 (trois dégradés **morts**, recouverts par l'écriture qui gagnait, partis dans `0f7439392` puis à la fusion `39009522c`). **Ce document a suivi les deux ; le banc qui les mesure, `p2.phasec-premium`, est resté à 1 761 et 183.** Il comparait avec `toBe`, donc il était rouge depuis le matin, et son auteur ne le voyait pas : il avait mesuré la feuille sans relancer le banc.

La leçon n'est pas « remesurer », elle est déjà écrite trois fois au-dessus. Elle est : **un plafond n'a pas un domicile, il en a deux**, le document qui l'explique et le banc qui le tient. Un chiffre corrigé dans la prose et pas dans l'assertion ne laisse pas un document en retard, il laisse un rouge, et il le laisse chez le prochain qui lancera la suite. Quand un plafond bouge, les deux bougent dans le même commit, et la mesure est reprise commit par commit pour nommer celui qui a retiré quoi, parce qu'un plafond se réécrit avec sa raison et pas avec un souvenir.

## 12. La coque, et pourquoi la barre latérale ne suit pas le thème

Cette section appartient à P3. Elle ne change aucun jeton de P0 : elle en ajoute quatre, tous préfixés `--coque-`, et elle dit la mesure qui les justifie.

La barre latérale est un **navy dans les deux thèmes**. Son dégradé va de `#101722` à `#233350` et ne bascule pas. Une encre qui citerait `--tinte` y serait donc illisible en thème clair, puisque `--tinte` y vaut `#1A2738`, une encre sombre. La même raison vaut pour l'anneau de focus : `--fokus` vaut l'or de la marque `#B0893C` en thème clair, fait pour une surface claire, et il rend 5,56 puis 4,60 puis 3,91 sur les trois arrêts du navy. Il tient le seuil de 3 d'un anneau, mais pas le 4,5 d'un texte sur l'arrêt le plus clair. C'est exactement ce qui rendait le titre d'un groupe difficile à lire, avec en plus 62 % d'opacité qui le faisait tomber bien plus bas.

| Jeton | Clair | Sombre | Ce que c'est |
|---|---|---|---|
| `--coque-tinte` | `#FFFFFF` | `#FFFFFF` | l'encre d'une entrée survolée, sur le navy |
| `--coque-tinte-2` | `#9AA0A8` | `#9AA0A8` | l'encre secondaire, le chevron au repos |
| `--coque-titel` | `#D4BC85` | `#D4BC85` | le titre d'un groupe, et le témoin de taille du pied |
| `--coque-fokus` | `#D4BC85` | `#D4BC85` | l'anneau de focus **de la barre**, jamais celui de la page |

Les quatre citent la palette de la maison : aucune valeur neuve n'entre, et le plafond des couleurs en dur reste à 1 765. Mesurés contre les trois arrêts du dégradé, ils rendent au pire 6,82. Le banc `src/__tests__/p3.coque.test.js` les remesure, et il vérifie aussi qu'aucun ne bascule avec le thème : le jour où l'un d'eux le ferait, il rougirait.

Trois règles complètent ce que le langage disait déjà. Le **repli des groupes** (règle 4A.2 du concept) : un groupe fermé porte `max-height: 0`, un groupe ouvert n'est jamais tronqué, et le chevron dit lequel des deux. La **barre mobile** de quatre entrées plus « Mehr » (règle 4A.5) : P0 avait posé `.mobbar`, P3 la remplit, et `--mobbar-raum` est la place que le contenu lui réserve sous lui. Les **compteurs** : ils peignent un statut en aplat et posent `--st-voll-tx` dessus, donc ils s'inversent d'eux mêmes, et un compteur qu'on n'a pas pu lire ne se peint pas en zéro.

Ce que ce lot ne prouve pas davantage que le reste : si les quatre libellés de la barre mobile tiennent côte à côte sur un écran de 360 px, et si « 100 % » tient enfin dans son témoin. Cela ne se mesure pas sans navigateur, et cela reste dû au sweep de P4.

## 13. Les ancres de la coque, et la loupe globale

Cette section appartient à P3, second tour. Elle n'ajoute **aucun jeton** : tout ce qu'elle pose cite ceux de P0.

### Les ancres (clause 232)

Chaque pièce de la coque porte une ancre stable, et le rapport en donne la recette que l'intégrateur enregistre au registre des 191 pages. La forme est toujours `schale-<pièce>[-<détail>]`, en minuscules, sans signe. Trois règles la gouvernent, et chacune répare un défaut qu'on aurait fini par payer.

**Une ancre se tire d'un nom, jamais d'un rang.** `schale-gruppe-planung`, pas `schale-gruppe-3`. Insérer un groupe au milieu du menu ne renomme alors aucune ancre voisine, et une recette enregistrée survit à un menu qui bouge.

**Les signes allemands sont transcrits, pas effacés.** `BÜRO` donne `buero`. Les effacer ferait tomber `BURO` et `BÜRO` sur la même ancre, et une recette viserait au hasard entre deux groupes.

**Une ancre n'est jamais vide.** Un groupe sans nom prend `ohne-namen`. `data-anker=""` ne se vise pas et se lirait pourtant comme une ancre posée.

Une pièce n'en porte pas, et c'est mesuré, pas oublié : la pastille de la cloche, `i.nbell-badge`. Le banc `charte4b.sweep-29-09` lit cette ligne au caractère près pour prouver que son « 99+ » n'est pas une valeur inventée, et un attribut de confort ne casse pas une garde qui mesure.

### Quatre défauts de la loupe globale, mesurés puis corrigés

**La ligne choisie au clavier ne se voyait nulle part.** La loupe est un `role=combobox` : les flèches déplacent la sélection, Entrée ouvre, `aria-activedescendant` la nomme. Aucune propriété ne changeait entre la ligne choisie et ses voisines. Un lecteur d'écran savait donc où il était, et l'œil ne le savait pas : on appuyait sur Entrée pour ouvrir une ligne qu'on ne pouvait pas désigner. C'est le geste muet que la maison refuse depuis le 11.08, pris par l'autre bout : non pas un clic sans effet, mais un effet sans rien qui l'annonce.

**Un résultat s'écrivait en 11 px.** La ligne emprunte `.team-pill`, une pastille d'étiquette : 11 px, `border-radius: 999px`, un rembourrage de 3 px. Elle porte pourtant deux lignes, un titre et un sous-titre. Onze pixels n'est même pas une taille de la maison : l'échelle va de `--t-mikro` (10) à `--t-display`, et 11 n'y figure pas. Un rayon de 999 px sur une boîte de deux lignes rogne ses propres coins.

**Trois bords gauches dans la même modale.** À 375 px : le champ et l'indice à 12 px du bord, la liste des résultats à 22 px, parce que son retrait était écrit en ligne dans le JSX et ne suivait donc pas la fenêtre. Le retrait a quitté le JSX ; la liste suit désormais la même règle que ses voisins, mesurée à 375, 430, 560, 561 et 1280 px.

**L'en-tête s'en allait avec le défilement.** `.modal` défile et `.modal-h` était en `position: relative` : dès que la liste dépassait, le titre et la croix de fermeture sortaient par le haut. L'en-tête colle pour la loupe seule, et pour elle seule : `.modal` sert toute la maison, et on ne change pas vingt écrans par une règle écrite pour un. `position: sticky`, jamais `fixed` : un ancêtre portant `transform` ou `filter` recadrerait le `fixed` (défauts n°301 et n°438).

Un cinquième, plus petit, tient dans une ligne : le champ de la loupe n'était pas une **cible déclarée**. La règle des 44 px du bloc téléphone nomme les boutons, pas les `input` ; la hauteur réelle du champ venait de son rembourrage et de sa taille de texte, donc d'un calcul qu'aucune garde ne tenait. Il la déclare maintenant, pour lui seul.

### Une paire de jetons qui ne va pas ensemble

`--akzent-tinte` **n'est pas l'encre de** `--akzent-weich`. Elle vaut `#221A08` dans les deux thèmes, car c'est l'encre de l'accent **plein**, où elle rend 5,32 en clair et 9,29 en sombre. Posée sur `--akzent-weich`, elle rend 14,52 en clair et **1,09 en sombre** : elle ne s'inverse pas avec le thème. Une surface d'accent douce porte donc `--tinte`, mesurée à 12,72 et 13,08. Le banc tient ce chiffre : le jour où quelqu'un « simplifierait » la règle en prenant l'encre qui porte le même mot, il rougirait.

### Ce que la mesure a corrigé dans une règle de ce lot

`.suche-zeile-aktiv` écrite sur la seule classe était verte en clair et **muette en sombre**. `[data-theme=dark] .team-pill` a une spécificité de (0,2,0), `.suche-zeile-aktiv` de (0,1,0) : le défaut que la règle corrigeait se rouvrait tout seul dès qu'on éteignait la lumière. Une règle de thème se répare par sa jumelle de thème, à spécificité égale et plus bas dans la feuille, jamais par un `!important`. Le plafond reste à 103, et aucune couleur littérale n'entre : le plafond de 1 765 ne bouge pas.

### Ce que ce lot ne prouve pas

Si l'en-tête collant de la loupe laisse assez de hauteur aux résultats sur un écran de 360 px, et si le liseré de la ligne choisie se distingue assez à l'œil sur un écran de chantier en plein soleil. Cela ne se mesure pas sans navigateur, et cela reste dû au sweep de P4.
