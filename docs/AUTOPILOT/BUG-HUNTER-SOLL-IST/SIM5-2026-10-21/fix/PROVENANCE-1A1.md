# « Istzeit fehlt » reposé en 1:1 — et pourquoi la première pose ne pouvait pas passer

> **POUR LE TRAIN 4 : prendre `456df84a0` (`sim5/provenance-1a1`), PAS
> `3c627ae95`, qui insérait. Sur `sim5/korrektur-kosten`, `3c627ae95` est
> défait — la séquence des messages est expliquée dans
> `fix/POUR-LE-TRAIN-4-LIRE-CECI.md`.**

## La doctrine est fermée, et la phrase entre

Mot de le propriétaire, relayé par la principale (23.10) :

> « Oui : sans Istzeit, la journée se paie sur le plan, avec l'avertissement
> "Istzeit manquante" sur le Stundenzettel. »

Ma question ouverte au lot Istzeiten — *faut-il encore payer sur le plan quand le
relevé obligatoire manque ?* — est donc **tranchée : oui.** La phrase n'est plus
un pis-aller en attendant un changement de calcul : **elle est la règle.** Le
calcul ne bouge pas d'un centime, et il ne doit pas bouger.

## Ce que j'avais raté, et c'était ma propre règle

`3c627ae95` posait le helper et le rendu **dans** `NachweisTab.jsx`, par trois
hunks qui **insèrent** : `+5` en l.19, `+12` en l.34, `+24` en l.462. Le fichier
passait de 643 à 684 lignes.

Or cet écran est **cité par numéro de ligne** dans `docs/AUTOPILOT/VT2609`
(ANKER-LECTEUR-*, BE-PLAN…). J'ai compté moi-même : **202 citations** par mon
motif (la coordination en compte 277 avec le sien — l'ordre de grandeur est le
même et le verdict identique), dont **159 sur la seule ligne 309**, et d'autres
sur 32, 37, 54, 169, 198, 273, 617. Les décaler, c'est **périmer silencieusement
toutes ces citations** : personne ne voit un rouge, et chaque lecteur qui suit
une citation atterrit une ligne à côté.

« REMPLACER, JAMAIS INSÉRER » valait donc **aussi pour cet écran**. J'avais
vérifié `nachweis.js` (1373 lignes avant, 1373 après — celui-là était bon) et
pas celui-ci. La coordination l'a vu ; j'ai vérifié son affirmation avant de la
croire, et elle est exacte.

## La forme reposée

| fichier | avant | après | ce qui change |
|---|---|---|---|
| `src/modules/lohn/components/IstzeitFehltHinweis.jsx` | — | 61 l. | **fichier neuf** : le helper `tageOhneIstzeit` et le rendu |
| `src/modules/lohn/components/NachweisTab.jsx` | **644** | **644** | deux lignes **étendues sur place** |
| `src/modules/lohn/nachweis.js` | **1373** | **1373** | deux lignes **remplacées sur place** |
| `src/i18n.auto.js` | 69 022 | 69 027 | cinq langues, une clé par bloc |

Dans `NachweisTab.jsx`, rien n'est ajouté qu'**en fin de ligne existante** :

- **l.21** — l'import, à la suite de celui de `../nachweis.js` ;
- **l.464** — `<IstzeitFehltHinweis n={n} />`, à la suite de la ligne qui ferme
  le bloc du n°138, exactement là où la phrase doit se lire.

Vérifié **par l'acte, pas seulement par le compte** : la **l.309** porte toujours
`data-anker="lohn-nachweis-azk"` (l'ancre des 159 citations) et la **l.617**
toujours `data-anker="lohn-nachweis-azk-korrektur"`.

## Rouge d'abord, et le rouge était précis

Le banc a été écrit **contre la forme visée** avant qu'elle existe, et joué :

```
 × ⑧ une journée payée SANS relevé porte `aufIst: false`
 × ⑩ la phrase existe dans les CINQ langues, le jour même
 × ⑪ elle ne juge pas le montant et ne s'affiche qu'après le Stichtag
 × ⑫ et NachweisTab.jsx NE BOUGE PAS D'UNE LIGNE — l'invariant, gardé ici
 Test Files  1 failed (1)      Tests  4 failed | 8 passed (12)
```

Un détail qui compte : la première version lisait le fichier neuf sans filet, et
son absence faisait tomber **tout le describe** — les sept cas de **mesure**
n'avaient plus tourné. Un rouge qui emporte ses voisins ne dit plus lequel des
deux est en cause. La lecture est donc tolérante (`try/catch → ""`), et le rouge
est redevenu **spécifique**.

Après la pose : **19/19 vert** sur les deux bancs (12 + 7).

## ⑫ est la vraie nouveauté, et elle garde plus que ce commit

Le cas ⑫ ne garde pas « mon correctif ». Il garde **l'invariant du fichier** :
645 éléments de ligne, l'ancre de la l.309, celle de la l.617, et la forme
« en fin de ligne » du rendu. Le jour où n'importe qui insérera une ligne dans
`NachweisTab.jsx`, il rougira — et c'est le seul endroit du dépôt qui le dise.
Les 202 citations ne se gardaient jusqu'ici tout seules nulle part.

## Voisins rejoués

- **n°337** (le dictionnaire) : **25/25 vert**, et c'est à vérifier plutôt qu'à
  supposer. Sur la base `origin/sim5/train-3-compo` il est vert aussi — le rouge
  `ro: 7` que je portais a été corrigé sur le train. Ma traduction roumaine
  (`lipsește`, qui porte ses signes) n'ajoute aucun candidat : **vert avant,
  vert après.**
- `src/modules/lohn`, `src/modules/durchfuehrung`, n°138 et
  `u5-4-total-sagt-was-fehlt` : relevé joint.

## Ce qui n'est pas de moi, et reste ouvert

`App.jsx` est à O1 ; je n'y touche pas. La preuve d'écran revient à Lohn. Et la
cause du zéro d'octobre reste non lue sur les pièces : voir
`fix/CAUSE-DU-ZERO-SUR-PIECES.md` — cette phrase-ci avertit d'une **provenance**
et n'explique **aucun** zéro.
