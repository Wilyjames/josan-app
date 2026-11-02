# ABW-X16-LANG-18/22 (`.aufg-filter`) — **ce n'est pas un écart**, et le vrai manque est ailleurs

O1, « la coque ». `src/styles.js` m'est attribué ; **je n'y ai rien changé, et
c'est le verdict.**

## 1. Ce que la mesure a vu

O7 (`evidence/ABW-X16-LANG-O7/kaskade-375-1440.json`) : sous 430 px, les
**quatre derniers** des six filtres des Aufgaben dépassent, et leurs
dépassements se suivent exactement — **105, 134, 203, 416 px**. Même forme
dans **les six langues, allemand compris** : ce n'est donc pas une affaire de
traduction.

## 2. Pourquoi ce n'est pas un écart : un défileur fait exactement cela

La feuille l'énonce **deux fois**, et O7 l'avait lu correctement :

* **`styles.js:12252`**, en tête du bloc : « SOUS 430 px : UNE COLONNE,
  l'en-tête colle, **les actions au pouce** ». Puis
  `.aufg-filter{overflow-x:auto;flex-wrap:nowrap;padding-bottom:…;scrollbar-width:thin}`
  et `flex:none` sur les puces. **Un défileur horizontal, délibéré**, avec sa
  barre fine et son retrait du bas pour qu'on le voie.
* **`styles.js:2908-2910`** (Wortlaut 270 ①), qui en fait **le motif de la
  maison** : « Sous 430 px la rangée **défile dans son cadre, comme les
  filtres des Aufgaben (`.aufg-filter`)** ».

**Le contenu d'un défileur est plus large que son cadre : c'est le mécanisme,
pas le défaut.** La mesure compare une largeur de contenu à une largeur de
fenêtre, ce qui, pour un défileur, ne dit rien. Les quatre « dépassements »
croissants (105 → 416) sont la signature même d'une rangée qui défile : chaque
puce suivante est plus loin que la précédente.

> **Un faux positif retiré de la liste vaut autant qu'un écart corrigé.**
> « Recouvrir une règle n'est pas la corriger » — et corriger une règle qui
> n'a pas tort est pire : c'est défaire une décision mesurée.

O7 ne l'a pas recouvert depuis son module, et il avait raison : « ce serait
contourner une garde, pas la corriger ». Je ne le recouvre pas depuis la
feuille non plus.

## 3. MAIS le motif de la maison a DEUX moitiés, et il n'en a qu'une

La phrase du `:2910` ne s'arrête pas au défilement :

> « … la rangée défile dans son cadre, comme les filtres des Aufgaben
> (`.aufg-filter`), **et l'écran ramène l'onglet ouvert au milieu**
> (`LnManagementView`, `reiterRef`). »

Le précédent porte donc **deux** choses : le défileur **et** la mise au
centre de l'élément actif. Vérifié à la source :

| | défileur | ramène l'actif au centre |
|---|---|---|
| `LnManagementView.jsx` | oui | **oui** — `reiterRef` (l. 133, 135, 1171) |
| `AufgabePanel.jsx:509` | oui | **non** — `<nav className="aufg-filter">`, **aucun ref** |

**Conséquence réelle, et elle est petite mais vraie** : à 375 px, si le filtre
actif est l'une des dernières puces, la rangée s'ouvre sur les premières — le
lecteur voit une barre qui **a l'air** de ne rien filtrer, et doit la faire
défiler pour découvrir lequel est allumé. L'état actif existe
(`.chip-pick.on`, `styles.js:1990`) mais il est **hors du cadre**.

**Ce n'est pas un écart de mise en page : c'est la moitié manquante d'un
motif.** Et ce n'est pas dans la feuille — c'est dans
`src/modules/todo/components/AufgabePanel.jsx`, **qui n'est pas mon
périmètre**.

## 4. Verdict et routage

* **`ABW-X16-LANG-18/22`, volet `.aufg-filter` : PAS UN ÉCART.** Aucune ligne
  changée dans `src/styles.js`. La forme est délibérée, énoncée deux fois par
  la feuille, et la mesure a pris le mécanisme pour le symptôme.
* **`ABW-AUFG-FILTER-ACTIF-HORS-CADRE` : routé à O7** (son module), avec les
  lignes exactes du précédent à copier. Je ne le corrige pas chez lui — §9.

Aucun banc ajouté : la feuille porte déjà, en toutes lettres et à deux
endroits, la raison de cette forme. Un banc de plus ne dirait rien que ces
deux commentaires ne disent mieux, et épinglerait des lignes qui peuvent
bouger.
