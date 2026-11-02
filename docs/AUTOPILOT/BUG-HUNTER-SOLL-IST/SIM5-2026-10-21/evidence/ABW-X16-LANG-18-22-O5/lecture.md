# ABW-X16-LANG-18 / -22, part « vers O5 » — ce que j'ai reproduit

**Ligne** O5 (LN, projets, chiffres) · **branche** `sim5/korrektur-o5` · **22.10.2026**

## Ce que le routage me donnait

`ROUTAGE.jsonl` d'`origin/sim5/korrektur-o6`, ligne `"vers":"O5"` :

> `div.table-scroll.ts-karten>table.tbl.tbl-karten>thead>tr>th` (« Mitarbeiter »)
> et `>th.r` (« Einsätze »), écran `bilanz`, six langues.
> « L'écran bilanz et les chiffres sont du côté de O5 (statistik) ; si le
> tableau vit dans App.jsx, c'est O1. La coordination tranche : je n'ai pas lu
> ce composant. »

O6 posait donc une question, pas un verdict. Voici la réponse, lue.

## 1. Où vit ce tableau — et il n'est pas à moi

`src/legacy/App.jsx:5755` : `view==="bilanz"` rend `<Bilanz …/>`, et rien
d'autre. Le tableau mesuré est la section 03 de ce composant,
**`src/legacy/App.jsx:12394-12398`** :

```jsx
<div className="table-scroll ts-karten"><table className="tbl tbl-karten">
<thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Funktionen")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th></tr></thead>
```

Les deux ancres du relevé y sont mot pour mot, la classe `.r` sur « Einsätze »
comprise. `src/legacy/App.jsx` est à **O1 seul**.

**Aucun de mes cinq modules ne rend ce tableau.** J'ai relu les quatre tables
en cartes de mon périmètre : `projekte/components/ProjekteBereich.jsx:939`
(Zeitraum / Schichten / Stunden / Verbraucht),
`statistik/components/StatistikBereich.jsx:1899` (Kostenposten / Betrag / …),
`statistik/components/WirtschaftCockpit.jsx:418` et `:708`. Aucune ne porte le
couple « Mitarbeiter » / « Einsätze ».

## 2. Ce que l'instrument a vu — le mécanisme, résolu hors ligne

Sortie : `kaskade-375-1440.json`, produite par `kaskade-thead-karten.mjs`
(résolveur de cascade de la maison, `src/__tests__/_kaskade.js`, sur la feuille
réelle `src/styles.js` ; aucune dépendance ajoutée).

**À 375 px**, sur la chaîne `div.table-scroll.ts-karten > table.tbl.tbl-karten > thead` :

| propriété | valeur gagnante | par la règle |
|---|---|---|
| `position` | `absolute` | `.tbl.tbl-karten thead` |
| `width` / `height` | `1px` / `1px` | `.tbl.tbl-karten thead` |
| `overflow-x` / `overflow-y` | `hidden` | `.tbl.tbl-karten thead` |
| `clip-path` | `inset(50%)` | `.tbl.tbl-karten thead` |
| `clip` | `rect(0 0 0 0)` | `.tbl.tbl-karten thead` |

C'est **l'en-tête masqué façon lecteur d'écran** de la maison
(`src/styles.js:5255` et `:5333`, tous deux sous `@media(max-width:620px)`) :
sous 620 px la table devient des cartes, et l'en-tête de colonne devient
l'étiquette `data-lbl` de chaque cellule. Les quatre `td` de ce tableau portent
bien leur `data-lbl` (`App.jsx:12397-12398`).

Les deux `th` relevés sont les **enfants** de ce `thead` :

| propriété | valeur gagnante | par la règle |
|---|---|---|
| `position` | `sticky` | `.table-scroll thead th` |
| `width` | *(aucune règle)* | — |

Ils ne sont donc **ni `absolute` ni `fixed`** — le filtre de la mesure les
laisse passer comme « dans le flux » — et, faute de largeur propre, ils se
posent dans la boîte de **1 px** de leur `thead`. Leur bord droit naturel
dépasse donc ce 1 px de toute leur largeur de texte, et l'ordre des deux
chiffres d'O6 est celui des colonnes : **184 px** pour « Mitarbeiter », qui est
le **premier** `th`, et **347 px** pour « Einsätze », qui est le **troisième**
et dont le bord droit arrive après « Mitarbeiter » et « Funktionen ». Je
n'affirme pas les pixels — le résolveur ne mesure aucun glyphe ; j'affirme le
mécanisme qui les produit et leur ordre.

Rien n'est peint : le `thead` est `overflow:hidden` **et** clippé deux fois
(`clip-path`, `clip`). La mesure le dit elle-même — `sort_de_l_ecran: false`
pour les deux ancres, et aucune ancre `ts-karten` n'apparaît dans les écarts de
1440 px (`-20` / `-24`), là où le `thead` redevient un en-tête ordinaire
(à 1440 px le résolveur ne lui trouve plus aucune de ces règles).

## 3. La maison a déjà jugé ce fait, et l'a écrit

`src/styles.js:8089-8093`, en toutes lettres :

> « L'ENTETE MASQUE GARDE SA LARGEUR NATURELLE. Le thead est clippe (clip-path)
> donc invisible ; mais s'il herite de la largeur de 1 px de son cadre, chaque
> th se declare TRONQUE aux instruments qui comparent scrollWidth et
> clientWidth (sonde a9-r01, colonne Auszahlung). Une largeur max-content le
> rend a nouveau mesurable — et toujours invisible. »

Et le geste qui suit (`src/styles.js:8094-8096`) :

```css
@media(max-width:620px){
 .tbl.tbl-karten.lohn-tbl thead th{display:block;width:max-content;max-width:none;
  white-space:nowrap;overflow:visible}
```

Le résolveur confirme que ce complément n'existe **que** pour `lohn-tbl` : à
375 px ce `th`-là gagne `width: max-content`, celui de `bilanz` ne gagne aucune
largeur.

## 4. Ma lecture, et ce qu'elle laisse à décider

**Ce n'est pas un texte qui déborde à l'œil d'un utilisateur** : le relevé
mesure une boîte clippée deux fois, et il le dit lui-même en écrivant
`sort_de_l_ecran: false`. Mais **ce n'est pas non plus un relevé à jeter** : la
maison a tranché le même fait il y a peu, et elle l'a tranché en rendant sa
largeur à l'en-tête masqué, précisément pour que les instruments cessent de
mentir. Un faux rouge qu'on laisse circuler se relit plus tard comme un vrai.

Le geste est **une règle de `src/styles.js`**, pas une ligne de JSX : le
balisage du tableau est déjà complet (`ts-karten`, `tbl-karten`, `data-lbl` sur
chaque cellule). Il ne reste rien à corriger dans `App.jsx`.

Et il ne concerne pas que `bilanz` : **toute** `.tbl.tbl-karten` qui n'est pas
`lohn-tbl` est dans ce cas, dont mes quatre tables ci-dessus. Généraliser le
complément de `lohn-tbl` à `.tbl.tbl-karten thead th` ferme la famille entière
d'un seul geste, le mien compris.

## Ce que cette preuve ne prouve pas

Le résolveur dit **quelle règle gagne**, jamais la largeur d'un glyphe ni si un
texte tient dans sa boîte. Le niveau de cette pièce est `STATIC`. La preuve
d'écran reste celle d'O6 (`ist/formes-X16.json`,
`evidence/s5-formes-base-brut.json`, niveau `BROWSER_STAGING`), et la relecture
à l'écran après correction revient à la ligne de mesure.
