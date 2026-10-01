# Le balayage se trompait de rangée, et les trois planchers demandés n'auraient rien touché

Clause 311, fenêtre 3, le 01.10.2026, en réponse à une mission de la fenêtre 1.

## La mission, et pourquoi elle ne pouvait pas être exécutée telle quelle

La fenêtre 1 m'avait écrit : des quatorze colonnes sans plancher relevées par mon instrument, huit sont trois défauts de classe, à savoir `.fakt` avec `.sec-t` (trois sites), `.kf-item-z` avec `.lbl` (deux sites) et `.drow` avec `.sec-t` (trois sites). Elle demandait trois planchers, et que le compte tombe de quatorze à six sous les yeux. Elle ajoutait, et c'est ce qui a sauvé la journée : « Vérifie d'abord que ce sont bien des zéros écrits et pas une accusation de ton instrument. »

Premier écart, de comptage : le troisième site du groupe ③, `FuhrparkBereich.jsx:1193`, n'est pas un `.drow > .sec-t`. Mon instrument le rangeait en `.kf-item-h > .no-print`, et c'est un **bouton**. Sept cas, donc, et non huit.

Second écart, et il annule la mission : **en lisant les sept sites, aucun n'était ce que l'instrument disait.**

| site | ce que l'instrument disait | ce que le code écrit |
|---|---|---|
| ProjekteBereich.jsx:988 | `.fakt > .sec-t` | `.sec-h > .sec-t` |
| WirtschaftCockpit.jsx:844 | `.fakt > .sec-t` | `.sec-h > .sec-t` |
| UnterkunftVertraege.jsx:333 | `.fakt > .sec-t` | `.sec-h > .sec-t` |
| DurchfuehrungBoard.jsx:390 | `.drow > .sec-t` | `.sec-h > .sec-t` |
| FuhrparkBereich.jsx:454 | `.drow > .sec-t` | `.sec-h > .sec-t` |
| LnPruefPanel.jsx:150 | `.kf-item-z > .lbl` | une étiquette libre, hors de cette rangée |
| VerwaltungBereich.jsx:1000 | `.kf-item-z > .lbl` | une étiquette dans `.kf-lt-form` |

Les zéros étaient bien **écrits**. C'est la **rangée** qui était fausse. Trois planchers posés sur `.fakt`, `.kf-item-z` et `.drow` n'auraient donc touché aucun des sept sites, et le compte serait quand même tombé de quatorze à sept, puisque l'instrument aurait cessé d'accuser. Un chiffre qui descend sans qu'un pixel bouge : le faux vert parfait.

## La cause, dans l'instrument

Pour entrer dans le vocabulaire des rangées, une classe devait porter `display:flex` **et** `flex-wrap:wrap` dans la **même règle**. Or cette maison écrit ses classes en plusieurs passes : `.sec-h` reçoit son `display:flex` à la ligne 345 et son `flex-wrap:wrap` à la ligne 3319, dans deux blocs écrits à six semaines d'écart.

Conséquence : `.sec-h`, l'en-tête de section employé 197 fois dans l'app, n'était pas une rangée pour cet instrument. La fonction qui cherche la rangée d'une ligne passait donc par-dessus le vrai parent, à une ligne de distance, et allait en trouver un autre quatorze lignes plus haut.

Le remède tient en une phrase : **on accumule les déclarations par classe, puis on juge**, au lieu de juger règle par règle.

## Le calibrage du contexte, demandé par la fenêtre 1

Même famille d'erreur sur les largeurs fixes : `.addweek .inp{width:150px}` et `.aufg-tf .inp{width:150px}` rangeaient la largeur par la dernière classe du sélecteur, sans son contexte, et tout `.inp` de la maison était accusé. La largeur se **confirme** maintenant par résolution sur la pile réelle, comme le plancher le faisait déjà.

J'ai étendu la même confirmation aux colonnes qui **poussent** : `.no-print` et `.inp` entraient dans le vocabulaire par des règles d'écrans particuliers, et l'instrument accusait ensuite un bouton (`btn-prim fp-einst-btn no-print`) d'être une colonne de texte écrasée.

## Les chiffres, avant et après calibrage

| | avant | après calibrage | après les deux planchers |
|---|---|---|---|
| colonnes sans plancher | 14 | 85 | **5** |
| largeurs fixes | 309 | 1 | 1 |
| rangées au vocabulaire | moins | 344 | 344 |
| colonnes qui poussent | moins | 166 | 166 |

Les 85 se répartissaient ainsi : 71 `.sec-h > .sec-t`, 9 `.sec-h > .lbl`, et 5 ailleurs. Deux planchers suffisent donc, et non trois.

## Les deux planchers posés

1. `.sec-h>.sec-t{min-width:min(100%,18ch)}`, dans le bloc des en-têtes.
2. Le plancher de l'étiquette est écrit **dans sa propre règle**, ligne 4909, et non plus haut avec celui du titre : cette règle vient après, à spécificité égale, et reposait donc le zéro. C'est exactement le piège du Wortlaut 308, le même jour et sur le même élément.

**Ce sont des préventions, pas des corrections, et je le dis comme tel.** Mesuré au navigateur après coup : à 375 px le titre est rendu sur 307 px pour un plancher de 178,1 px ; à 320 px, 251,7 px contre 178,1. Un plancher au-dessous de la largeur rendue n'a pas pu agir. Il ne mordra que si des boutons assez larges viennent un jour serrer le titre, et c'est ce jour-là qu'il épargnera une phrase écrite à la verticale.

## Les cinq cas qui restent, et à qui ils sont

| site | rangée et colonne | fenêtre |
|---|---|---|
| App.jsx:8381 | `.k2-rech > .k2-in` | 6 |
| NotificationCenter.jsx:86 | `.nc-rueck > .inp` | 1 |
| NotificationCenter.jsx:249 | `.nc-aktionen > .inp` | 1 |
| Zeiterfassung.jsx:912 | `.ze-zeit > .inp` | 6 |
| Zeiterfassung.jsx:915 | `.ze-zeit > .inp` | 6 |

Deux sites que la fenêtre 1 avait attribués disparaissent : `PraesenzKontrolle.jsx:603` et `FuhrparkBereich.jsx:1193` étaient des accusations de l'instrument, pas des défauts.

## Un cache partagé entre deux feuilles

Trouvé en écrivant le témoin fabriqué du banc. Les trois caches de l'instrument étaient rangés par rangée, colonne et largeur. Tant qu'une seule feuille est en jeu, cela suffit ; dès qu'un banc fabrique une feuille témoin, deux feuilles différentes partagent la même entrée et la seconde lit la réponse de la première. Le banc concluait que l'instrument était resté aveugle au contexte, alors qu'il voyait juste. Chaque résolveur porte maintenant son numéro, et il entre dans la clé.

## Le banc

`src/__tests__/flex-zeilen.sweep.test.js`, dix contrôles.

Le témoin de calibrage est désormais **fabriqué** et non pris dans l'app. L'ancien exigeait qu'il reste au moins un défaut réel avec un bouton à côté : il serait devenu rouge le jour où on les répare tous, c'est-à-dire qu'il récompensait l'immobilisme. Il reçoit maintenant une feuille de trois règles, malade puis guérie, et doit répondre juste aux deux. Un second témoin fabrique la confusion de contexte des largeurs, dans les deux sens.

Le contrôle « il n'est pas muet » mesure maintenant les fichiers **lus** (162) et non les fichiers **accusés** (4), pour la même raison.
