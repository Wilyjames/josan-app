# O8 « la feuille » — le lot des causes CSS de X16-LANG

Branche `sim5/korrektur-o8`, périmètre `src/styles.js` et lui seul.
Six points reçus, **un seul est un écart** : les cinq autres sont des artefacts
de l'oracle de mesure, et ce document les démontre un par un.

Banc : `src/__tests__/sim5-o8-feuille-six-langues.test.js` (14 contrôles).
Outil : le résolveur de cascade de la maison, `src/__tests__/_kaskade.js`, sur la
feuille **réelle** (`import { css } from "../styles.js"`).
Preuves : `evidence/ABW-X16-LANG-O8/fix/rouge.txt`, `.../vert.txt`.

---

## La ligne de partage, et d'où elle vient

L'oracle de la mesure (`scripts/sim5/s5-formes.mjs`, branche `origin/sim5/mesure-s5`)
rend **deux colonnes** que son propre code sépare :

* **« COUPE »** — `overflow` caché + `text-overflow:ellipsis`. L'oracle s'en
  détourne, en toutes lettres : *« DEJA COMPRIME : sa largeur voulue est inconnue
  — on ne la mesure pas »*. Un élément de cette colonne **ne porte aucun pixel**.
* **« SORT DU CADRE »** — la seule colonne chiffrée. Trois branches la
  nourrissent :

```js
const sortDuParent  = !horsFlux && ps && !/hidden|clip|auto|scroll/.test(ps.overflowX + ps.overflow) && (...)
const sortDeLEcran  = r.right > vp.w + 1;
```

`sortDuParent` interroge le **parent direct** pour savoir s'il défile.
`sortDeLEcran` **n'interroge aucun ancêtre**. Donc tout élément posé dans un
défileur horizontal voulu, dès que le défileur est à plus d'un étage au-dessus,
est compté comme « sorti de l'écran » — avec, pour valeur, la largeur de la piste
de défilement moins celle du cadre.

**Le signe qui tranche : un chiffre identique dans LES SIX LANGUES, allemand
compris.** Le crosscut X16-LANG affirme « le libellé reste lisible » *quand la
langue change*. Si l'allemand déborde d'exactement autant que le polonais, la
langue n'est pas la variable, et le constat n'appartient pas à ce crosscut.

Le cas le plus net, et il se vérifie à l'arithmétique :
`[wochenplan.raster] … span.wm-d`, **texte « Do » — deux lettres**, « dépasse de
955 px », dans les six langues. Deux lettres ne débordent pas de 955 px.

---

## ① `.datum-feld` / `.datum-anzeige` — **VRAI ÉCART, corrigé**

**Ce que la mesure a vu** : `span.datum-anzeige` dans la colonne COUPE, à
**1440 px** (écarts 21 et 25, instances `X16-LANG/1440px/p-rolle-unterkunft` et
`…/p-rolle-fahrgemeinschaft`), **en français seulement**, à deux emplacements de
l'écran unterkunft.

**Première correction au dossier : le routage cite une règle qui ne gagne pas.**
Les trois ROUTAGE reçus nomment `src/styles.js:5058` —
`.datum-anzeige{…left:12px;right:40px…}`. Le résolveur de cascade dit autre
chose : c'est `src/styles.js:5186`, plus loin dans la feuille, qui l'emporte,
avec **`left:11px;right:34px`**. Le chrome réel du calque vaut donc **45 px**,
pas 52. Un correctif écrit sur 12/40 aurait corrigé une règle sans effet.

**La cause, nommée pour ce qu'elle est.** Le calque de la date est
`position:absolute` : il ne compte pour **rien** dans la largeur intrinsèque de
son cadre. Le cadre ne peut donc pas se dimensionner sur son contenu, et la
maison l'a remplacé par un **nombre de caractères tenu à la main** — 11ch le
01.10, 16ch le 12.10, chaque fois après un débordement constaté. Ce nombre est
une **constante** ; la date rendue, elle, **varie avec la langue**.

