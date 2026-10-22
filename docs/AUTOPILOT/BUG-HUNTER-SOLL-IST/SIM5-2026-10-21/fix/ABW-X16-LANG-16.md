# ABW-X16-LANG-16 · l'archive de la Dokumentation glissait hors de l'écran du téléphone

**Ligne** O4 (paie et administration) · **branche** `sim5/korrektur-o4` · **21.10.2026**

## Les écarts que ce correctif couvre

Un seul geste ferme la part `dokumentation` de **six** écarts, parce qu'ils
n'ont qu'une cause.

| Identifiant | Ce que la mesure a vu, sur l'écran `dokumentation` |
|---|---|
| `ABW-X16-LANG-16` (p-rolle-unterkunft, 375 px) · `-17` (p-rolle-fahrgemeinschaft, 375 px) | `table.tbl>tbody>tr>td>button.btn-ghost.sm` n'est plus **visible** à 375 px alors qu'il l'est à 1440 px (de, ro, tr) |
| `ABW-X16-LANG-18` (375 px) · `-22` (375 px) | dix emplacements de `div.tbl-wrap>table.tbl` **sortent de leur cadre**, `hors_ecran: true`, jusqu'à **332 px** au-delà de l'écran : l'en-tête « Fassung », la cellule « Version # » (`td.fns`), la cellule « — », et la cellule « Erstellt von » dont le texte relevé est « Lohnbuchhaltung » |
| `ABW-X16-LANG-20` · `-24` | part `dokumentation` seulement ; le reste part en routage (voir plus bas) |

Mesure d'origine : `ist/formes-X16.json` sur `origin/sim5/mesure-s5`, niveau
`BROWSER_STAGING`. Preuve brute, cellule par cellule :
`evidence/s5-formes-base-brut.json`,
`profils.p-rolle-unterkunft.largeurs.375.langues.fr.ecrans.dokumentation.debordes`.
Routage reçu d'O6 : `ROUTAGE.jsonl`, lignes `ABW-X16-LANG-16/17` et
`ABW-X16-LANG-18/20/22/24`, `"vers":"O4"`.

## La cause, et pourquoi les deux écarts n'en font qu'un

Le tableau de l'archive porte **neuf colonnes** dans un `div.tbl-wrap`. Sous
620 px, la feuille de la maison donne `min-width: max-content` à la table et
`overflow-x: auto` au cadre (`styles.js:3510-3511`). La table garde donc sa
largeur naturelle et **glisse** : rien ne se replie, et tout ce qui dépasse
375 px est hors de l'écran — **la dernière colonne la première**, celle qui
porte le bouton « Öffnen », seul moyen de rouvrir une pièce archivée. Le
débordement (`-18/-22`) et l'action perdue (`-16/-17`) sont **le même fait vu
deux fois**.

La maison a déjà le geste qui répond à cela, et l'écran du Datencenter l'avait
fait dès le 04.09 : `ts-karten` / `tbl-karten` changent la ligne en **carte**
sous 620 px, chaque cellule prenant sa ligne avec son étiquette
(`styles.js:5253-5261`, et `:5305-5308` pour `.tbl-wrap`). Le commentaire du
Datencenter le dit en toutes lettres : « là où la LECTURE prime, la carte bat
le tableau qui glisse ».

**La feuille n'est pas touchée.** `src/styles.js` est à O1 depuis 21 h 20, et
recouvrir une règle n'est pas la corriger : ici il n'y a rien à corriger dans
la feuille — l'écran n'avait simplement jamais demandé le repli.

## Le correctif

