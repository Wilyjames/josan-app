# Mission B3 — `qualis` n'a pas de marque de « non lu », et tous ses lecteurs disent donc « lu » (constat de l'agent I2, 01.10.2026)

## Le fait, mesuré

`src/legacy/App.jsx` tient les qualifications ainsi : `const [qualis, setQualisS] = useState([])`, puis `lade("state:qualis", setQualisS, [])`. La valeur de départ est une LISTE VIDE, et le chargement retombe sur une liste vide. Il n'existe donc aucun état « pas encore lu » : entre le premier rendu et la réponse du magasin, chaque lecteur reçoit `[]` et conclut, en toute bonne foi, que la maison n'a aucune qualification enregistrée.

C'est la faute que la maison a nommée trois fois ce matin, sous trois formes : `lnState || {}` qui transformait « pas lu » en « lu et vide » (corrigé), une prévision qui prenait une semaine sans blocs pour une semaine à zéro heure (corrigée par son autrice), et un avancement de registre qui aurait affiché cent pour cent sur un effectif vide (refusé avant d'être écrit). Ici elle est encore ouverte.

Ce que cela donne à l'écran, mesuré par l'agent I2 sur la liste des fonctions : elle dit « le Schein a été lu » avant la réponse du magasin, et ne propose rien de papier pendant ce temps. L'agent a REFUSÉ de poser un `null` pour son seul écran, et il avait raison : la maison passe `qualis` tel quel partout (la pastille de certificats, la grille du Wochenboard, et une dizaine d'autres lecteurs), et une marque posée à un seul endroit ferait divergence entre deux écrans du même jour.

## Ce que cette mission doit trancher d'abord, par la mesure

Avant d'écrire une ligne : la LISTE des lecteurs de `qualis`, chacun avec ce qu'il fait d'une liste vide. Trois familles vont apparaître, et le traitement n'est pas le même.

1. Ceux qui COMPTENT (« trois qualifications valides sur quatre ») : une liste vide leur fait rendre un chiffre faux, et ils doivent distinguer les trois états.
2. Ceux qui CHERCHENT une pièce précise (« cet homme a-t-il son BÜP ? ») : une liste vide leur fait répondre « non », alors que la réponse est « je ne sais pas encore ». Ce sont les plus dangereux, parce que leur « non » bloque ou accuse.
3. Ceux qui ne font que LISTER pour affichage : une liste vide y est sans conséquence, et une marque de non-lu n'y change qu'un libellé.

Le relevé est le livrable n°1. Il dit si le chantier est de trois fichiers ou de quinze, et c'est lui qui décide de la forme.

## Ce que tu livres ensuite

1. **`null` à l'état racine** (`useState(null)` et un chargement qui ne retombe pas sur `[]`), et chaque lecteur qui conclut rendu capable des trois états : lu, lu et vide, pas lu. Jamais `qualis || []` en chemin, qui annulerait tout le travail d'un seul caractère.
2. Les lecteurs de la famille 2 rendent « non évalué » et le DISENT à l'écran, avec le motif. Un homme qui n'a pas sa pièce et un homme dont la pièce n'est pas encore lue ne se ressemblent pas : le premier ne peut pas travailler, le second attend une requête.
3. **Un banc à deux étages par famille**, avec son témoin : la famille 2 doit prouver qu'un « pas lu » ne devient jamais un « non ». Et une garde de source qui refuse la réapparition de `qualis || []` et de `useState([])` sur cette clé.
4. Si la plomberie de l'état racine porte d'autres clés dans le même cas (le relevé le dira), tu les NOMMES dans ton rapport sans les traiter : une mission qui s'élargit en chemin ne finit pas.

## Ce que tu ne fais pas

Tu ne poses pas la marque sur un seul écran : c'est précisément ce que l'agent I2 a refusé, et sa raison tient. Tu ne changes aucune règle métier au passage. Tu ne touches pas `src/legacy/App.jsx` au-delà de l'état racine et de ce que ton relevé nomme, et les lignes vont dans ton rapport, mesurées.

## Règles

Arbre séparé, jamais `git push`, jamais `git add -A` (`git add` explicite), commits fréquents en français nommant leurs fichiers. Aucune donnée personnelle, et ici cela compte doublement : les qualifications sont des pièces de personnes. Gardes jamais affaiblies ; `x || {}` et `x || []` interdits sur cette clé ; `null` n'est pas `[]` ; six langues pour tout libellé neuf ; Gate Sweep zéro rouge ; bancs ciblés et mémoire mesurée avant chaque lot. Preuve au navigateur à la fin : l'écran doit montrer les trois états, et le « pas encore lu » se sème en retardant la réponse du magasin.

## Rapport (structuré, en français)

branche, sha, fichiers, bancs, api, offen, resume. Plus le relevé du livrable n°1 tel quel, famille par famille, et la liste des autres clés de l'état racine dans le même cas, nommées et non traitées.
