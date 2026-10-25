# Mission B1 — les quarante-neuf portes que le balayage ne voit pas (constat de l'agent L3, 01.10.2026)

## Le fait, mesuré et non supposé

`src/lib/dokument/ablage.js` construit `dokumentAblage` par `seriellesRepository`, comme les autres magasins de la maison, et ses portes sont gardées : la ligne 102 déclare `const wache = torWache(DOKUMENTE_BEREICH, { ohneWache: [...], je: {...} })`, et chaque porte appelle `const nein = wache("akzeptieren")`. Le balayage, lui, ne le voit pas. `scripts/v10/gardes/gate-sweep.mjs` ligne 1162 écarte tout ce qui ne finit pas par `Repository` ou `Tor` : `if (!/(Repository|Tor)$/.test(repo.exportName)) continue;`. `dokumentAblage` est le SEUL objet `seriellesRepository` de tout `src/` dont le nom sorte de cette convention, l'agent L3 les a comptés. Quarante-neuf portes ne sont donc jamais balayées, dont `akzeptieren`, `freigeben`, `korrekturAnfordern`, `papierLnAnlegen`, et aussi `korrigieren` et `anManagerZurueck`, qui sont la matière de L2.

L'agent a mesuré la conséquence dans une copie jetable du script, aussitôt retirée, sans rien commiter : en élargissant le filtre d'un mot, quarante-neuf portes entrent et une quinzaine rougissent (W1 mauvais acteur, D1 double clic, R1 chemin de retour, N1 notification). Ces rouges sont très largement FAUX, et c'est le point utile : la garde existe, le double clic est refusé explicitement (`schon_angenommen`), mais l'instrument ne les reconnaît pas, pour deux raisons nommées. La garde est déclarée HORS de l'appel `seriellesRepository(...)`, et son domaine est une constante (`DOKUMENTE_BEREICH = "dateien"`) là où `wachenVon` cherche la forme `wache: torWache("…")` avec un littéral.

## Ce que cette mission décide, et pourquoi

Deux routes existaient. Renommer `dokumentAblage` en `dokumentRepository` satisfait le filtre sans rien apprendre à l'instrument, et touche tous ses appelants. La route retenue est l'autre : **faire voir au balayage ce que le code fait déjà**, parce qu'un instrument qui ne voit pas une garde existante mentira de la même façon sur le prochain magasin.

Trois pas, dans cet ordre, et chacun se mesure avant le suivant.

1. La garde passe en option de l'appel : `seriellesRepository(DOKUMENTE_KEY, _roh, { nurLesen: [...], wache: torWache("dateien", { ohneWache: [...], je: {...} }) })`, avec le domaine en LITTÉRAL (`"dateien"`), la constante restant utilisée partout ailleurs. Rien ne change au comportement : c'est la même garde, au même endroit du flux, déclarée là où l'instrument la lit. Le banc qui suit doit le prouver : la garde refuse exactement les mêmes appels avant et après, acteur par acteur.
2. Le filtre du balayage s'élargit d'un mot (ligne 1162), et seulement d'un mot : les objets construits par `seriellesRepository` entrent, quel que soit leur nom. L'instrument ne doit pas se mettre à lire des objets qui ne sont pas des magasins.
3. Les rouges qui restent après le pas 1 se lisent un par un. Ceux qui disent vrai se corrigent dans le code. Ceux qui disent faux se corrigent dans l'instrument, jamais par une exception nominative : une liste d'exceptions est une dette qui ne se rembourse pas, et l'agent L3 vient d'en désarmer une de seize lignes dans son propre banc.

## Ce qui rend cette mission délicate, et ce qu'elle ne fait pas

`ablage.js` est une surface partagée par L2 (la correction du LN), K0 (le lecteur pur et le Nachweis-Paket), M1 (la Mappe de la Sakra) et L3 (le Postfach). Cette mission ne touche donc ni à une porte, ni à une garde, ni à un comportement : elle déplace une déclaration et élargit un filtre. Toute envie de « nettoyer » au passage attend une autre mission.

