# Verbrauchsart du Material, redessin de la clause 311

Composant : `src/modules/material/components/MaterialVerbrauchsart.jsx`, la cellule de la colonne « Gruppe » du tableau du Lager (vue Material). Bloc `REDESIGN-311 · VERBRAUCHSART` en fin de `src/styles.js`. Mesuré au moteur (puppeteer) le 01.10.2026 sur la démonstration (`?dev=dispo`, vue Material, 36 articles), page rechargée à chaque largeur, deux mesures concordantes. Les chiffres portent sur les 36 cellules à la fois. Masque de la maison et de la fenêtre avant chaque cliché.

## Ce que les chiffres disent

| Mesure (36 cellules) | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Pastilles « zählt als dauerhaft » fendues en deux moitiés d'ovale | 36 sur 36 | 0 | 1440 |
| Sélecteurs sous 44 px | 36 (34 px) | 0 | 1440 |
| Sélecteurs sous 44 px | 36 (35 px) | 0 | 375 |
| Libellé du sélecteur | rogné, « Nicht angegebe » | entier | 1440 (sur les clichés) |
| Indice de catégorie écrit dans la colonne | 2 paragraphes de 4 lignes | 0 (derrière une ⓘ) | 1440 et 375 |
| Largeur de la cellule | 139 px | 183 px | 1440 |
| Largeur de la cellule | 499 px | 193 px | 375 |
| Ancres `data-anker` | 108 | 108 | 1440 et 375 |

La ligne « aides permanentes » du relevé dit 37 avant et 35 après : les 35 sont les cellules elles-mêmes (elles portent la classe `fns` de l'hôte), les deux de moins sont les deux indices « Die Kategorie sagt „Verbrauchsmaterial“ … » passés derrière la ⓘ.

## Les changements

**La pastille fendue (faute 1 de l'étalon).** « ZÄHLT ALS DAUERHAFT » passait à la ligne au milieu de la pilule, et chaque moitié recevait la moitié de l'ovale. La pastille passe en `inline-block` sans retour à la ligne, ciblée dans la cellule et jamais sur la classe partagée `.wchip`.

**Le choix rogné.** Le sélecteur gardait la largeur de sa colonne et coupait son propre libellé. La cellule devient une petite pile (le choix à sa largeur naturelle, puis sa pastille d'état sur sa ligne) et le choix atteint 44 px.

**L'indice.** La phrase qui nomme la catégorie (« die Verbrauchsart ist trotzdem nicht angegeben ») vit derrière une ⓘ à côté de la pastille, `title` et `aria-label`, atteignable au clavier.

## Défauts de l'hôte constatés, rapportés et non corrigés (src/legacy/App.jsx, interdit)

1. **Au téléphone, la cellule est invisible.** Le tableau du Lager défile de côté dans son cadre, et sa première colonne (le nom de l'article) est collante à gauche (`.table-scroll .tbl td.b:first-child{position:sticky;left:0}`) ; à 375 px elle occupe toute la largeur du cadre, si bien qu'en faisant défiler on ne voit jamais la colonne Gruppe ni la Verbrauchsart : elles passent sous le nom. Les clichés 375 montrent donc la colonne des articles et pas la cellule ; les chiffres de 375 viennent du DOM. Ligne d'hôte, par son texte : `<MaterialVerbrauchsart artikel={a} lesen={!kannMaterial}` dans `MaterialView`.
2. **Le double défilement (faute 6).** Le même cadre `.table-scroll` est borné à 62 vh (70 vh au téléphone) et défile en hauteur à l'intérieur de la page qui défile déjà.

Captures : `avant/` et `apres/`, `verbrauchsart_<largeur>_<thème>.png`, 1440 et 375, clair et sombre.