Et la constante ne tenait pas sa propre promesse :

```
.datum-feld.inp{width:calc(16ch + 44px)}    ← le terme en px budgète 44
chrome réel du calque : 11 + 34           = 45
place réellement laissée au texte         = 16ch + 44 − 45 = 16ch − 1px
```

Le champ **annonce 16ch au texte et lui en donne 16ch moins un pixel**. C'est un
écart exactement mesurable, sans connaître la largeur d'un seul glyphe.

**Rouge** (`evidence/ABW-X16-LANG-O8/fix/rouge.txt`) :

```
AssertionError: le terme en px (44) couvre le chrome du calque (45): expected 44 to be greater than or equal to 45
```

**Correctif** — `src/styles.js:5182`, un caractère, **remplacement ligne pour
ligne** (le fichier est cité par numéro de ligne par le LAUF 4 ; aucune des
28 citations ne porte sur 5182, et le compte de lignes est inchangé) :

```
-.datum-feld.inp{width:calc(16ch + 44px);…}
+.datum-feld.inp{width:calc(16ch + 45px);…}
```

**Vert** : 14/14. Gabarit revérifié après écriture — `css.length` = 1 428 014,
`feuille-baut-sich.mjs` → `CSS OK, 21195 lignes`, code 0.

### Ce que ce correctif NE ferme pas — `BLANC-O8-DATUM-01`

Le champ tient maintenant sa promesse. **Reste à savoir si 16ch suffisent à la
date française**, et cela ne se décide pas hors ligne : le résolveur de cascade
l'écrit lui-même — *« il ne sait pas la largeur d'un glyphe, il ne sait pas si un
texte tient dans sa boîte »*. J'ai écarté deux fausses routes plutôt que
fabriquer un chiffre :

* **Compter les caractères.** La plus longue date des six langues fait
  18 signes (`niedz., 06.09.2026`, pl). Mais un caractère ne vaut pas 1ch :
  en lettres proportionnelles cette chaîne pèse ~12ch, pas 18. Un banc bâti sur
  « 1 caractère = 1ch » serait rouge pour une mauvaise raison et m'aurait fait
  élargir le champ de 3ch — **contre le Wortlaut de le propriétaire posé juste au-dessus
  de la règle** (styles.js:5181) : *« toutes les colonnes ou il y a des dates :
  trop d espace, trop large, grossier »*. J'ai retiré ce banc faux avant de
  l'appuyer ; il n'a jamais gardé quoi que ce soit.
* **Élargir « pour voir ».** La note de la maison
  `anywhere-ne-coupe-pas-mieux-que-break-word` finit par : *« dans les deux cas,
  mesurer la coupure À L'ÉCRAN avant d'écrire la règle : la largeur peut être
  bonne et le rendu honteux »*. Aucun compte staging ni navigateur pour une ligne
  de correction : la mesure manquante est nommée, pas devinée.

**La mesure qui manque, en une ligne** : à 1440 px, écran unterkunft, en
français, relever `scrollWidth` et `clientWidth` de `span.datum-anzeige` aux deux
emplacements. Si `scrollWidth ≤ clientWidth`, le correctif d'un pixel a suffi et
le blanc se ferme ; sinon le dossier structurel ci-dessous s'applique.

**Le remède de fond est hors de mon périmètre** et part en routage : tant que le
calque reste hors du flux, la largeur du champ restera une constante tenue à la
main, et elle sera fausse à la prochaine langue. Le geste est dans
`src/components/DatumFeld.jsx` (un jumeau dans le flux qui réserve la place, le
calque restant absolu par-dessus), fichier que `PERIMETRES-SIM5.md` n'attribue à
**aucune ligne** — exactement la situation où `styles.js` se trouvait hier.

### Non changé, et nommé

* `.datum-feld{min-width:min(100%,calc(14ch + 52px))}` — son terme en px (52)
  **dépasse** le chrome de 45 : elle sur-réserve de 7 px, le sens sans danger.
