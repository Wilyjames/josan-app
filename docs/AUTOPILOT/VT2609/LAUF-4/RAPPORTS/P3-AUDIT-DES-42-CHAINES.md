# Les 42 chaînes passées à la grille — 14 candidats, et pourquoi pas 27

J'ai trouvé les quatre formes d'inexactitude de chaîne **en échouant** : chaque
chaîne fautive m'a coûté une ligne de passe. Les 42 chaînes étant lisibles au
code, je les ai auditées toutes d'un coup, pour rendre à M3 ce qu'il faut poser
sans dépenser les passes qui le découvriraient une par une.

Arbre lu : `beee16b74`. **Lecture de code, aucun navigateur.**

## Le résultat, et d'abord ma propre correction

L'audit statique signale **27 chaînes sur 42** qui nomment un conteneur ou un
panneau, et **19** où il n'y a aucun geste cliquable. **Je ne livre pas ce
chiffre comme un défaut**, parce qu'il serait faux : une ancre `<vue>.tor` qui
ne se clique pas est **voulue**, le brief le dit — « une ancre `<vue>.tor` naît
avec la vue, donc la navigation **est** l'ouverture ».

J'ai donc croisé l'audit avec ce que j'ai **mesuré à l'écran** :

| | nombre | ce que ça veut dire |
|---|---|---|
| signalé par l'audit **et prouvé** à l'écran | **16** | la forme est **voulue** : le conteneur est le marqueur d'arrivée, et l'écran s'ouvre |
| signalé **et non prouvé** | **14** | les **candidats réels** |

**La leçon de méthode vaut plus que la liste** : ni le code seul ni l'écran seul
ne suffisent. Un conteneur nommé dans une chaîne est **tantôt le dessin, tantôt
l'erreur**, et seule la mesure dit lequel. L'audit seul aurait crié au défaut
sur seize écrans qui marchent — c'est le même sur-signalement que mes deux faux
verts et mon faux rouge, attrapé cette fois avant de sortir.

## Les 16 dont la forme est voulue — à ne pas toucher

`schicht-detail` · `wochenplan-zelle-zusatz` · `stammdaten-kombinationen` ·
`sakra-mappe` · `ln-postfach` · `datencenter-nachweis-paket` ·
`datencenter-zu-klaeren` · `datencenter-dossiers` · `nk-register` ·
`ln-unterwegs` · `qm-uebersicht` · `audit-mappe` · `ma-abweichung` ·
`bilanz-listen` · `josan-tiroir` · `assistent-heute`.

Onze s'ouvrent **à l'arrivée**, deux par **navigation**, trois **par le pas**.
Leur chaîne nomme un `<div>` ou un `<section>` et c'est correct : ce `<div>` est
l'ancre d'arrivée, pas une cible de clic.

## Les 14 candidats réels, avec leur forme pré-classée

Trois sont déjà instruits dans `P3-LES-SECONDS-PAS.md` ; **onze sont nouveaux**
et n'ont encore coûté aucune passe.

| écran | forme | ce que l'audit lit |
|---|---|---|
| `nachweis-panel` | ② + ③ | `sd-nachweis` est un `<div>`, **derrière `{personen !== null && (`** |
| `baustellen-checkliste` | ② | `phasec.anr-wahl` est un `<div role="group">`, et conditionnel à deux A-Nummern |
| `wochenplan-material` | ② | `wochenplan.material` est un `<div>` — et c'est une **donnée**, pas un pas |
| `assistent-befehl` | ② + ④ | `assistent.faden` est un `<div>` ; la porte est une **phrase** |
| `nav-tasten` | ② + ④ | `schale-schirm-titel` est un `<div>` ; la porte est une **touche** |
| `dokument-ansicht` | ② | `phasec.voile` et `phasec.panel` sont des `<div>` ; la porte est un **appel** `phaseCOeffnen` |
| `import-vorschau` | ② | `plan.import-vorschau` est un `<div>` — et c'est l'une des **six ancres-panneaux** : son clic refermerait la preuve |
| `telefon-hochformat-474` | ② | `wochenplan.raster` et `schale-schirm-titel` sont des `<div>`, `ma-tabbar` un `<nav>` — trois conteneurs, aucun geste |
| **`lnw-vorbereitung`** | ④ | **aucun geste cliquable dans la chaîne** |
| **`bericht-leser`** | ② + ④ | `gf-bericht-leser` est un `<div>`, et rien de cliquable |
| **`ma-dokument`** | ② + ④ | `ma-dokument-tor` est un `<div>`, et rien de cliquable |
| **`pflichten-deckung`** | ② + ④ | `pflichten.wirt` est un `<div>`, et rien de cliquable |
| **`erfahrung-karte`** | ② + ④ | `erfahrung.wirt` est un `<div>`, et rien de cliquable |
| **`buero-kalender`** | ② | `buero-erfassungsart` et `buero-kalender-karte` sont des `<div>` |

