# Les deux critères de la colonne écrasée, mesurés sur la même tête

Fenêtre 3, le 01.10.2026. La fenêtre 1 demandait l'écart entre le calibrage de l'agent et le mien : il annonçait 1 colonne en dette, j'en annonçais 7. Les deux chiffres étaient justes, et ils ne mesuraient pas la même chose.

## Ce que chacun demande

| | mon critère | le sien |
|---|---|---|
| nom | `bodenNull` | `basisNull` |
| condition | la colonne pousse **et** porte un `min-width:0` **écrit** | la colonne pousse **et** sa base de flex vaut 0 |
| ce qu'il cherche | une colonne qui peut descendre **sous son contenu** | une colonne qui **démarre** à zéro |

## Le résultat, les deux critères sur la même tête

Les deux ont tourné dans le même balayage, sur les mêmes lignes, avec le même résolveur de cascade.

| | nombre |
|---|---|
| les deux d'accord | **1** |
| moi seul | **6** |
| lui seul | **37** |

Quarante-quatre lignes examinées en tout.

## Le seul cas où les deux s'accordent

`NotificationCenter.jsx:86`, `.nc-rueck > .inp.nc-rueck-g`. Base `0%`, et `min-width:0` écrit par la règle `.nc-rueck-g`. Les deux conditions sont réunies : c'est le défaut complet.

## Ses trente-sept, et pourquoi ce sont des accusations

Toutes ses lignes supplémentaires ont une base de `0%` sans `min-width:0` écrit. Or, pour un élément de flex, la valeur initiale de `min-width` est `auto`, qui vaut la **taille minimale du contenu**. Une colonne à base zéro mais sans zéro de plancher **ne peut donc pas descendre sous son plus long mot**. Elle démarre à zéro et grandit ; elle ne s'écrase pas.

Vérifié sur six de ses couples, par le résolveur :

| couple | `min-width` résolu | d'où elle vient |
|---|---|---|
| `.drow > .grow` | `min(100%,18ch)` | **la réparation du Wortlaut 308** |
| `.kf-item-h > .grow` | `min(100%,18ch)` | **la réparation du Wortlaut 308** |
| `.kf-lt-betraege > .kf-lt-b` | `150px` | un plancher posé |
| `.drow > .fns` | absent, donc `auto` | la protection de CSS |
| `.fns > .lbl` | absent, donc `auto` | la protection de CSS |
| `.nc-rueck > .inp.nc-rueck-g` | `0` | le défaut, celui que les deux voient |

**Le point qui tranche est le premier.** Son critère accuse encore `.drow > .grow`, c'est-à-dire exactement la ligne que le propriétaire a photographiée le matin même et que le Wortlaut 308 a réparée en lui posant un plancher. Un instrument qui ne voit pas qu'une réparation a eu lieu rougira éternellement sur du travail fait, et la seule façon de le faire taire serait de retirer le plancher.

## Mes six, et pourquoi ce sont des candidats

Toutes ont un `min-width:0` écrit, avec une base de `100%` ou de `calc(50% - 8px)`. Son critère les manque parce qu'il ne regarde que la base.

Une base de 100 % ne protège de rien : quand la rangée est pleine, l'élément se **rétrécit** (`flex-shrink` vaut 1 par défaut), et avec un plancher à zéro il descend sous son contenu. C'est le même écrasement, par l'autre bout.

## Ce que j'en conclus, et ce que je n'en conclus pas

Le mécanisme complet de l'écrasement demande deux choses : que la colonne puisse se réduire, et qu'aucun plancher ne l'arrête. La première est vraie presque partout, par la base **ou** par le rétrécissement ; c'est la seconde qui fait le défaut. Mon critère tient la seconde, le sien tient une forme particulière de la première.

Je ne dis pas que son calibrage ne vaut rien : ses deux autres apports valent mieux que les miens et sont pris. Je dis que sur ce point précis, un critère qui ne lit pas le plancher ne peut pas distinguer une colonne réparée d'une colonne nue, et c'est la seule distinction qui compte pour une dette.

## Ce qui reste à mesurer

Ce document compare deux **règles**, dans la cascade. Il ne mesure aucun pixel. La question « cette colonne s'écrase-t-elle vraiment à 320 px » se tranche à l'écran, et sur les six cas qui me restent elle n'a pas encore été posée.
