# ABW-X16-LANG-16/17, volet `.kf-lt-akt .dz-leiste` — **rien ne manque**, et l'indice d'O4 disait l'inverse de ce qu'il croyait

O1, « la coque ». Aucune ligne changée. Deux findings rendus à O4.

## 1. Le volet routé

O4 (`ROUTAGE` L55, l. 17) : « actions qui **DISPARAISSENT** » — les barres
`.kf-lt-akt .dz-leiste` de `DatencenterView.jsx:478`, `:492`, `:561`.

## 2. Vérifié à la source : le repli est là, et le module le dit lui-même

Les trois barres portent **les deux classes** :
`<div className="kf-lt-akt dz-leiste no-print">`. Et le commentaire du module,
deux lignes au-dessus (`DatencenterView.jsx:477`), dit **exactement** où vit
le repli :

> « Elles passent par une seule classe (`.dz-leiste`) : même cadence,
> gouttière de l'échelle, et au pouce des boutons qui se répartissent la
> ligne au lieu de se serrer. **`.kf-lt-akt` porte déjà le repli.** »

Et c'est vrai :

| règle | ce qu'elle apporte |
|---|---|
| `styles.js:3043` — `.kf-lt-akt{display:flex;align-items:center;gap:8px;flex-wrap:wrap}` | **le `display:flex` ET le repli** |
| `styles.js:6608` — `.dz-leiste{margin-top;gap}` | la cadence et la gouttière, **rien d'autre, délibérément** |
| `styles.js:6609` — `.dz-leiste>.btn-ghost.sm{white-space:nowrap}` | un bouton ne se coupe pas au milieu d'un mot |
| `styles.js:6621` — `@media(max-width:620px){.dz-leiste>.btn-ghost.sm{flex:1 1 auto;justify-content:center}}` | **au pouce, les boutons se répartissent la ligne** |

**C'est un responsive complet et délibéré**, et le module en a écrit l'intention.

**Et rien ne les cache** : la seule règle `display:none` qui touche
`.no-print` est dans `@media print` (`styles.js:895-896`) — l'impression, pas
une largeur. Aucun `display:none` ne vise `.dz-leiste`, `.kf-lt-akt`,
`.btn-ghost` ni `.linkbtn` à une largeur quelconque (vérifié par balayage de
la feuille).

**Verdict : ni la feuille ni le gabarit ne manquent de quoi que ce soit.** Si
des actions manquent encore à 375 px sur ces trois barres, la preuve doit dire
**quelle ancre** et **dans quelles conditions** — parce que les trois barres
citées sont, elles, complètes. Ce n'est pas un refus : c'est une demande de
détail sur la mesure, et je ne peux pas la refaire (aucun navigateur).

## 3. L'indice d'O4 disait l'inverse de ce qu'il croyait — et c'est une bonne nouvelle

O4 a écrit, pour m'épargner la recherche :

> « la correction en ligne EXISTE DÉJÀ à un fichier de là,
> `DokumentWaehler.jsx:73` — `<div className="kf-lt-akt" style={{flexWrap:"wrap", gap:6}}>`.
> Une barre `.kf-lt-akt` a donc reçu son `flex-wrap` À LA MAIN, tandis que
> `.dz-leiste` ne l'a pas : ça dit ce que la règle devrait faire. »

**Sa conclusion était juste, sa prémisse non.** `.kf-lt-akt` porte
`flex-wrap:wrap` **dans la feuille depuis `styles.js:3043`**. Donc :

* le `flexWrap:"wrap"` en ligne **ne dit rien de neuf** : il **duplique** la
  règle, mot pour mot ;
* ce n'est pas « ce que la règle devrait faire », c'est **ce qu'elle fait
  déjà** ;
* et il n'y a **pas** d'asymétrie `.kf-lt-akt` / `.dz-leiste` sur le repli :
  les deux l'ont, puisque les barres portent les deux classes.

**Conséquence pratique** : ce `flexWrap` est un recouvrement **mort**,
retirable **maintenant**, sans attendre aucune correction de la feuille. Seul
le `gap: 6` fait encore quelque chose — il resserre la gouttière de 8 px à
6 px, et c'est un choix à garder ou à énoncer. `datencenter` est le module
d'O4 : **routé, pas touché** (§9).

## 4. Pourquoi ce verdict compte autant qu'une correction

Deux causes de la famille X16-LANG « responsive » viennent de sortir de la
liste **par lecture de source** — `.aufg-filter` (un défileur voulu, énoncé
deux fois par la feuille) et celle-ci (un repli déjà posé, énoncé par le
module). Dans les deux cas, « corriger » aurait voulu dire **défaire une
décision mesurée** et poser une règle par-dessus une règle qui n'a pas tort.

> La famille « responsive » n'est pas un sac de dix défauts : c'est une liste
> de dix **mesures**, dont certaines ont pris le mécanisme pour le symptôme.
> Chacune se juge sur ce que la feuille et le module **disent déjà**, avant
> d'écrire une ligne.
