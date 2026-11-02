# Lot C — ⑥ Kraftstoff : la tolérance pendant le chargement (23.10, lecture seule)

Pièce : `sim5/korrektur-kraftstoff-a8`, commit **`f1323c136`** (`schwelleBereit`).
**Rien corrigé.** Point relu **seul**, comme demandé. Fonction **exécutée**,
dictionnaire **lu à l'exécution**, bancs **joués** depuis un arbre extrait du
commit.

## ⑥ : TENU

Le trou que je signalais est bouché, et je l'ai mesuré dans les deux sens sur le
cas qui le rendait visible — manager réglé **plus strict** que la maison (5 %),
écart réel de 10 %, donc au-delà du réglage mais en-deçà du défaut de 20 % :

| état | avant (`1083f778c`) | après (`f1323c136`) |
|---|---|---|
| réglage pas encore chargé | **auto** ← le trou | **MAIN** |
| réglage chargé à 5 % | MAIN | MAIN |

La garde est à `logic.js:1777`, en tête de `korrekturBrauchtHand`, avant même la
règle « rien à comparer » :

```js
if (schwelleBereit === false) return true; // reglage pas encore charge (ou echec) : jamais 20% par defaut
```

et le fil est branché en 1:1 à `KraftstoffLeitstand.jsx:110`
(`schwelleBereit={qRegeln.isSuccess}`), puis passé de main en main
(`LeitstandAnfragen.jsx:529 → 725 → 60 → 203 → 753`).

**Exécuté, le défaut est prudent dans tous les cas, jamais permissif :** pas
chargé + montant pile sur l'estimation → main ; pas chargé + écart de 1 % → main ;
pas chargé + `schwelleProzent` null → main ; pas chargé + montant inconnu →
main (alors que chargé, un montant inconnu rend `false`) ; pas chargé + sans
estimation → main.

**`qRegeln.isSuccess` est un vrai booléen**, et c'est ce qui fait que la garde
tire : `KraftstoffLeitstand.jsx:41` monte un `useQuery` sans `enabled`, donc
`isSuccess` vaut `false` pendant le chargement **et** sur échec, `true` ensuite.
Le test `=== false` est strict, et c'était la bonne question à poser : si la
ligne avait passé autre chose (`undefined`, `null`, `0`, `""`, `NaN`), la garde
serait restée inerte — j'ai exécuté les six, toutes rendent `auto`. Ce n'est pas
un reproche, c'est la vérification : la valeur câblée est la seule qui la fasse
marcher.

**Et le refetch tombe du bon côté** : si une relecture en arrière-plan échoue,
`isSuccess` repasse à `false` alors que `data` garde l'ancienne valeur — la main
est alors exigée bien qu'une tolérance connue soit en mémoire. Un cran plus
strict que nécessaire, dans la direction demandée.

**Une main est exigée, et la carte le dit en cinq langues.** Lu dans le
dictionnaire à l'exécution, pas dans le diff :

| | |
|---|---|
| fr | « Tolérance en cours de chargement — libération manuelle » |
| en | « Tolerance loading — manual release » |
| tr | « Tolerans yükleniyor — elle onay » |
| pl | « Tolerancja się wczytuje — zatwierdzenie ręczne » |
| ro | « Toleranța se încarcă — eliberare manuală » |

La clé apparaît **5 fois** dans `i18n.auto.js`, une par langue (l'allemand est la
clé) : aucun doublon. Les trois titres de la boîte sont des **littéraux
constants** sous `tt()`, donc `i18n.coverage` les voit — et il passe. Le titre
arrive bien à l'écran : `frage({titel})` → `FrageHost.jsx:62`.

## La trouvaille : un seul libellé pour deux états, et il ne dit vrai que pour un

`nichtGeladen = schwelleBereit === false` couvre **le chargement et l'échec de
lecture**. Les deux exigent une main — c'est le comportement demandé, et il est
tenu. Mais les deux affichent **« Tolérance en cours de chargement »**. Quand la
lecture a **échoué**, elle n'est plus en cours : la carte annonce une attente qui
ne viendra pas, et la personne peut refermer la boîte pour « attendre que ça
charge ». La maison sait déjà distinguer les deux, un fichier plus loin :

```js
const ukFertig = ukQ.isSuccess || ukQ.isError;   // hooks.js:132
```

`qRegeln.isError` est sur le même objet, à la même ligne 110 : séparer les deux
états est une **extension 1:1** de cette ligne plus une clé de dictionnaire.

Deux remarques de la même famille, plus petites :

