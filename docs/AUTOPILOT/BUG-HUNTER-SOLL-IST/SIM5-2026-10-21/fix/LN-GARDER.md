# LN garder — ce que la pièce déposée garde, et ce que personne ne disait

> Étape (6), mesurée sur `a751e1457` avant toute pose, comme demandé.

## Le point tel qu'il m'est routé

> « la Vorbereitung part avec les Planzeiten, puis les Istzeiten corrigent. »

Aucune spécification écrite de cette extension n'existe au dépôt — j'ai
cherché (`grep` sur « LN garder » dans tout `docs/` : aucune occurrence). J'ai
donc appliqué l'instruction telle quelle : **mesurer d'abord**, puis rouge
d'abord.

## La moitié qui marchait déjà — et elle est grande

Mesurée, pas supposée (banc, bloc ①, 4 cas verts) :

| ce qui existe | où | ce que la mesure dit |
|---|---|---|
| la ligne est marquée `geplant` et garde les heures **du plan** | `lib/lnw.js` l.373, l.457, l.463 | `geplant: true`, `marke` contient « geplant », `von/bis` = 07:00/15:00 |
| dès qu'un relevé est **exploitable**, la marque tombe et le relevé corrige | `istEinsatz`, `lib/lohn.js` l.753-761 | `geplant: false`, `marke: null`, `von/bis` = 06:30/16:00 |
| un relevé **non validé** (`st: "offen"`) ne corrige rien | idem | `istEinsatz(...).ist === false` |
| Wortlaut 514 : la porte **avertit** avec le compte, et ne refuse **jamais** | `lnwDarfZumKunden`, l.590-602 | `ok: true` toujours ; `stufe: "warnen"` ; `betroffen: 2` |
| Wortlaut 410/452 : quand le **plan** bouge après le dépôt, l'écran le dit | `lib/lnwStand.js` | `veraltet: true`, `quelle: "plan"`, bouton « nachziehen » |

Rien de tout cela n'avait besoin de moi. C'est la moitié « les Istzeiten
corrigent » — elle fonctionne, **en amont du dépôt**.

## Le trou, et il est à l'endroit exact d'une promesse de la maison

La maison écrit elle-même, à l'écran (`PLANZEITEN_TEXT.folge`) :

> « Sobald die Sakra die Ist-Zeiten bestätigt hat, stehen sie im Nachweis. »

**Pour une Vorbereitung déjà déposée, cette phrase ne tient pas.** Deux faits,
mesurés (bloc ②, 3 cas verts) :

1. **`STAND_QUELLE` ne connaît que trois sources** — `plan`, `korrektur`,
   `vorbereitung`. L'arrivée d'un relevé **n'est pas une date comparée**. Une
   pièce déposée après le dernier changement du plan n'est donc **jamais** dite
   dépassée, même quand le relevé exploitable est arrivé depuis :
   `letzterStand(...).veraltet` est faux, et `dokumentLetzterStand` ne demande
   aucun rattrapage.
2. **La ligne figée du document ne dit plus d'où viennent ses heures.**
   `zeileFuerTabelle` (`lib/lnw.js` l.824-878) écrit `von`, `bis`, `pause`,
   `name`… mais **ni `geplant` ni `marke`**. Vérifié sur toutes les lignes
   figées d'un brouillon réel : aucune ne porte ces deux clés, et les heures du
   plan, elles, y sont bien.

Donc : **le LN garde — et c'est juste, 514 l'a voulu — mais il garde en
silence**, et personne n'est prévenu quand le relevé promis est arrivé.

## Ce que je pose

Deux fichiers **neufs**, et deux fins de ligne allongées. Rien d'inséré.

- **`src/modules/ln/planzeitStand.js`** — fonctions pures.
  `istNachAblage({ zeilen, ist, dokument })` rend
  `{ bekannt, betroffen, tage, seit, ohneDatum }` : les jours de la période de
  la pièce dont le relevé est **exploitable** *et* **postérieur** au dépôt.
  `istNachAblageHinweis(...)` compose la phrase avec le compte, dans la même
  grammaire que `planzeitenHinweis` du 514 — l'écran n'a pas deux formes à
  apprendre. Elle rend `null` à zéro : un écran muet vaut mieux qu'une phrase
  à zéro.
- **`src/modules/ln/components/IstNachAblageHinweis.jsx`** — le rendu seul.

Trois choix qui méritent d'être dits :

- **« exploitable » n'est pas redéfini ici.** C'est `istEinsatz` qui juge — la
  même fonction que la paie et que le Nachweis. Une seule question, posée une
  fois (leçon n°275).
- **Un relevé sans `ts` n'est JAMAIS compté comme « arrivé depuis ».** Sans
  date, l'affirmer serait faux. Il n'est pas perdu non plus : il se dit à part
  (`ohneDatum`), exactement comme `planStand` dit ses `undatiert`.
