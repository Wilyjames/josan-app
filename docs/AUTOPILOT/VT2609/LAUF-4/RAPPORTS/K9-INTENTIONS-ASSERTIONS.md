# K9 : l'intention de chaque assertion de chiffre de mes bancs

Demandé par l'adjointe 2 le 13.10, et la règle posée par la coordination est que K6B ne convertit RIEN dont l'intention n'est pas écrite. Ce document est donc l'autorisation, assertion par assertion. Il est mesuré sur ma branche `lauf4-k9-ecran` au merge du train 14 (`0ff03f334`), pas sur `877cbd7c1`.

## À lire avant de convertir quoi que ce soit : huit de mes treize fichiers sont déjà faits

La carte `ADJOINTE-COMPTEURS-EN-DUR-877cbd7c1.md` est juste pour son socle, et son socle ne porte pas mon travail. Mes commits de conversion (`fef1f43fd`, `6a50585ad`, `c23899593`) ne sont pas dans `877cbd7c1` ni dans `0ff03f334` : vérifié par `git merge-base --is-ancestor`. La carte a donc compté une version antérieure de mes bancs.

Mesuré avec la méthode de la carte, à la lettre, sur mes treize fichiers :

| Fichier | Sur la carte (877cbd7c1) | Sur ma branche au train 14 | Ce qui reste à faire |
|---|---|---|---|
| `ecran-befehle` | 13 | 1 | rien, c'est un zéro (les trois dernières sont faites) |
| `ecran-schirmnamen` | 7 | 0 | rien |
| `ecran-tagesplan` | 4 | 0 | rien |
| `ecran-p5` | 2 | 0 | rien |
| `ecran-pruefen` | 4 | 1 | rien, c'est un gabarit |
| `ecran-konten` | 1 | 0 | rien |
| `ecran-schritte` | 6 | 8 | rien, c'est de l'arithmétique |
| `ecran-kopie` | 4 | 4 | rien, ce sont des codes HTTP |
| `ecran-spieler` | 1 | 1 | rien |
| `ecran-leseplan` | 1 | 1 | rien |
| `ecran-netz` | 1 | 1 | rien |
| `ecran-beweis` | 1 | 1 | rien |
| `j0-plan` | 9 | 9 | 5, et ce fichier n'est pas à moi (voir plus bas) |

**La conversion réelle qui restait sur mes fichiers était de TROIS assertions**, toutes dans `ecran-befehle`, et je les ai faites dans le même geste que ce document puisque c'était plus court que de les décrire : il ne reste donc RIEN à convertir sur mes douze fichiers `ecran-*`. Le reste de ce document existe pour la raison inverse : dire ce que K6B ne doit PAS toucher, et pourquoi, parce qu'une conversion mécanique de ces lignes casserait des lois.

## La quatrième colonne qui manque à la méthode

La méthode range en trois colonnes par la VALEUR du nombre. Sur mes fichiers elle se trompe 15 fois sur 17, et toujours de la même façon : elle ne distingue pas le nombre qui MESURE UN CORPUS de celui qui est le résultat d'un CALCUL SUR UN GABARIT ÉCRIT DANS LE BANC.

`expect(zahlLesen("1.234,56 €")).toBe(1234.56)` porte un nombre à dix-et-plus. Il ne périmera jamais : l'entrée est dans la ligne. `expect(r.spielbar).toBe(3183)` porte aussi un nombre à dix-et-plus, et il périme à chaque train. Les deux sont dans la même colonne, et il n'y a rien à convertir dans le premier.

**Le test qui sépare les deux, et il est mécanique** : l'entrée de l'assertion est-elle écrite dans le fichier de banc, ou lue dehors (le Drehbuch, l'inventaire de l'app, le registre, un artefact) ? Si elle est écrite dans le banc, le nombre est une LOI, quelle que soit sa valeur. S'il est lu dehors, c'est une MESURE, même si elle vaut 3. Je recommande cette quatrième colonne à la coordination : elle se calcule, et elle aurait évité d'envoyer 15 lois en conversion.

Appliqué à mes fichiers : sur les 44 assertions de chiffre que portent mes treize bancs aujourd'hui, **9 mesurent un corpus** et **35 calculent sur un gabarit**.

## `ecran-befehle` — la loi des commandes sans question