* `.datum-feld.inp.cell,.mini{width:calc(16ch + 36px)}` — même forme, sous-réserve
  de 9 px. **Volontairement pas touchée** : variantes compactes de cellule de
  table, aucune des deux n'a été mesurée, et les élargir de 9 px frapperait de
  nombreux écrans sans preuve d'écran. À reprendre avec `BLANC-O8-DATUM-01`.

---

## ② `.linkbtn` / `.dc-zahl` dans `.kf-lt-akt` — **PAS UN ÉCART**

Mesure : 16 à 18 px, **en polonais seulement**, aux deux largeurs.

`DatencenterView.jsx` rend la table des documents dans
**`<div className="table-scroll tbl-karten">`** — un défileur horizontal
(`.table-scroll{overflow:auto}`, styles.js:434, sans condition de largeur). Le
commentaire de la maison, juste à côté dans le JSX, le dit déjà : *« Le cadre
`.table-scroll` empêchait déjà la page de [déborder] »*. Les 18 px que le
polonais ajoute sont absorbés par ce cadre ; `sortDeLEcran` les compte parce que
le défileur est trois étages au-dessus du bouton.

Et **sous 620 px il n'y a plus de table du tout** : `.tbl-karten` passe en
cartes, et la cellule y porte déjà `white-space:normal` et
`overflow-wrap:break-word` (styles.js:5384). Contrôlé au résolveur, à 375 px.

**Pourquoi je n'ai pas ajouté de règle de coupure.** Il aurait fallu
`overflow-wrap:anywhere` pour qu'un mot polonais change la largeur min-content
d'un élément flex — `break-word` ne le fait pas. Or la maison a **mesuré et
rejeté** ce geste sur exactement cette forme (note
`anywhere-ne-coupe-pas-mieux-que-break-word`, 01.10, table de l'Audit-Probe) :
`anywhere` a aussitôt rendu « Qualifikatione / n zum Zeitpunkt », le défaut n°303
une deuxième fois. Le remède retenu fut le rembourrage. Poser `anywhere` ici
serait refaire une faute déjà payée.

⚠ `.linkbtn` porte `min-width:44px` sous 820 px : **la loi du pouce**. Un
`min-width:0` l'aurait désarmée. Ce n'est pas un chemin.

---

## ③ `.kwcol`, la matrice du trimestre — **PAS UN ÉCART**

Mesure : 573 px à 375, **526 px à 1440**, dans les six langues.

Le chemin relevé le dit : `div.matrix-scroll > table.matrix > thead > tr > th.kwcol`.

* `.matrix-scroll{overflow:auto}` (styles.js:749) et de nouveau à 3529 — **sans
  condition de largeur**. Vérifié au résolveur à 375 **et** à 1440.
* `.matrix .stick{position:sticky;left:0}` et `.sumcol{position:sticky;right:0}` :
  **une colonne ne se fige que dans un défileur**. C'est la signature du dessein.
* 13 semaines × `min-width:64px` + les deux colonnes bordières : la table **est**
  plus large que son cadre, par construction.

---

## ④ Les `th` de bilanz — **PAS UN ÉCART**

Mesure : 184 à 347 px, six langues, `sort_de_l_ecran: false`.

Le chemin nomme le cadre : `div.**table-scroll**.ts-karten > table.tbl.tbl-karten`.
`.table-scroll.ts-karten{overflow:auto}` (styles.js:5244), et sous 620 px
`overflow-x:auto` explicite (5253). Vérifié au résolveur aux deux largeurs.
Même famille que ③.

---

## ⑤ Le Wochenplan — **PAS UN ÉCART**, pour deux raisons distinctes

**L'en-tête du raster** (`.wm-kopfzeile .wm-dh .wm-d` / `.wm-n`, « jusqu'à
955 px à 375 »). Le résolveur rend, à 375 px :