* **`src/modules/dokumentation/components/DokumentationBereich.jsx`** — le
  tableau de l'archive sort de l'écran dans un composant à lui,
  `ArchivTabelle`, **en fin de fichier** ; le bloc qui était en ligne est
  remplacé **ligne pour ligne** (609 lignes avant, 609 après le remplacement,
  l'ajout venant après la dernière ligne). Le cadre devient
  `tbl-wrap ts-karten`, la table `tbl tbl-karten`, et chaque cellule du corps
  porte son `data-lbl` — sans étiquette, une carte est muette.
* La colonne « Erstellt von » appelle `rolleWort` : c'est la part de cet écran
  de `ABW-X16-LANG-01/-04/-07/-10/-13`, documentée dans `fix/ABW-X16-LANG-01.md`.

**Pourquoi l'extraction, et pourquoi elle n'est pas le correctif.** Le reste de
cet écran se rend hors ligne (`react-dom/server`, c'est écrit dans son
en-tête), mais l'archive arrive par un **effet** : sous
`renderToStaticMarkup`, la liste est vide et le tableau n'existe pas. Aucun
banc ne pouvait donc lire la chaîne d'ancêtres que ses cellules portent —
exactement ce qu'il fallait lire. L'extraction rend le tableau mesurable ; le
correctif, ce sont les trois classes et les étiquettes. Le rouge a d'ailleurs
été pris **sur l'état extrait et non replié**, pour que le banc échoue sur la
mise en page et sur rien d'autre.

## Le test

`src/modules/dokumentation/__tests__/sim5-x16-375-das-archiv-rutscht-vom-schirm.test.jsx`
— 5 mesures. Il rend le tableau pour de vrai, **lit la chaîne d'ancêtres dans
le markup rendu** (jamais celle qu'on croit qu'il pose), et passe cette chaîne
au résolveur de cascade hors ligne (`src/__tests__/_kaskade.js`) sur la
feuille réelle. Il mesure donc l'EFFET, pas un nom de classe :

* à 375 px la cellule quitte le flux du tableau (`display` sort en `flex`, le
  dernier palier l'emportant sur `block` — ce qui compte est qu'elle ne soit
  plus une colonne) ;
* à 375 px la table ne porte plus `min-width: max-content`, donc elle ne
  glisse plus ;
* à 1200 px le tableau reste un tableau — on ne gagne pas le téléphone en
  perdant le poste de travail ;
* chaque cellule du corps porte son étiquette, la dernière exceptée, que la
  feuille pose à droite sans étiquette.

Ce qu'il ne mesure pas : aucun pixel, aucune largeur de glyphe. **La relecture
à l'écran reste due à la ligne de mesure.**

| Sortie | Fichier |
|---|---|
| rouge (sur l'état extrait, non replié) | `evidence/ABW-X16-LANG-16/fix/rouge.txt` — **3 échecs sur 5** |
| vert | `evidence/ABW-X16-LANG-16/fix/vert.txt` — 15 verts avec le banc des langues |
| voisins des deux domaines | `evidence/ABW-X16-LANG-01/fix/vert-voisins.txt` — 39 fichiers, 520 verts |
| voisins `dateien` et `lohn` | `evidence/ABW-X16-LANG-01/fix/vert-voisins-dateien-lohn.txt` — 192 fichiers, 2134 verts |
| citations du LAUF 4 | `evidence/ABW-X16-LANG-01/fix/vert-lauf4-citations.txt` |
| Gate Sweep | `evidence/ABW-X16-LANG-01/fix/gate-sweep.txt` — 55 verts, aucune porte touchée |

## Ce qui part en routage, et ce qui n'est pas un défaut

**Routé vers O1** (`ROUTAGE.jsonl`, trois lignes `"de":"O4"`) :

* `ABW-X16-LANG-19/23` — le sélecteur `jw-knopf` du Baustellen-Postfach. La
  coupe vient de la règle unique de la maison sur `.jw-wert`
  (`styles.js:19399`), qui tient **tout** sélecteur fermé sur une ligne ;
  c'est pourquoi le même chemin est coupé sur `bilanz`, `msgs` et `plan`. Le
  composant est à moi et ne porte aucune règle de coupe. Et la valeur coupée
  est une **donnée** (titre de Baustelle · date · client) : aucune clef de
  dictionnaire n'y change rien.
* la part `quartal` et `bilanz` de `-18/-20/-22/-24` — `App.jsx:12754-12760`
  et `styles.js:754`, tous deux à O1.
* la part `datencenter` **en polonais seul** de `-20/-22` (`button.linkbtn`,
  `span.dc-zahl`, 16 à 18 px) : mes composants ne posent aucune largeur ; ce
  qui manque est la coupure dans le bouton, et elle se règle sur `.linkbtn`
  dans la feuille.

**Deux relevés ne sont pas des défauts de Josan, et la preuve est dans la
mesure elle-même** :

1. **`ABW-X16-LANG-16`, les deux `dz-leiste>button.btn-ghost.sm` du
   Datencenter.** Pour `p-rolle-unterkunft` en allemand, le relevé donne
   `actions_1440: 22` contre `actions_375_visibles: 125` sur le **même écran**
   — la page de 1440 px n'était pas chargée (le tableau des documents en est
   absent). Pour l'autre profil, dont la lecture à 1440 px est saine
   (`actions_1440: 126`), le Datencenter ne perd **rien** à 375 px sauf
   `[nav.faden-gruppe]`. S'y ajoute que la sonde identifie ces boutons **par
   leur texte** faute d'ancre, et que l'un d'eux porte un compteur
   (« ● Nur unerledigte (n) », `DatencenterView.jsx:488`) : un chiffre qui
   change suffit à le faire compter comme « perdu ». La réserve de mesure du
   relevé le dit déjà pour une autre raison. **Rien à corriger ici ; une
   correction aurait été fabriquée.**
2. **`ABW-X16-LANG-20`, `details.dz-erkl>summary`.** `depasse_px_max: 0` et
   `sort_de_l_ecran: false` : un débordement de zéro pixel n'en est pas un.

## La dette nommée

La cellule « Geändert » rend `(e.unterschied || []).join(" · ")` — des phrases
du dépôt qui portent un nombre (« Version 2 »). La sonde les a vues
**déborder**, jamais **en allemand** : le `<details>` de l'archive était
fermé, et `innerText` ne lit pas sous un `details` fermé. Elles ressortent
donc telles quelles, et `ttSatz` (la porte posée par O6) les prendra le jour
où un écran les montrera. Je ne les invente pas d'avance (CONSIGNES §0).