| Ligne | Ce que l'assertion GARDE | Ce qui doit la faire ROUGIR | Verdict |
|---|---|---|---|
| 105 `t.treffer` = 6 | que le balayage de `src/` trouve autant de lignes `{ anker, braucht }` que la table importée porte de commandes : les deux lectures de l'app se répondent | une table que mon module ignore, ou une commande que le balayage ne voit pas | **FAIT** : identité contre la table importée, `TABELLEN.flatMap((x) => x.befehle).length` |
| 171 `spielt` = 7 | qu'il existe des gestes qui jouent une commande sans question, et que le compte est connu | rien, si un huitième geste CONFORME arrive : ce n'est pas une régression. La loi est aux lignes 174 et 175 | **FAIT** : plancher strictement positif, le 7 passant en commentaire daté |
| 172 `versucht` = 2 | idem pour les essais interdits qui VISENT une telle commande | idem | **FAIT** : plancher strictement positif |
| 174 `nav` = 0 | LA LOI : aucun geste ne marque `nav` un clic sur une commande sans question, parce que le jeu à blanc jouerait ce clic et écrirait | un seul geste qui le fasse | **RESTE**, c'est un zéro |
| 175 `ohneTor` = 0 | LA LOI : aucun geste ne joue une telle commande sans nommer sa porte | un seul geste qui le fasse | **RESTE**, c'est un zéro |
| 205 `…filter(…)` = 0 | que PERSONNE n'emploie le vocabulaire déclaré des états : c'est le fait qui fonde la question des 955 phrases | un `zustand` qui emploierait enfin le vocabulaire, et ce serait une bonne nouvelle à constater | **RESTE**, c'est un zéro |

## `ecran-kopie` — les codes HTTP ne sont pas des compteurs

| Ligne | Ce que l'assertion GARDE | Ce qui doit la faire ROUGIR | Verdict |
|---|---|---|---|
| 79 `status` = 200 | qu'un fichier de la copie figée est servi | un fichier présent et non servi | **RESTE** : 200 est le protocole, pas une mesure |
| 110 `status` = 421 | que l'hôte qui n'est pas celui de la copie est REFUSÉ, et par le bon code (`421 Misdirected Request`) | un autre hôte servi, ou refusé par un code qui ne dit pas pourquoi | **RESTE** |
| 112 `status` = 200 | que le bon hôte, lui, est servi | le bon hôte refusé | **RESTE** |
| 118 `status` = 404 | qu'un fichier absent est un 404 et non un 200 sur du vide | un 200 sur un fichier absent, qui ferait croire la copie complète | **RESTE** |

Ces quatre-là sont dans la colonne « dix-et-plus » de la carte. Les convertir en plancher (`status >= 200`) détruirait exactement ce qu'elles gardent.

## `ecran-schritte` — de l'arithmétique sur des gabarits écrits dans le banc

| Lignes | Ce que les assertions GARDENT | Ce qui doit les faire ROUGIR | Verdict |
|---|---|---|---|
| 45, 46, 59 | que `schritteVon` lit les pas au bon endroit (`rezept.schritte` ET `eingabe.schritte`) et les rend tous | un pas perdu, ou lu au mauvais endroit | **RESTENT** : l'entrée est la ligne elle-même |
| 77, 79, 273, 277 | que `wertAufloesen` rend la valeur citée en gardant son TYPE, et qu'un zéro n'est pas une absence (`$eingabe.schicht.tief.x` vaut 0, et 0 doit sortir 0) | un zéro rendu comme vide, un nombre rendu comme chaîne | **RESTENT** |
| 139 à 142 | que le lecteur de nombres lit l'allemand (`1.234,56 €` vaut 1 234,56), la virgule décimale, le point de milliers, et le signe moins typographique `−` | une somme lue à l'anglaise, qui rendrait 1,23456 pour une facture | **RESTENT** : ce sont les quatre cas qui ont motivé la fonction |
| 331 `kat.size` = 1 | que le catalogue lit le seul gabarit déposé dans le dossier temporaire du banc | un gabarit ignoré, ou un gabarit inventé | **RESTE** |

## `ecran-pruefen`, `ecran-leseplan`, `ecran-konten`, `ecran-netz`, `ecran-beweis`, `ecran-spieler`, `ecran-tagesplan`

