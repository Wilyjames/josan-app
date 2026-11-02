# ABW-X16-LANG-21/25, volet `.datum-anzeige` — le champ était calibré sur le **deuxième** plus long de ses trois contenus

O1, « la coque ». **Je me suis arrêté avant de changer la valeur, et c'est le
cœur de cette fiche.**

## 1. La maison avait nommé ce trou elle-même

Dernière phrase de sa note du 12.10, juste au-dessus de `.datum-feld` :

> **RESTE À MESURER : le champ REMPLI dit « Fr., 04.09.2026 » (quinze
> signes) — plus long encore que l'invitation ; M3 ne l'a pas mesuré
> rempli.**

Le plancher `min(100%,calc(14ch + 52px))` a été calibré sur l'**invitation
allemande** — douze signes, en italique. **O6 a maintenant mesuré le champ
dans les six langues** (ABW-X16-LANG-21/25), et ce qui reste coupé est
exactement le contenu que M3 n'avait pas mesuré.

## 2. L'arithmétique, calculée et non devinée

Je n'ai **pas** mesuré de pixels — aucun navigateur, aucun compte staging.
J'ai mesuré **le contenu**, avec le format exact du composant
(`DatumFeld.jsx:79-80`) et les six locales de la maison (`i18n.js:3427`) :

| contenu | le plus long des six | signes |
|---|---|---|
| date **remplie** | `pl` — « niedz., 13.09.2026 » | **18** (dont dix chiffres, que `tabular-nums` rend à exactement 1ch) |
| **invitation** | `fr` — « Choisir une date » | **16**, et en **italique** |

Le **seul** point que la maison ait mesuré au pixel donne le rapport de
l'italique : **douze signes ont demandé 14ch**, soit 14/12. Appliqué à
seize : **18,67 → dix-neuf**. La date remplie, elle, tient sous dix-neuf.
Les **52 px** ne s'inventent pas davantage : ce sont les retraits du calque
(`left:12px` + `right:40px`), lus sur `.datum-anzeige`.

**Le besoin est donc de 19 signes. Le plancher en offre 14.**

## 3. Pourquoi je n'ai PAS posé le 19ch

J'ai posé `19ch`. Mon banc est passé au vert — **et
`src/__tests__/lauf4/harmonie-planung.test.js` est devenu ROUGE** : il
épingle `min(100%,calc(14ch + 52px))` **mot pour mot**, à quatre largeurs et
dans les deux thèmes, comme **preuve** de la décision du 12.10 (« le
calibrage du champ passe de 11ch à 14ch, et par la MÊME règle »).

**J'ai remis 14ch. Il est vert (5/5).** Trois raisons, et aucune n'est la
paresse :

1. **Sa preuve est une mesure au pixel**, à quatre largeurs et dans deux
   thèmes. Je ne peux pas la refaire. **Défaire une mesure qu'on ne peut pas
   reprendre n'est pas une correction.**
2. **Mon 19ch repose sur un rapport extrapolé d'UN SEUL point mesuré.** La
   maison, elle, avait mesuré. **Un calcul ne renverse pas une mesure.**
3. **`src/__tests__/lauf4/` n'est pas mon périmètre**, et §9 ordonne de
   **router** une cause hors périmètre au lieu de la corriger sur place.

C'est le même arrêt que celui du chantier Doppelbelegung, et pour la même
raison : *mesurer d'abord, et s'arrêter si le code raconte un autre
découpage.*

## 4. Ce que je livre quand même, et qui manquait au dépôt

`src/__tests__/sim5-x16-lang-21-25-das-datumfeld-ist-auf-seinen-laengsten-inhalt-kalibriert.test.js`
— **9/9**, et il **n'épingle pas le calibre, ni 14 ni 19**.

Il garde **l'arithmétique**, que rien ne consignait : les trois contenus du
champ, leurs longueurs dans les six langues, le fait que l'invitation est en
italique, et que le second terme du plancher **est** la somme des retraits du
calque — pas un nombre libre. **Il restera vert quelle que soit la réponse.**

> Ce qui serait faux, c'est de le laisser **rouge** pour marquer un
> désaccord, ou de le rendre **vert en baissant le besoin**.

**Et un bug de mon propre banc, trouvé en le jouant** : `styles.js` est un
gabarit, et une règle comme `.datum-feld.leer .datum-anzeige{color:…;font-style:italic}`
porte une interpolation. Une fenêtre `[^}]*` s'arrête à l'accolade de
l'interpolation et **manque la moitié de la règle** — `font-style:italic`
tombait hors de la fenêtre. Les interpolations sont désormais neutralisées
avant toute lecture.

## 5. La question routée

`ABW-X16-LANG-21-25-DATUMFELD` → coordination. **Il faut quelqu'un qui puisse
mesurer au pixel** : si 19ch (ou la valeur qu'une vraie mesure donne) est
retenu, c'est `styles.js:5046` **et** le littéral de
`lauf4/harmonie-planung.test.js` qui changent **ensemble**, par la même
décision. Ni l'un sans l'autre.

`min(100%, …)` est conservé dans tous les cas : la boîte ne dépasse jamais son
parent, donc élargir le second terme ne peut pas sortir une rangée de
l'écran — **la maison le dit déjà dans sa note**.
