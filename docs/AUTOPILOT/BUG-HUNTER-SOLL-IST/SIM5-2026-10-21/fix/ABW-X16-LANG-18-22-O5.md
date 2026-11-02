# ABW-X16-LANG-18 / -22, part « vers O5 » — verdict et routage, aucun fichier source touché

**Ligne** O5 (LN, projets, chiffres) · **branche** `sim5/korrektur-o5` ·
**22.10.2026** · **base** `origin/sim5/kampagne`

## Ce qui m'était adressé

`ROUTAGE.jsonl` d'`origin/sim5/korrektur-o6`, une ligne `"vers":"O5"`, et c'est
la seule de toute la campagne qui me nomme : j'ai relu les `ROUTAGE.jsonl` de
`korrektur-o4` et `korrektur-o7`, aucune de leurs entrées propres ne va vers
O5 (elles vont toutes vers O1).

O6 écrivait : « L'écran bilanz et les chiffres sont du côté de O5 (statistik) ;
si le tableau vit dans App.jsx, c'est O1. La coordination tranche : je n'ai pas
lu ce composant. » C'était une **question**, et la réponse demandait de lire le
composant. Je l'ai lu.

## Verdict : hors de mon périmètre, et la cause est dans la feuille

**Où vit le tableau.** `src/legacy/App.jsx:5755` rend `<Bilanz …/>` pour
`view==="bilanz"`, et rien d'autre. Le tableau mesuré est sa section 03,
**`src/legacy/App.jsx:12394-12398`**, où les deux ancres du relevé figurent mot
pour mot, la classe `.r` sur « Einsätze » comprise. `App.jsx` est à **O1 seul**.

**Aucun de mes modules n'est en cause.** Mes quatre tables en cartes —
`projekte/components/ProjekteBereich.jsx:939`,
`statistik/components/StatistikBereich.jsx:1899`,
`statistik/components/WirtschaftCockpit.jsx:418` et `:708` — ne portent pas le
couple « Mitarbeiter » / « Einsätze ».

**Et il n'y a rien à corriger dans `App.jsx` non plus.** Le brief me demandait
d'appliquer le repli en cartes `ts-karten` / `tbl-karten` + `data-lbl`, comme
O4 l'avait fait la veille pour la Dokumentation (`fix/ABW-X16-LANG-16.md`, ligne
O4). Chez O4 le tableau n'avait **aucun** repli : c'est ce qui le faisait
glisser hors de l'écran. Ici, le repli est **déjà posé en entier** — cadre
`table-scroll ts-karten`, table `tbl tbl-karten`, et les quatre cellules du
corps portent leur `data-lbl`. Le geste demandé est déjà fait.

La cause de ce que l'instrument a relevé est donc **dans `src/styles.js`**, et
`src/styles.js` n'est pas à moi : il est à **O8** depuis la décision 6 du 22.10
au matin (`CONSIGNES-SIM5.md` §0 bis), après avoir été à O1 depuis le 21.10 à
21 h 20 (`PERIMETRES-SIM5.md:103`).

## La cause, résolue hors ligne

Preuves : `evidence/ABW-X16-LANG-18-22-O5/kaskade-375-1440.json` et
`lecture.md`, produites par `kaskade-thead-karten.mjs` — le résolveur de
cascade de la maison (`src/__tests__/_kaskade.js`) sur la feuille réelle.
Aucune dépendance ajoutée.

À 375 px, le `thead` de cette table est **l'en-tête masqué façon lecteur
d'écran** : `position:absolute`, `width:1px`, `height:1px`, `overflow:hidden`,
`clip-path:inset(50%)` **et** `clip:rect(0 0 0 0)` — `src/styles.js:5255` et
`:5333`, tous deux sous `@media(max-width:620px)`. C'est la contrepartie du
repli en cartes : l'en-tête de colonne devient l'étiquette de chaque cellule.

Les deux `th` relevés sont ses **enfants**. Ils gagnent `position:sticky`
(`.table-scroll thead th`) — **ni `absolute` ni `fixed`**, donc le filtre de la
mesure les compte « dans le flux » — et **aucune règle ne leur donne de
largeur** : ils se posent dans la boîte de 1 px de leur `thead`, et leur bord
droit la dépasse de toute la largeur de leur texte. L'ordre des deux chiffres
d'O6 est celui des colonnes : 184 px pour « Mitarbeiter », le premier `th`,
347 px pour « Einsätze », le troisième.