| Fichier et ligne | Ce que l'assertion GARDE | Ce qui doit la faire ROUGIR | Verdict |
|---|---|---|---|
| `ecran-pruefen` 159 à 161 | que le juge compte juste sur un gabarit de DEUX gestes écrits dans le banc : deux vus, un jouable, une faute, et la faute est bien celle du geste sans pas | un geste jouable compté fautif, ou l'inverse | **RESTENT** |
| `ecran-leseplan` 26 | qu'une lecture de P5 se résout en UNE passage avec sa vue hôte et son chemin | une lecture perdue, ou dédoublée | **RESTE** |
| `ecran-leseplan` 50 | que deux lectures du même écran séparées par une ÉCRITURE font DEUX passages : ce qui se lit après est une relecture | les deux fusionnées, ce qui ferait relire l'état d'avant et appeler ça un vert | **RESTE** |
| `ecran-leseplan` 57 | qu'un refus attendu n'écrit pas, donc ne ferme pas les passages : UN seul passage | un refus traité comme une écriture, qui multiplierait les passages pour rien | **RESTE** |
| `ecran-konten` 120 | qu'un état SANS session n'est jamais écrit par-dessus un état vivant : une seule écriture, celle de l'état valide | deux écritures, c'est-à-dire la perte d'une session du parc | **RESTE** |
| `ecran-netz` 140 | que la preuve réseau écrite porte le compte des refus que le banc a provoqués | un refus non compté dans la preuve | **RESTE** |
| `ecran-netz` 216 | que la garde réseau est posée UNE fois, et AVANT la première page | zéro route (rien n'est gardé) ou deux (une page a pu s'ouvrir sans garde) | **RESTE**, c'est une loi |
| `ecran-beweis` 77 | que deux gestes écrivent deux lignes de BEWEIS, une par geste | une ligne perdue, ou un geste écrit deux fois | **RESTE** |
| `ecran-spieler` 173 | qu'un seul contexte d'API est ouvert pour l'essai par la base | deux contextes, donc deux sessions sur un compte | **RESTE** |
| `ecran-spieler` 301 | que la garde est posée sur le contexte avant la première page, comme `ecran-netz` 216 | idem | **RESTE** |
| `ecran-spieler` 318, 331, 335 | les codes de sortie du joueur : 0 tout vert, 1 une faute, 2 un refus de démarrage | un échec qui sortirait 0, et le CI le prendrait pour un succès | **RESTENT** : ce sont des codes de sortie, pas des mesures |
| `ecran-tagesplan` 120, 121 | qu'une faute hors fenêtre est gardée quand elle n'est pas celle du J0, dans les deux sens (avant la fenêtre, après) | une faute avalée, qui cacherait un geste hors du test | **RESTENT** |

## `j0-plan` : je ne touche pas ce fichier, et voici pourquoi

Il porte l'en-tête de M5. L'adjointe 2 me l'a d'abord annoncé comme « pourrait te revenir, je ne te le dépêche pas avant le mot de la coordination », puis l'a compté dans mes treize. Je n'ai pas vu le mot de la coordination, donc je n'y écris pas une ligne : reprendre un banc orphelin sans qu'on le dise est exactement ce qui a coûté trois collisions à `ecran-schirmnamen`.

Ce que je peux faire sans le toucher, et qui sert K6B si le fichier m'est attribué : ses neuf assertions se lisent en deux familles, et la seconde est la plus intéressante.

| Ligne | Ce que l'assertion GARDE | Ce qui doit la faire ROUGIR | Verdict proposé |
|---|---|---|---|
| 43 `fautes.length` = 1 | qu'un geste du J0 porte EXACTEMENT la faute « tag hors fenêtre » et aucune autre : le J0 précède la fenêtre par construction | une seconde faute, qui dirait que le geste du J0 est mal écrit pour une autre raison | **RESTE** |
| 77 `bloc_app_stammdaten` = 120, 100 `fiches_avant_import` = 18, 101 `fiches_aujourdhui` = 120, 102 `fiches_creees_par_import` = 104 | que le plan du J0 porte les mesures du 12.10 TELLES QU'ELLES ONT ÉTÉ FAITES | une mesure réécrite après coup sans être refaite | **RESTENT, et c'est le cas d'école inverse** : ce sont des mesures FIGÉES dans un artefact, pas des mesures du corpus courant. Les convertir en plancher ferait perdre la seule chose qu'elles gardent, à savoir qu'on n'a pas retouché un relevé daté |
| 78 `consequence_3_lignes.length` = 3, 109 `compte_exact` = 7, 110 `fiches_distinctes` = 7, 112 `liste.length` = 7, 119 `Set(…).size` = 7 | que le plan reste cohérent avec lui-même : sept fiches annoncées, sept listées, sept distinctes | une liste qui ne vaut plus son compte, c'est-à-dire un artefact incohérent | **RESTENT**, et 119 est déjà la bonne forme : l'identité entre un compte et l'ensemble qui le porte |

Autrement dit, sur les neuf assertions de `j0-plan`, **aucune ne mesure le corpus courant** : huit gardent la cohérence interne d'un artefact daté, une est une loi à un. La carte en annonce neuf à convertir ; je recommande de n'en convertir aucune, et c'est au propriétaire de trancher, pas à moi.

## Trois faits de l'adjointe, vérifiés chez moi