Elle ne renomme rien. Elle n'ajoute aucune porte. Elle ne retire aucune garde, et surtout pas pour faire taire un rouge : un rouge qui dit vrai se corrige, un rouge qui dit faux se corrige dans l'instrument.

Elle ne s'exécute pas pendant que des agents travaillent dans `src/lib/dokument/` ou `src/modules/ln/` : la fenêtre 1 dit quand le créneau est libre.

## Règles

Arbre séparé, jamais `git push`, jamais `git add -A` (`git add` explicite), commits fréquents en français nommant leurs fichiers. Tu ne touches pas `src/legacy/App.jsx`. Gardes jamais affaiblies ; `x || {}` interdit ; `null` n'est pas `[]` ; S38 ; six langues si un libellé apparaît. Bancs ciblés, mémoire mesurée avant chaque lot, rien sous 500 Mo libres. Le code de sortie du balayage se lit nu, jamais à travers un tube.

## Rapport (structuré, en français)

branche, sha, fichiers, bancs, api, offen, resume. Plus, nommément : le compte des portes balayées avant et après (549 avant), la liste des rouges apparus avec, pour chacun, « dit vrai » ou « dit faux » et ce qui a été corrigé, et la preuve que la garde refuse exactement les mêmes appels qu'avant le déplacement.

## Un précédent mesuré, livré le 01.10 par la fenêtre 3 (K1)

Ses douze portes n'étaient pas balayées non plus, et pour une autre raison de forme : elle avait bâti une façade, deux magasins construits dans des constantes privées et un seul export qui les étale, et `repositoriesVon` ne reconnaît que trois formes dont aucune n'était celle-là. Ce qui l'a corrigé sans rien renommer ni affaiblir : **exporter CHAQUE magasin dans la forme canonique**, `seriellesRepository(CLÉ, _objetNu, { nurLesen, wache: torWache("dateien", { ohneWache: [] }) })`, avec le domaine en LITTÉRAL dans l'appel, **et garder la façade par dessus pour les appelants**. Aucun appelant n'a changé.

La façade peut donc rester : c'est l'export qui doit être canonique. Appliqué à `dokumentAblage`, cela veut dire que le pas 1 de cette mission n'oblige à toucher aucun des dix-huit appels existants, et que le nom reste celui que la maison connaît. La fenêtre 3 a ensuite corrigé onze rouges du balayage par du code, aucun par une tournure, et son compte est passé de 549 à 561 portes, toujours zéro rouge : c'est la mesure que cette mission doit reproduire sur les quarante-neuf autres.

## Un second précédent, mesuré le 01.10 par la fenêtre 4 : l'ALIAS rend une garde invisible

En corrigeant les deux portes rouges du registre des non-conformités, sa porte neuve est revenue rouge sur « motif manquant » alors qu'elle exigeait bien un motif. La garde existait et fonctionnait : elle était simplement écrite avec un ALIAS LOCAL de la fonction de la maison (`!txt(grund)` au lieu de `!clean(grund)`). Ni le balayage ni un relecteur ne pouvaient la voir. Réécrite avec la fonction de la maison, elle n'est pas changée : elle est devenue lisible.

Donc celui qui exécute cette mission cherche DEUX formes d'invisibilité, pas une :

1. le nom de l'EXPORT, qui sort de la convention que le balayage exige (le cas de `dokumentAblage`, et celui de la façade de K1) ;
2. le nom de la FONCTION DE GARDE, masquée derrière un alias ou une enveloppe locale (le cas ci-dessus).

Dans les deux cas la règle est la même : on rend la garde lisible, on ne la change pas, et on écrit le motif dans le code pour que personne ne refasse l'alias.

## Et une mise en garde sur l'instrument lui-même

`node scripts/v10/gardes/gate-sweep.mjs --help` LANCE le balayage complet au lieu d'imprimer une aide, comme `be-treiben --help`. Et le script n'écrit PAS `src/diagnose/gate-sweep.json` : ce fichier est produit par la suite de bancs. Lire ce JSON après avoir lancé le script ne dit donc rien de ce que l'on vient de mesurer, et la fenêtre 4 a failli en conclure que ses portes n'étaient pas vues alors qu'elles l'étaient. Lire la SORTIE du script, et son code de sortie nu, sans tube.