- l'ordre du ternaire met `nichtGeladen` **devant** `sansEstimation` : une
  demande sans estimation, pendant le chargement, s'annonce « tolérance en cours
  de chargement » alors que le motif vrai est permanent (il n'y a pas
  d'estimation) et que l'attente n'y changera rien. Les deux finissent par une
  main : l'enjeu est ce qu'on dit, pas ce qu'on fait.
- `details` n'imprime **aucune** tolérance (seulement l'estimation, le montant et
  le motif) : la boîte n'affiche donc jamais un chiffre faux pendant le
  chargement. C'est bien ainsi, et c'est pourquoi la trouvaille se limite au
  titre.

## Ce que j'ai vérifié autour, et qui n'a rien donné

- **Pas de second trou du même genre.** `korrekturBrauchtHand` n'a **qu'un seul
  appelant** hors bancs (`LeitstandAnfragen.jsx:754`), et `LeitstandAnfragen`
  n'a **qu'un seul point de montage** en production (`KraftstoffLeitstand.jsx:109`),
  celui qui câble `schwelleBereit` : pas de second chemin où la fenêtre
  subsisterait. Le jumeau de `hooks.js:134`
  (`regelnQ.data ? … : null`) était **déjà prudent** : `hooks.js:133` exige
  `regelnQ.isSuccess` dans `bereit`, donc l'estimation ne se calcule pas avant
  d'avoir lu le réglage.
- **①③④ tiennent toujours**, réexécutés sur cet arbre :
  ① sans estimation → main (`null`, `0`, négatif) ;
  ③ à un réglage de 20 / 100 / 300 / 500 %, +200 % → main, +101 % → main,
  +100 % pile → couvert ;
  ④ bord exact et un centime au-delà, par tolérance, de 0,10 € à 200,00 € :

  | tolérance | bords exacts | exigeant une main | un centime au-delà passant sans main |
  |---|---|---|---|
  | 5 % | 1 000 | **0** | **0** |
  | 10 % | 1 075 | **0** | **0** |
  | 20 % | 3 999 | **0** | **0** |
  | 37 % | 104 | **0** | **0** |
  | 50 % | 9 996 | **0** | **0** |
  | 100 % | 19 991 | **0** | **0** |
  | 150 % | 9 996 | 9 996 | **0** |
  | 300 % | 19 991 | 19 991 | **0** |

  Les mains des deux dernières lignes ne sont pas une dérive : au-delà de 100 %
  le bord est **au-dessus du plafond** du ③, qui fait exactement son travail.
- **Le 1:1 : aucun renvoi ne devient faux.** `KraftstoffLeitstand.jsx` reste à
  **126** lignes (la 110 est étendue). `LeitstandAnfragen.jsx` passe de 758 à
  **768** et `kraftstoff/logic.js` de 1786 à **1787** — mais les deux ajouts
  tombent dans les blocs que `1083f778c` venait d'écrire, et **personne ne les
  cite** : **0** renvoi au-delà de la ligne 732 de `LeitstandAnfragen.jsx` (sur
  1 523 au fichier) et **0** dans la fenêtre 1777-1787 de `kraftstoff/logic.js`
  (sur 100 renvois explicites). Les insertions dans `i18n.auto.js` (une en fin
  de chaque bloc de langue) sont la pratique admise par l'arbitrage du 23.10.
- **Le banc est rouge d'abord et nommé** : la clause ⑥ de
  `sim5-freigabe-auto-dans-la-tolerance.test.js` pose le cas exact (5 %, +10 %,
  en chargement), puis le même chargé, puis dans la tolérance réelle, puis la
  prop omise.
- **Joué par moi** : `src/modules/kraftstoff` + `i18n.coverage` →
  **76 fichiers / 861 tests verts**.

## Ce que je n'ai PAS couvert

- La suite entière hors `kraftstoff` et `i18n.coverage`.
- **Ma trouvaille ① de la pièce précédente** (la recette d'écran de la porte
  `verbrauchRegelnSpeichern`, deux pas sur quatre désignant des commandes
  absentes) : routée à Kraftstoff, pas encore rendue — rien dans `f1323c136` ne
  la touche, j'ai vérifié la liste des fichiers du commit.
- Le nouvel onglet Einstellungen pour lui-même (droits, bornes de saisie).
- Ma trouvaille ② de la Freigabe (les deux tolérances d'argent du module,
  `plausibilitaet.js:27` à 10 % contre la libération réglable), toujours ouverte.
- La durée réelle de la fenêtre de chargement.
