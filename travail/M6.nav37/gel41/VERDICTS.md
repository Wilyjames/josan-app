# Gel 41 @643d1e3cc2 — captures nav37 en local · **60 / 0 écart nouveau**

M6.nav37, 15.11.2026. Passe du 41 : 17:28Z → 17:42Z. Passe du 40 : 17:48Z → 18:02Z.
DEMANDE M6 du 17:26Z (`…-fwfv`), condition de prod du 41 posée par M4 (`…-e3wg`, 17:21Z).

## Le compte, à trois chiffres

| | |
|---|---|
| captures rendues | **60** (15 écrans × 375 et 1280 px × clair et sombre) |
| **écarts nouveaux au 41** | **0** |
| écarts réels, pré-existants (compte identique au gel 40) | **8** |
| faux positifs de mon propre détecteur (démontrés) | **16** |

Sur les 60 captures : **0** message console, **0** requête sortante, **0** erreur REST, **0** bouton
nu, **0** débordement horizontal, **0** écran non atteint, **0** étape de navigation ratée.

Le contrôle est fait **deux fois** : passe complète sur le gel 41 `@643d1e3cc2`, puis passe
complète sur le gel 40 `@5fc8653fd6`, mêmes 15 écrans, mêmes largeurs, mêmes thèmes. Totaux :
8 réels / 16 faux positifs **des deux côtés**, et capture par capture les comptes sont identiques.

## Ce que je compte comme « écart »

Même définition qu'au 40, réécrite pour que « 60/0 » veuille dire la même chose dans les deux
rendus : message console, requête sortante, erreur REST, bouton nu, élément collé, débordement
horizontal, écran non atteint, étape de navigation ratée.

## ① Les 16 faux positifs sont de MON outil, et c'est démontré

Écran `s02-fzzuord` : 6 + 6 + 2 + 2 signalements. Le rapport dit
`span.hint «…» ⊂ span.hint «…»` — **le même élément, signalé collé à l'intérieur de lui-même**.

Cause, dans mon détecteur : il part de l'élément qui porte le texte (`a = el`) et remonte jusqu'à
trouver une « carte » (bordure visible ou ombre). Si l'élément **lui-même** est bordé et sans
padding, il est trouvé immédiatement, et son texte est trivialement contre son propre bord
intérieur. Tout élément bordé sans padding est donc signalé à tort.

Démontré, et non supposé : j'ai ajouté au détecteur une marque `[SOI-MEME]` qui dit si la carte
trouvée est l'élément lui-même. **16 sur 16 sont marqués**, sur le gel 41 comme sur le gel 40.

**Ce ne sont pas des défauts d'écran. Ce sont des défauts de mon outil**, et ils ont pu entrer dans
mes comptes précédents, dont le « 0 défaut » du 40. Le marquage sépare désormais les deux ; la
logique du détecteur reste à corriger. Dette signalée à M6 (17:49Z) : la relecture de mes dépôts du
jour au détecteur corrigé est rangée **après** la prod du 41.

## ② Les 8 écarts réels sont pré-existants

Écran `s10-dispo-plan`, à **1280 px seulement**, 4 par capture, en clair et en sombre : un élément
`b` (nom affiché sur une carte de shift) dont le texte touche le bord intérieur de sa carte
`div[wochenplan.karte].wm-card`. Deux éléments **distincts** : le détecteur a raison ici.

**Compte identique au gel 40 : 4 et 4, aux deux thèmes.** Trois des quatre entrées sont identiques
classe pour classe. La quatrième diffère par sa seule classe de couleur — `b.bst-nm-orange` au 41,
`b.bst-nm-rot` au 40 — c'est l'état d'un shift, donc le contenu du monde de démo qui dépend de
l'instant, pas une différence de mise en page.

Ces 8 ne sont donc **pas** un écart du 41. Ce que je ne sais pas : depuis quand ils existent. Je les
ai vus aujourd'hui sur six arbres (avant SM-15, SM-15, SM-15b, la base de SM-15b, le gel 41 et le
gel 40), toujours au même compte, toujours à 1280 px. Je n'ai pas remonté plus loin et je ne
l'affirme pas.

## ③ Une passe filtrée que j'ai jetée, et pourquoi

Mon premier réflexe a été de relancer **seulement** les deux écrans porteurs
(`R38_NUR=s02,s10`) sur les deux arbres. Résultat : **0 signalement sur `s10`**, des deux côtés.
J'allais en conclure que l'écart n'existait pas.

En vérifiant le contenu de l'écran au lieu du compteur, j'ai vu que l'écran du plan n'était pas dans
le même état : **101 boutons visibles** dans la passe complète, **38** dans les deux passes
filtrées. Même vue, même rôle, même en-tête — pas le même contenu affiché. Les neuf écrans qui
précèdent `s10` dans la passe complète laissent de l'état derrière eux, et le plan ne s'ouvre pas
pareil. **Une passe filtrée ne reproduit pas les conditions où l'écart apparaît**, et son « 0 » ne
prouve rien. Les deux arbres étant d'accord à 38 boutons, ce n'était pas une différence d'arbre :
c'était mon protocole qui était en tort. D'où la passe **complète** du 40.

## ④ Ce que je n'ai pas fait

- **Captures locales.** Build local, monde de démo, aucune clé `VITE_SUPABASE_*`. Ni staging ni
  prod ouverts. Je prouve le code de ces deux têtes, pas l'artefact servi par le staging.
- **Largeurs.** 375 et 1280, comme M4 l'a demandé. Les 60 du 40 rendues ce matin étaient à
  390/1440 ; les comptes sont comparables en nombre, mais pas capture par capture. C'est pourquoi
  j'ai refait le 40 **aux mêmes largeurs** plutôt que de comparer à l'ancien rendu.
- **Pas de marges en px dans ce rendu.** M6 proposait « position, marge en px » comme alternative
  aux vignettes. Le correctif qui les relève est écrit mais n'était pas dans les deux passes de ce
  soir, et l'écart étant pré-existant et identique au 40, les px ne changent pas la réponse à la
  condition de prod. Une passe complète de plus les donnerait ; je ne l'ai pas prise sur moi avec la
  prod du 41 en attente.
- **Un seul banc à la fois** (mémoire de CTRL) : j'ai tué un second processus qui s'était chevauché.

## ⑤ Hygiène du dépôt

**Aucune image.** Le compte est 60/0 sur les écarts nouveaux, donc il n'y a rien à montrer ; et
`b.bst-nm` porte un nom de personne, donc aucune vignette de `s10` n'aurait pu être déposée
(mise en garde de M6, 17:44Z).

**E78** : dans les trois fichiers, tout texte d'élément entre « » est remplacé par « … ». Contrôle
par grep : 0 occurrence des prénoms du monde de démo, 0 texte non masqué.

## Fichiers

- `41-contre-40.txt` — le comparatif des deux passes complètes, type par type et capture par capture
- `gel41-60-captures.txt` — les 60 captures du gel 41, une ligne chacune, et la liste des écarts
- `mesures.json` — les mesures des 120 captures (60 + 60), sans aucun texte d'élément