Les six en gras sont les **nouveaux**, trouvés sans navigateur.

## Ce que cette liste prédit, et comment la vérifier à bon compte

Les cinq marqués ② + ④ (`bericht-leser`, `ma-dokument`, `pflichten-deckung`,
`erfahrung-karte`, `lnw-vorbereitung`) ont la **même signature** que les quatre
que j'ai déjà instruits : leur chaîne ne contient aucun geste. Deux explications
possibles, et **elles ne se départagent pas au code** :

1. **la chaîne est juste et l'écran s'ouvre à l'arrivée** — comme les 16
   ci-dessus. Alors ils devraient se prouver dès qu'on atteint le bon hôte, et
   leur échec actuel vient d'ailleurs (l'hôte, le monde, un voile).
2. **la chaîne nomme l'arrivée d'un panneau qui, lui, demande un geste** —
   comme `sd-nachweis` ou `assistent.faden`. Alors il manque un pas.

> **DÉPARTAGÉ, le 13.10 — c'est l'explication 2, pour quatre sur cinq.**
> Les arrivées nues sont mesurées : `bericht-leser`, `pflichten-deckung`,
> `lnw-vorbereitung` et `ma-dokument` rendent leur hôte normalement (117 à 184
> ancres, aucun voile) et n'y portent **aucune** de leurs ancres de preuve. Il
> manque donc un pas, et **aucun hôte n'est à corriger** : le registre déclare
> pour chacun une ancre de PORTE distincte de ses ancres d'écran, dans le
> fichier `wirt` qu'il nomme. Le pas manquant de chacun est nommé dans
> [`P3-ARRIVEES-NUES.md`](P3-ARRIVEES-NUES.md). `erfahrung-karte` reste à
> mesurer : son registre change au commit de M3.
>
> Deux lectures de cette page même s'en trouvent corrigées : « aucun geste
> cliquable dans la chaîne » voulait dire **que l'ancre de la chaîne est un
> conteneur et que le geste est ailleurs** (un onglet, un bouton de liste) — pas
> qu'il n'existe pas ; et `ln.lnw-vorbereitung`, que j'avais relevée comme
> n'existant « que comme prop », est bien un `data-anker` à l'exécution, rendu
> par `Sec`.

**Le départage est bon marché** : il suffit, pour chacun, de mesurer les ancres
de preuve **à l'arrivée nue sur son hôte**, sans jouer la chaîne. C'est une
seule page par écran, et cela tranche entre « déjà là » et « il manque un pas ».
C'est exactement la mesure qui a tranché `wochenplan.zelle.zusatz.leer`
(0 à l'arrivée, 1 après le préalable) et qui a converti un `PREUVE_VIDE` du
juge en forme établie.

Et il y a une raison de ne **pas** le faire avant le commit de M3 : quatre de
ces cinq ont des hôtes ou des chaînes que le registre va peut-être corriger, et
mesurer avant reviendrait à mesurer ce qui va changer — la faute que j'ai
refusée pour les deux hôtes au train 14.

## La note d'outillage

Mon instrument portait encore une dette que ce lot a payée : **sa règle de forme
testait le NOM de l'ancre**, alors que la doctrine dit de la mesurer **sur
l'élément**. J'avais réparé les dossiers en mesurant `role`, `data-view`, le
lien et la coque, mais pas l'outil. C'est fait : le crible par le nom est
supprimé, chaque pas joué porte désormais sa `nature_mesuree` et son
`acte_de_navigation`, relevés au moment du clic. Un prochain rejeu ne peut plus
reproduire le gonflement de trois navigations.
