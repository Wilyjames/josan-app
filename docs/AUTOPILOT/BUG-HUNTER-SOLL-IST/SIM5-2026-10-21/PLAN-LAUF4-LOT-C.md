# LAUF 4 · la chaîne préparée — RIEN N'EST LANCÉ

Demandé par le coordinateur cloud : « prépare la liste de tes générateurs et
leur ordre, sans rien lancer ». Ce fichier est **de la lecture seule**. Aucun
générateur n'a tourné, aucun artefact n'est touché, et rien ne tournera avant
la parole de Wilfrid dans ma session.

J'attends en plus de lui le sha de `sim5/train-2` : le coordinateur compose
cette tête (train-2-base + S010 + conf2 v3 + RES-MUET + plan_woche 130000 + O1
Doppelbelegung, et la variante + Istzeiten) et dit de **ne pas** jouer la
chaîne sur `train-2-base` seul.

## Pourquoi la chaîne tourne « une fois par train »

Le banc le dit lui-même (`src/__tests__/lauf4/liens.test.js`, en-tête) : « un
fichier fabriqué est fonction de l'arbre entier et non du lot : la chaîne
tourne une fois par train, chez le poseur. » C'est pour cela qu'elle ne se joue
pas sur une base partielle.

## Les trois générateurs, leur cible, leur mode de contrôle

| ordre | générateur | écrit | mode qui n'écrit RIEN |
|---|---|---|---|
| ① | `scripts/v10/lauf4/kontrollen.mjs` | les jours du drehbuch, `ANKER-LECTEUR-KONTROLLE-TABLE.json` | **`--pruefen`** (compare seulement) |
| ② | `scripts/v10/lauf4/liens.mjs` | `LIENS-LAUF-4.json`, `LIENS-PLAN.json` | **`--zeige <porte\|fait>`** (montre, n'écrit rien) |
| ③ | `scripts/v10/lauf4/leser-anker-poser.mjs` | l'artefact des ancres lecteur (prend `--lots`) | **aucun mode de contrôle évident** |

`liens.mjs` importe `balayen` du Gate Sweep (« une porte se lit ici exactement
comme le balayage la lit ») : il dépend donc du moteur du Gate Sweep, ce qui
place `kontrollen` avant lui et le Gate Sweep en dernière vérification.

## Comment je prouverais l'additivité — et c'est le point

Les modes de contrôle changent tout : **l'additivité se prouve AVANT d'écrire.**

1. `kontrollen.mjs --pruefen` et `liens.mjs --zeige` d'abord : ils disent
   l'écart sans toucher au disque. Si un lien ou un contrôle **disparaît** à ce
   stade, je m'arrête et je l'écris — aucune écriture n'aura eu lieu.
2. Seulement si l'écart est purement additif : relancer en mode écriture, puis
   `git diff --stat` puis `git diff` ligne à ligne sur chaque artefact, et
   compter les lignes **retirées**. Zéro ligne retirée = additif prouvé.
   Toute ligne retirée doit être justifiée une par une, ou je m'arrête.
3. ③ n'ayant pas de mode de contrôle, c'est lui qui demande le plus de soin :
   son additivité ne peut se prouver qu'**après coup**, par le diff git. Je le
   joue donc en dernier, seul, sur un arbre propre, pour que son diff soit
   lisible sans bruit.
4. Bancs : `src/__tests__/lauf4` entier + `src/__tests__/gate-sweep`,
   `--maxWorkers=1`.

## Deux choses que je ne ferai pas

- **Aucun `--help`, aucun essai « pour voir »** : les consignes le proscrivent
  nommément, et deux outils de cette maison ont déjà coûté cher pour ça.
  `src/diagnose/*.json` seulement par son outil.
- **Aucune rature pour faire passer un banc.** Un lien ou un contrôle qui
  disparaît est un arrêt, pas une ligne à supprimer. Le banc ⑨ de `liens`
  prévoit d'ailleurs qu'un rouge puisse se réparer **en fusionnant le socle**
  plutôt qu'en régénérant : si c'est le cas, régénérer serait précisément la
  faute à éviter.

## Et une réserve que je maintiens

J'ai fait **trois fautes en trois passages** sur mon propre outil de couverture,
toutes de la même famille : avoir re-dérivé ce que la maison avait déjà au lieu
d'importer son lecteur. Ici, les générateurs touchent des artefacts que des
bancs citent **par ligne**. Je serais plus sûr avec quelqu'un qui relit mon
additivité qu'en la signant seul.
