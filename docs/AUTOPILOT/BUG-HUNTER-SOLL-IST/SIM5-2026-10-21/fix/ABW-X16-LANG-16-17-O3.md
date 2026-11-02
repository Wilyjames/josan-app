# ABW-X16-LANG-16/17, volet planning · RÉFUTÉ — les quatre onglets sont atteignables à 375 px

**Ligne** O3 (Opus 5) · **branche** `sim5/korrektur-o3` · **21.10.2026, 22 h 20 (Berlin)**
Routé d'O6 vers O3 (`ROUTAGE.jsonl`, branche `sim5/korrektur-o6`) :
« six actions du planning disparaissent à 375 px dans les six langues ».

**Verdict : aucun correctif, et c'est le résultat, pas un échec.** Les quatre
onglets et les trois filtres vivent dans un TIROIR, voulu depuis le Wortlaut 343
(02.10.2026), et la poignée qui l'ouvre est visible à 375 px. L'action reste
atteignable en un geste.

## Les deux mots, et tout tient dans leur écart

Le Soll, cité au mot depuis `ist/formes-X16.json` :

> « à 375 px, toute action offerte à 1440 px sur le MÊME écran et dans la MÊME
> langue reste **ATTEIGNABLE** »

Le constat, lui, dit :

> « 16 action(s) distinctes offertes à 1440 px ne sont plus **VISIBLES** à 375 px »

Une action derrière un dépliant n'est pas visible, et reste atteignable. Le
relevé s'est arrêté au premier mot. *La loi du pouce ne voit pas les dépliants.*

## La mesure, pas le raisonnement

`src/modules/einsatzsteuerung/__tests__/sim5-x16-planung-reiter-am-telefon.test.js`,
sortie `evidence/ABW-X16-LANG-16-17-O3/fix/mesure.txt` — **14/14**. Le composant
est rendu pour de vrai, et la cascade de `src/styles.js` est résolue hors ligne
par `_kaskade.js`, le résolveur partagé des bancs de design, aux deux largeurs.

| à 1440 px | à 375 px |
|---|---|
| `.pa2-koerper` → `display:flex` | `.pa2-koerper` → **`display:none`** (règle gagnante nommée par le banc : `.pa2-koerper`, dans `@media screen and (max-width:620px)`) |
| `.pa2-griff` → `display:none` | `.pa2-griff` → **`display:inline-flex`** |
| | `.pa2-koerper.pa2-auf` → `display:flex`, `position:fixed` |

Et la chaîne du geste, lue dans la source : les **deux** poignées rendues (celle
de la branche téléphone et celle de la branche bureau) portent
`data-anker="planung.tiroir-oeffnen"` et `setTiroir(true)` ; le corps gagne
`pa2-auf` à ce moment-là ; le bouton de fermeture et le voile referment.

**Pourquoi les deux branches comptent.** La recette du constat redimensionne la
fenêtre **sans recharger** — et `matchMedia` ne suit pas un redimensionnement
déjà fait. Le composant peut donc être resté dans sa branche de BUREAU alors que
la fenêtre fait déjà 375 px. Les deux branches portent la poignée, et le CSS la
montre dans les deux cas : l'action ne se perd ni d'une façon ni de l'autre.

## Ce qui confirme le mécanisme, dans les données du constat lui-même

Les sept entrées `planung.*` de la liste des seize sont **exactement** le contenu
de `.pa2-koerper` : les quatre onglets, les deux filtres, l'en-tête de jour. Et
`[planung.woche-vorschlagen]`, qui vit dans l'EN-TÊTE au bureau, **n'est pas dans
la liste** — il n'a pas disparu. Le découpage de la liste épouse au nœud près la
frontière du tiroir. Aucune autre cause ne produirait ce découpage-là.

## Le banc sait rougir

Une garde qu'on ajoute sans la voir rougir ne garde rien, et une garde qui se
compare à elle-même reste verte. Le même contrôle est donc rejoué sur une
feuille synthétique où la poignée reste cachée au téléphone : il rend `none` et
s'allumerait. Le contrôle est sensible, il n'est pas décoratif.

## Ce que ce banc garde désormais

Il n'y avait **aucune** garde sur l'atteignabilité de ces quatre onglets au
téléphone : `wortlaut-474-portrait.test.js` garde la FORME du tiroir, pas le fait
que son contenu reste joignable. Un futur lot pouvait cacher la poignée sans
qu'un seul rouge s'allume. Les quatre maillons sont maintenant tenus ensemble —
les onglets dans le corps, le corps caché, le corps ouvert montré, la poignée
visible. **Garde ajoutée, aucune affaiblie.**

## Ce que je n'ai pas fait, et pourquoi

**Je n'ai pas touché `src/styles.js`** (O1 depuis 21 h 20), ni `App.jsx`. Je ne
route rien vers O1 non plus : il n'y a pas de cause à y corriger.

**Je ne redessine pas le tiroir.** On pourrait soutenir que la poignée « Öffnen »
de la branche bureau ne dit pas qu'elle contient les quatre onglets du planning.
C'est une question de conception, tranchée par le Wortlaut 343 et le Wortlaut 474,
pas un défaut mesuré — et un audit ne se transforme pas en conception d'un module
sans contrat.

## Ce qui part ailleurs

Rien à corriger, mais un constat qui vaut au-delà de ma ligne, et qui touche
**les neuf autres entrées** de la même liste que je n'ai pas examinées (cloches,
chat, datencenter, dokumentation, push, `nav.faden-*`) : la recette de X16 mesure
`VISIBLE` là où son Soll dit `ATTEIGNABLE`. Tant que le relevé n'ouvre pas les
dépliants, tiroirs et `<details>` de l'écran, **tout contenu replié au téléphone
sera compté comme une action perdue**. Écrit en `BLANCS.jsonl` sous
`BLANC-O3-X16-ATTEIGNABLE-01`, à l'adresse de la ligne qui mesure.