**`adresse_changee` n'existe nulle part dans le dépôt** : cherché dans `docs/`, `scripts/` et `src/` au merge du train 14, zéro occurrence. Mon DSL dit la même chose avec `nav` sur un pas de clic, et `nav` veut dire « ce clic navigue, il ne modifie rien, donc il se joue aussi à blanc ». Si la forme retient `adresse_changee`, mon exécuteur acceptera les deux noms le jour où l'attribut apparaît dans un geste : c'est une ligne dans `schritte.mjs` et un banc. Je ne l'écris pas avant, parce qu'un alias pour un attribut que personne n'écrit est du code mort.

**Les volets ouverts À L'ARRIVÉE sont déjà un succès chez moi**, et non un échec : `voletOeffnen` sonde l'ancre avant de cliquer et rend « le volet est déjà ouvert » (`seite.mjs:374`). Les onze écrans de cette forme ne me coûtent donc rien, et aucun de mes bancs n'encode l'ancienne lecture.

**Le Drehbuch est bien à 7 280 gestes** au merge du train 14, et mon juge mesure dessus : 3 360 jouables pour de bon avec le catalogue de gabarits, 274 à blanc seulement, 2 532 à reprendre, 0 faute de schéma.

## Le faux jouable de l'interpolation : confirmé, réparé en périmètre, et il ne coûtait rien aujourd'hui

Signalé par l'adjointe 2 d'après CET le 13.10. **Le mécanisme est exact**, et je l'ai prouvé plutôt que de le croire : `zitiertePfade` ne connaissait que la forme accoladée `${eingabe.x}`, donc

```
pruefeSchritte([{ klick: "a-${eingabe.absent}" }], { x: 1 })  →  ["pas 0 : klick cite ${eingabe.absent}…"]
pruefeSchritte([{ klick: "$eingabe.absent"   }], { x: 1 })  →  []        ← le trou
```

**Le périmètre, et non la ligne**, comme demandé. `zitiertePfade` a DEUX appelants, et tous deux portaient le même trou par elle : `pruefeSchritte` (ici) et `fehlendeWerte` (`rezepte.mjs:97`), qui décide si un gabarit refuse un geste. Une seule définition les répare tous les deux, et c'est pour cela que la correction est là et pas dans un appelant.

**Et une moitié invisible du même défaut, trouvée en lisant le périmètre** : le juge appelait `pruefeSchritte(schritte)` **sans `eingabe`** (`pruefen.mjs:137`), donc la vérification des chemins cités ne tournait **pas du tout** de son côté, même pour la forme qu'il connaissait. Seul le joueur la faisait (`spielen.mjs:483`). Le juge disait vert, le jeu levait. Corrigé : il passe `g.eingabe || {}`.

**Deux choses mesurées, et la seconde est honnête à dire** :

1. le cas nommé, `2026-11-29|gf|veraltet|fahrgemeinschaftRepository.anlegen#kontrolle`, **ne se reproduit pas au train 15** : ce geste n'a plus aucun pas (ni propre, ni par famille, ni par porte), donc le juge le refuse déjà pour « aucune recette ». Son `eingabe` ne porte effectivement pas `zielOrt`, mais plus rien ne le cite ;
2. sur les 7 280 gestes du train 15, le nombre de faux jouables des deux formes est de **zéro**, et le juge mesure exactement la même chose avant et après ma correction : **3 369 jouables, 268 à blanc, 2 523 à reprendre, 0 faute de schéma**. Le thermomètre ne bouge pas.

Cela ne rend pas la correction inutile, au contraire : un trou qui ne coûte rien aujourd'hui est un trou qui attend le prochain gabarit écrit avec la forme entière, et il se serait rouvert sans bruit. Mais je ne vais pas annoncer des jouables récupérés que je n'ai pas mesurés.

**Le trou s'est montré ailleurs, et chez moi** : le gabarit du banc `ecran-rezepte` cite `$eingabe.antwortAnker` dans ses pas, et trois de ses gabarits d'épreuve ne portaient pas cette clef. Ils passaient parce que la forme entière était invisible. Les gabarits sont complétés, et deux assertions de plus tiennent maintenant la détection, sur mon propre banc qui portait le trou sans que personne le voie.

## Et le même genre de défaut, cherché dans mes trois attributs d'ancre

L'adjointe a raison de les mettre dans la même famille : une forme d'interpolation non reconnue et un attribut d'ancre non reconnu sont le même défaut. J'ai donc regardé le miroir. `ankerSelektor` écrit les quatre formes (`data-anker`, `data-testid`, `#id`, `data-geste`), et c'est la seule fonction qui construit un sélecteur d'ancre dans mon lot : vérifié, aucun autre endroit ne fabrique un `[data-anker="…"]` à la main. La descente vers un enfant, posée hier pour les ancres CONTENEUR, lit elle aussi les trois attributs plus l'`id`. Il n'y a donc pas de second trou de cette famille chez moi, et si l'attribut `adresse_changee` entre dans la forme, il entrera par le même chemin.
