# K8 · les 1 114 valeurs non chiffrables, par corpus, par jour, et par cause

Relevé, rien de corrigé, aucun fichier d'un autre lot touché.

**Tête mesurée : `12ef06ee8`.** Périmètre : les 7 281 gestes du Drehbuch et
les 28 artefacts `BEWEIS-BANC-*.jsonl` (6 783 gestes joués).

**Instrument** : trois scripts à moi, dans mon bac à sable et NON posés au
dépôt, parce que poser est une décision de la coordination. Leur méthode tient
en quatre lignes, et c'est elle qui compte : charger les 28 `BEWEIS-BANC` dans
une table par `id` ; pour chaque geste, prendre `erwartet.werte[]` ; appeler
chiffrable une valeur dont le `was` figure, après `norm`, parmi les `was` de
`banc.werte` du MÊME geste ; classer le reste par cause. La règle `norm` et
l'égalité exacte sont celles du comparateur, `vergleich.mjs:177` et `:77`, et
la liste fouillée est celle qu'il fouille, `banc.werte`, jamais `lesen[]`.

Rappel du cadre, établi au relevé précédent : **5 129 valeurs attendues,
4 015 chiffrables, 1 114 en écart.**

## I. Les deux causes que vous demandiez de séparer : la réponse est zéro

**`werte` VIDE : 0. `was` non apparié : 0.** Partout, dans les six corpus.

Le second mérite d'être dit fort, parce qu'il clôt la question du vocabulaire :
**il n'existe pas un seul cas où le banc rapporte des valeurs et où le `was`
attendu n'y figure pas.** Quand le banc parle, il parle toujours sous le bon
mot. La crainte « région contre donnée » était fondée pour `lesen[]` et elle
est sans objet du côté que le comparateur lit.

## II. Les 1 114, par corpus

| corpus | valeurs | chiffrables | écart | pas joué | `werte` absent |
|---|---|---|---|---|---|
| `v3` | 1 864 | 1 318 | **546** | 146 | 400 |
| `kontrolle` | 1 973 | 1 604 | **369** | 22 | 347 |
| `woche3` | 1 056 | 886 | **170** | 9 | 161 |
| `stoerung` | 225 | 196 | **29** | 0 | 29 |
| `regression` | 11 | 11 | **0** | 0 | 0 |
| `deckung` | 0 | 0 | 0 | 0 | 0 |
| **TOTAL** | **5 129** | **4 015** | **1 114** | **177** | **937** |

## III. ET L'ABSENCE DE `werte` N'EST PAS UN OUBLI : ELLE EST JUSTE

Les 937 artefacts joués sans champ `werte`, ventilés par le verdict du banc :

| | valeurs |
|---|---|
| `NICHT_SPIELBAR` | **603** (547 attendus `ok`, 56 `refus`) |
| `MONDE` | **329** (311 `ok`, 18 `refus`) |
| `FEHLER` | 5 |

Le banc n'a pas omis de rapporter : **il n'a rien eu à rapporter.** Il s'est
déclaré non jouable, ou il n'a pas trouvé l'objet dans le monde, ou l'outil a
cassé. L'absence du champ est la forme correcte de ces trois cas, et c'est
pourquoi la distinction que vous demandiez entre ABSENT et VIDE était la bonne
question : ici l'absence dit « je n'ai pas lu », là où un `[]` aurait dit « j'ai
lu et il n'y avait rien ». Aucun `[]` n'existe, et c'est cohérent.

**La vraie taxinomie des 1 114** est donc celle-ci, et aucune de ses lignes
n'est un défaut de déclaration :

    603  le banc se déclare NON JOUABLE
    329  le banc ne trouve pas l'objet dans le monde
    177  le geste n'a jamais été joué (aucun artefact)
      5  l'outil a cassé
      0  vocabulaire désaccordé
      0  werte vide

## IV. LE JOUR À CHOISIR POUR LA PREMIÈRE COURSE D'ÉCRAN : `2026-11-26`

| jour | valeurs | chiffr. | écart | `NICHT_SPIELBAR` | `MONDE` | `FEHLER` | pas joué |
|---|---|---|---|---|---|---|---|
| **2026-11-26** | 736 | 559 | **177** | **137** | 40 | 0 | **0** |
| 2026-11-29 | 524 | 386 | 138 | 83 | 17 | 0 | 38 |
| 2026-11-30 | 348 | 229 | 119 | 99 | 20 | 0 | 0 |
| 2026-11-28 | 520 | 404 | 116 | 91 | 25 | 0 | 0 |
| 2026-11-27 | 363 | 272 | 91 | 66 | 23 | 1 | 1 |
| 2026-12-07 | 118 | 68 | 50 | 4 | 20 | 0 | 26 |
| 2026-12-14 | 184 | 137 | 47 | 15 | 27 | 0 | 5 |
| 2026-12-13 | 133 | 91 | 42 | 3 | 39 | 0 | 0 |

**Oui, un jour concentre l'écart, et il le concentre pour la bonne raison.**
Le 26.11 porte 177 des 1 114, soit le plus gros écart, et surtout :

**Rien n'y attend une course de banc** (`pas joué` = 0) et **rien n'y est une
panne d'outil** (`FEHLER` = 0). Son écart est à **137 sur 177 du
`NICHT_SPIELBAR`**, c'est-à-dire exactement la classe dont le comparateur dit
lui-même, dans son commentaire du `fuerEcran` : « le geste ne nomme pas
l'écran qui la montre, ou cet écran n'a aucun magasin… ces valeurs se relisent
À L'ÉCRAN ». C'est donc la classe que la fenêtre d'écran peut servir, et le
26.11 en porte la plus grosse part de la campagne.

**Et il a un troisième mérite, indépendant des deux premiers** : le 26.11 est
`FENSTER.von`, le premier jour de la fenêtre. Une première course d'écran y
n'a aucun état des jours précédents à reconstituer.

**Les jours à NE PAS prendre pour une première course**, et c'est l'autre
moitié du service : le 12.07 et le 12.08 ont 26 valeurs « jamais jouées »
chacun, qui demandent une course de BANC avant tout écran ; le 12.13 est à
39 `MONDE` sur 42, c'est-à-dire un problème de monde et non d'écran. Choisir
par le seul écart brut aurait pu mener là.

## V. Ce que ce relevé ne dit pas

Il ne dit pas que les 137 `NICHT_SPIELBAR` du 26.11 seront tous chiffrables à
l'écran : il dit qu'ils sont dans la classe que le comparateur destine à
l'écran. La course le dira, et c'est elle le juge.

Et il ne dit rien du plafond lui-même, qui reste celui du relevé précédent :
4 015 sur 5 129 déjà chiffrables, sans aucun travail de déclaration.