- **La phrase ne juge pas la pièce et ne la change pas.** Le calcul ne bouge
  pas, la porte 514 ne bouge pas, la pièce **garde** ses Planzeiten. Elle dit
  l'état, et ce qu'on peut faire — le bouton « Auf den letzten Stand bringen »
  existe déjà, deux lignes plus haut.

## Le 1:1, et il est plus serré qu'ailleurs

`LnwVorbereitung.jsx` est cité **2731 fois** par numéro de ligne dans `docs`,
`LnwTab.jsx` **1008 fois** (`NachweisTab.jsx`, par comparaison, 202). Rien ne
s'y insère :

| fichier | avant | après |
|---|---|---|
| `src/modules/ln/planzeitStand.js` | — | **neuf**, 141 l. |
| `src/modules/ln/components/IstNachAblageHinweis.jsx` | — | **neuf**, 37 l. |
| `src/modules/ln/components/LnwVorbereitung.jsx` | **527** | **527** |
| `src/i18n.auto.js` | 69 027 | 69 047 (4 clés × 5 langues) |

Dans l'écran, deux fins de ligne existantes : **l.44** l'import, **l.447** le
composant — à la suite de la ligne qui ferme le bloc du 514, donc **à côté de
la promesse**, pas ailleurs. Le cas ⑫ du banc garde cet invariant par son
acte : 528 éléments de ligne, l'import sur la l.44 derrière la ligne d'origine
intacte, le rendu sur la l.447, et la phrase du 514 encore sur la l.446.

### Une pièce de plus, trouvée en vérifiant l'ancre neuve

Mon `data-anker="lnw.ist-nach-ablage"` est-il à enregistrer quelque part ? Non,
et le générateur le dit de lui-même : `scripts/v10/lauf4/ecran/ankren-lecteur.mjs`
porte en tête « Sortie 0 : c'est un relevé de routage, **pas une porte** ». La
table résout le vocabulaire du Drehbuch vers les ancres du code ; une ancre que
nul pas de Drehbuch ne nomme n'y est pas attendue.

Mais la vérification a rendu mieux que son résultat. La table stocke ses entrées
**ainsi** :

```
"lnw.planzeiten@src/modules/ln/components/LnwVorbereitung.jsx:444"
```

**L'ancre porte son numéro de ligne dans sa clé.** Insérer une ligne dans cet
écran ne périme donc pas seulement de la prose : cela périme des entrées de
table, en silence, dans un fichier que personne ne relit à la main. C'est la
pièce la plus forte en faveur du 1:1 que j'aie mesurée — plus forte que le
compte des citations — et elle a été trouvée en vérifiant autre chose.

## Les quatre libellés, en cinq langues, le jour même

13 269 clés par langue, cinq blocs égaux. Gardé par le cas ⑪.

| | allemand (clé) | français |
|---|---|---|
| singulier | *Zeile der abgelegten Vorbereitung trägt Planzeiten, für die inzwischen eine Ist-Zeit vorliegt.* | ligne de la préparation déposée porte des heures du plan pour lesquelles une Istzeit est arrivée depuis. |
| pluriel | *Zeilen … vorliegen.* | lignes … sont arrivées depuis. |
| suite | *Die abgelegte Vorbereitung behält ihre Planzeiten, bis sie auf den letzten Stand gebracht wird.* | La préparation déposée **garde** ses heures du plan jusqu'à ce qu'elle soit mise au dernier état. |
| sans date | *Bei weiteren Ist-Zeiten ist nicht bekannt, wann sie erfasst wurden.* | Pour d'autres Istzeiten, on ne sait pas quand elles ont été saisies. |

## CE QUE JE NE FAIS PAS, ET POURQUOI — à trancher par la coordination

Le remède **le plus propre** serait une **quatrième source** dans
`STAND_QUELLE` : `ist`, avec son `STAND_TEXT`. La pièce serait alors dite
« dépassée » par le **même chemin** que le plan, et le bouton « nachziehen »
existant s'allumerait tout seul — sans nouvelle phrase, sans nouveau fichier.

Je ne l'ai pas fait, pour deux raisons que je préfère dire que contourner :

1. **`STAND_QUELLE` vit dans `src/lib/lnwStand.js`**, hors de « l'extension de
   `src/modules/ln` » qui m'est confiée.
2. Et surtout : **verser un relevé dans `planStaende` sans ajouter sa source
   ferait dire à l'écran « Der Wochenplan wurde nach der abgelegten
   Vorbereitung geändert »** — alors que le Wochenplan n'a pas bougé. Ce serait
   un message **faux**, et un message faux est pire qu'un silence. C'est
   exactement ce que j'ai refusé de faire sur NULL-OHNE-IST.

Bonne nouvelle pour qui le fera : **`lib/lnwStand.js` ne porte AUCUNE citation
par numéro de ligne** dans `docs` (mesuré : 0). L'étendre est sans risque de ce
côté-là.

## Ce qui n'est pas de moi

`App.jsx` est à O1 ; je n'y touche pas. `LnwTab.jsx` non plus : le composant
reçoit déjà `ist` et `dokumente` par `LnwVorbereitung`, donc l'hôte n'a rien à
changer.
