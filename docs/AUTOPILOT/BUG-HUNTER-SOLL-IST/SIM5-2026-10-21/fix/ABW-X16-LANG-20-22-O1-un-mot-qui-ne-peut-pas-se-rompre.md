# ABW-X16-LANG-20/22 (datencenter, **polonais seul**) — un mot qui ne peut pas se rompre déborde sa cellule

O1, « la coque ». Une ligne remplacée dans `src/styles.js`, plus le **dernier
verdict « pas un écart »** de la famille.

## 1. Le détail qui dit tout : 1440 px **comme** 375 px

O4 a mesuré : `[datencenter.dokument.*]>td.no-print>div.kf-lt-akt>button.linkbtn`
et `[datencenter.fiche.oeffnen]` débordent de **16 à 18 px**, **en polonais
seulement**, et **aux deux largeurs — 1440 px et 375 px**.

> Ce n'est donc **pas** une affaire d'étroitesse. C'est une **cellule plus
> courte qu'un MOT**, à n'importe quelle largeur. Tout le reste de cette
> famille se mesurait à 375 px ; celle-ci se mesure partout, et c'est la
> signature d'un autre défaut.

## 2. Ce qui manque n'est pas le repli — il est déjà là

`.kf-lt-akt` porte `flex-wrap:wrap` (`styles.js:3043`), donc la barre
**renvoie ses boutons à la ligne**. Mais **un repli passe à la ligne ENTRE
deux boutons** ; il ne fait rien pour un bouton dont **le mot** est plus large
que la cellule.

Et `.linkbtn` est le bouton-lien de la maison :
`background:none; border:none; padding:0`. **Sa boîte EST son texte.** Un mot
polonais plus long que la cellule n'a donc **nulle part où aller**.

## 3. Le remède est celui de la maison, pour ce cas exact

Sa note du 01.10 sur `.drow .grow` nomme le cas **et** la cure :

> « … et `overflow-wrap`, qui tient la promesse du 04.09 pour **la chaîne sans
> espace**, qui était son vrai cas. »

C'est notre cas, mot pour mot, et la règle existe **déjà** dans cette feuille
pour lui. `.linkbtn` la reçoit.

**Et elle est inerte quand le mot tient** : `overflow-wrap:break-word` n'agit
qu'à l'endroit où il y aurait **débordement**. Il ne resserre rien, ne pose
aucune largeur, ne change aucun rendu qui va bien. C'est précisément ce qui
permet de le poser sur une classe employée **98 fois** sans rien casser
ailleurs — et ce que les voisins vérifient.

Un seul hunk, `@@ -139 +139 @@`. **21 274 lignes avant et après.**

## 4. `.dc-zahl` ne le reçoit PAS, délibérément

O4 la cite dans la même mesure. Elle porte un **nombre** :
`display:inline-block; min-width:1.6em; font-variant-numeric:tabular-nums;
text-align:center`.

> **Rompre un nombre est pire que de le laisser dépasser** : « 12 » coupé en
> « 1 / 2 » se lit comme **deux** nombres.

Si son débordement est réel, la cause est dans son **contenant**, pas en elle
— et il faut l'ancre exacte pour le dire. **Routé.** Le banc l'épingle, pour
que personne ne « corrige » un nombre en le cassant.

## 5. Le dernier verdict : `th.kwcol` et les `th` de bilanz — **pas un écart**

O4 (L34) : les en-têtes de la matrice du trimestre sortent de leur cadre
« jusqu'à **573 px à 375 px** ET **526 px à 1440 px** », et les `th` de bilanz
de 184 à 347 px.

**526 px de débordement à 1440 px** : la matrice fait donc près de 2 000 px de
large. Aucune largeur d'écran ne la contient — et **c'est exactement pour cela
que la maison l'a mise dans un défileur** :

* `styles.js:749` — `.matrix-scroll{overflow:auto}`, puis `:1790` et `:2038`
  pour l'étroit ;
* `styles.js:434` — `.table-scroll{overflow:auto}` pour bilanz, et
  `:2038` l'inclut dans le même traitement.

**Le contenu d'un défileur est plus large que son cadre : c'est le mécanisme.**
Et j'avais déjà établi, en répondant à L55, que le défileur est **le bon**
mécanisme ici : une matrice KW × salarié est une grille à **deux dimensions**,
que le motif en cartes détruirait. **Rien à changer.**

## 6. Les gardes

Mon banc : **8/8**, rouge d'abord **2 sur 8**. Voisins joués un par un : tous
les bancs citant `linkbtn`, `kf-lt-akt` ou `dc-zahl`, **plus** les quatre
grands bancs de charte (`p0.design-premium`, `p2.phasec-premium`, `p3.coque`,
`charte4b.sweep`) — parce qu'une classe employée 98 fois mérite qu'on regarde
large. `gate-sweep` : **4206 grün · rot 0**.

**Et un rouge de mon banc qui n'était pas un fait, pour la seconde fois ce
soir** : j'ai pré-échappé un sélecteur que mon propre helper échappe déjà.
Noté dans le banc, à côté de la clause, pour la prochaine fois.