Rien n'est peint : le `thead` est `overflow:hidden` et clippé deux fois. **La
mesure le dit elle-même** — `sort_de_l_ecran: false` pour les deux ancres, et
aucune ancre `ts-karten` parmi les écarts de 1440 px (`-20` / `-24`), là où le
résolveur ne trouve plus aucune de ces règles sur le `thead`.

## Pourquoi ce n'est pas pour autant un relevé à jeter

La maison a déjà jugé **ce fait exact**, et elle l'a écrit dans la feuille,
`src/styles.js:8089-8093` :

> « L'ENTETE MASQUE GARDE SA LARGEUR NATURELLE. Le thead est clippe (clip-path)
> donc invisible ; mais s'il herite de la largeur de 1 px de son cadre, chaque
> th se declare TRONQUE aux instruments qui comparent scrollWidth et
> clientWidth (sonde a9-r01, colonne Auszahlung). Une largeur max-content le
> rend a nouveau mesurable — et toujours invisible. »

Et elle l'a fermé, pour le tableau de paie seulement
(`src/styles.js:8094-8096`) :

```css
@media(max-width:620px){
 .tbl.tbl-karten.lohn-tbl thead th{display:block;width:max-content;max-width:none;
  white-space:nowrap;overflow:visible}
```

Le résolveur confirme que ce complément n'existe que pour `.lohn-tbl` : à
375 px ce `th`-là gagne `width:max-content`, celui de `bilanz` ne gagne aucune
largeur.

Donc : **pas un texte qui déborde à l'œil**, mais un faux rouge que la maison
a déjà choisi de faire taire ailleurs. Un faux rouge laissé en circulation se
relit plus tard comme un vrai.

## Ce que je recommande à la ligne qui tient la feuille

Généraliser le complément de `.lohn-tbl` à **toute** `.tbl.tbl-karten thead th`
— une règle, la famille entière fermée d'un geste. Toute `.tbl.tbl-karten` qui
n'est pas `.lohn-tbl` est dans ce cas, **y compris mes quatre tables**, que
cette mesure-ci n'a pas visitées : elles produiront le même faux rouge dès
qu'un instrument passera sur `projekte`, `statistik` ou `wirtschaft`.

À vérifier par celui qui pose le geste, et je ne peux pas le vérifier d'ici :
que `width:max-content` sur un `th` masqué ne rouvre aucun axe de défilement
sur `.table-scroll.ts-karten`. Le `thead` reste `overflow:hidden`, mais cela se
relit **à l'écran**.

## Ce que j'ai écrit, et ce que je n'ai pas écrit

**Aucun fichier source n'est touché.** Pas de test rouge committé non plus : la
correction n'est pas la mienne, et un rouge laissé sur ma branche serait un
rouge que la coordination hérite — l'interdit du §9 vaut dans les deux sens.
La reproduction est un script d'évidence, re-jouable :
`node docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/ABW-X16-LANG-18-22-O5/kaskade-thead-karten.mjs`.

| Sortie | Fichier |
|---|---|
| cascade résolue, 375 px et 1440 px | `evidence/ABW-X16-LANG-18-22-O5/kaskade-375-1440.json` |
| la lecture, pas à pas | `evidence/ABW-X16-LANG-18-22-O5/lecture.md` |
| voisins de mon domaine, après la fusion de `sim5/kampagne` | `evidence/ABW-X16-LANG-18-22-O5/fix/vert-voisins.txt` — 16 fichiers, 291 verts |
| routage | `ROUTAGE.jsonl`, une ligne `"de":"O5"`, `"vers":"O8"` |

**Gate Sweep :** aucune porte touchée, aucun fichier source modifié — il n'y a
rien à rejouer de ce côté.

**Niveau de preuve de cette pièce : `STATIC`.** Le résolveur dit quelle règle
gagne, jamais la largeur d'un glyphe. La preuve d'écran reste celle d'O6
(`ist/formes-X16.json`, `evidence/s5-formes-base-brut.json`,
`BROWSER_STAGING`), et la relecture à l'écran après correction revient à la
ligne de mesure.

## Doublon à connaître

O4 a routé la même part vers O1 (`korrektur-o4`, `ROUTAGE.jsonl`, ligne
`ABW-X16-LANG-18/20/22/24`), en nommant `App.jsx` et `styles.js` ensemble sans
séparer les deux. Cette ligne-ci tranche le point qu'O4 laissait ouvert :
**`App.jsx` n'a rien à faire**, le geste est entièrement dans la feuille.