```
.wm-grid   grid-template-columns = repeat(7,270px)      min-width = max-content
```

Sept colonnes de 270 px = **1890 px de piste dans un cadre de 375 px**, avec
`scroll-snap-align:start` sur chaque jour (styles.js:14785) : c'est un défileur
**un jour par glissement**, dessiné comme tel. Le septième jour tombe loin après
le bord droit, et c'est de là que vient le 955 px attribué à `span.wm-d` — dont
le texte, « Do », fait deux lettres et ne change pas d'une langue à l'autre.
Au bureau, `.wm-grid{min-width:1080px}` (595) et `1400px` pour `.wm-zeilen`
(14850) : le même dessein.

**Les coupures** (`em.wm-fn`, `b.bst-nm-rot`, `.wm-mat`) — relevées à 375 px.
Or à 375 px la règle gagnante pour `.wm-linien .wm-mat` rend
`white-space:normal`, `overflow-x:visible`, `text-overflow:clip` : **la boîte
renvoie à la ligne, elle ne coupe rien**. La coupure du mode compact n'existe
qu'au bureau, où la hauteur de carte est un **choix de densité** de la personne
(`--wm-karte-h` : 64, 122 ou 150 px), le mode normal montrant tout
(`.wm-mat{display:flex;flex-wrap:wrap}`, 2300). Et `em.wm-fn` porte en plus son
texte entier en `title` (`App.jsx:6744`).

> **Le point que la coordination peut vouloir rouvrir, et que je nomme plutôt que
> de le trancher seul** : faut-il qu'un plan de sept jours défile sur 1890 px au
> téléphone ? C'est une question de **dessein**, pas un défaut de feuille, et le
> raster vit dans `src/legacy/App.jsx` (O1). Je ne casse pas un défileur à
> glissement sans un mot de le propriétaire. Aucun routage n'est posé : je ne route pas
> un défaut auquel je ne crois pas.

---

## ⑥ `.jw-wert` — **PAS UN ÉCART** (décision vérifiée, pas supposée)

La décision du 22.10 (CONSIGNES §0 bis, point 8) autorise le sélecteur fermé à
couper une **donnée** *si la liste ouverte la montre entière*. Vérifié, les deux
moitiés :

* **La liste ouverte est plus large.** À 375 px, `.jw-blatt` passe
  `position:fixed; left:0; right:0` (styles.js:19421) : elle occupe **toute la
  largeur de l'écran**, là où le bouton fermé n'occupe que sa case de barre.
* **Et le texte entier y est attaché.** `JosanWahl.jsx:218` pose
  `title={o.text}` sur **chaque** ligne ouverte ; `:239` pose `title={text}` sur
  la valeur fermée.

La donnée est donc atteignable entière. `.jw-zeile-t` s'ellipse aussi, mais dans
un cadre plus large et avec son `title` : le recours existe.

---

## Ce qui a été rejoué

| Banc | Résultat |
|---|---|
| `sim5-o8-feuille-six-langues` (neuf) | **14/14** |
| `agenten-datumfeld`, `h3-telefon-474-reste`, `wortlaut-474-portrait`, `p3.coque` | **123/123** |
| `agenten-responsive-browser-defauts`, `bugs947/l02/S007-5-S007-6`, `lauf4/harmonie-planung` | **22/22** |
| `feuille-baut-sich.mjs` | `CSS OK — 1428014 caracteres, 21195 lignes`, code 0 |
| `gate-sweep.mjs` (moteur) | **673 portes, 4206 verts, 0 rouge** |

Aucun ancien vert perdu. Mon correctif ne touche **aucune** porte de repository,
et aucun des cinq fichiers modifiés en local par la fenêtre « Problème CPU
Supabase » (`josan-pose`, jamais approché).

Aucune dépendance ajoutée, aucun `src/diagnose/*.json` écrit à la main, aucun
plafond relevé, aucune garde affaiblie, aucun oracle ni snapshot régénéré.
