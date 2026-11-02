# n°337 ⑧ · le roumain a sept valeurs nues pour un plafond de six

## Le rouge, mot pour mot

```
AssertionError: {"fr":9,"tr":13,"pl":9,"ro":7}: expected { fr: 9, tr: 13, pl: 9, ro: 7 }
  to deeply equal { fr: 9, tr: 13, pl: 9, ro: 6 }
    - "ro": 6,
    + "ro": 7,
 ❯ src/modules/koordination/__tests__/n337-…-ihre-zeichen.test.js:1212:44
```

## Sur quelles bases, et nues

| tête | ce qu'elle est | la clef | n°337 ⑧ |
|---|---|---|---|
| `3f46457fe` | tête d'Istzeiten | présente (5 langues) | **1 failed \| 24 passed**, `"ro": 7` |
| `b77cf3921` | ma tête **avant** la fusion de r26 | présente | **1 failed \| 24 passed**, identique |
| `origin/sim5/korrektur-r26` | la branche que j'ai fusionnée | **absente** (0) | pas ce rouge |
| `origin/sim5/train-2` | le train | **absente** (0) | pas ce rouge |

Worktrees détachées, banc joué seul, `--maxWorkers=1`. Le plafond l.1116 est
`{ fr: 9, tr: 13, pl: 9, ro: 6 }` sur les trois têtes : **il n'a pas bougé**, c'est
le compte qui a monté.

Commit qui pose la valeur, trouvé par `git log -S` :
`8b8ae15bf` — « ORDRE 1 (22.10, 23 h) : le Lohnmanager regle l'AZK a la main … sweep rot 0 ».
Le Gate Sweep ne joue pas ce banc : d'où « rot 0 » de bonne foi, et le rouge quand même.

## Les sept candidats roumains, nommés

| valeur | mot dénoncé |
|---|---|
| `Acest ecran nu poate executa acest pas.` | `executa` |
| `Mediana din` | `Mediana` |
| `Doar colegul solicitat poate accepta sau refuza` | `refuza` |
| `Cont de carburant ajustat` | `ajustat` |
| `Multi-profil` | `Multi` |
| `revendica` | `revendica` |
| **`Cont de timp de lucru ajustat manual`** | **`ajustat`** ← la septième |

## Ce que le détecteur n'accuse PAS

`Cont de timp de lucru ajustat manual` est **du roumain correct**. `cont` est
neutre singulier : le participe s'accorde en `ajustat`, **sans signe**. Ce que le
détecteur lui oppose sont d'**autres formes du paradigme**, que le dictionnaire
porte toutes :

```
Reajustarea după o schimbare de plan
… pot fi ajustate manual la realitatea de pe șantier
Ajustați manual toate informațiile …
… sumă ajustată la ruta standard …
Trageți pentru a ajusta dimensiunea
```

Le garde est un **balayage de famille à plafond**, pas un verdict mot à mot : il
lève un soupçon, et c'est au lot de dire si le mot est légitimement nu. Il l'est.

## Le remède, mesuré — et il fait BAISSER le plafond

Deux lignes :

1. `n337-mots-legitimes.js` l.49 → `ro: new Set(["planifica", "ajustat"])`
2. le plafond l.1116 → `ro: 6` **devient** `ro: 5`

Le `5` n'est pas choisi, il est **compté** : légitimer `ajustat` retire **deux**
candidats des sept — `Cont de carburant ajustat` (déjà parmi les six tolérées) et
la nouvelle. Restent `executa`, `Mediana`, `refuza`, `Multi`, `revendica`.

Joué dans une worktree jetable sur `3f46457fe` : **Tests 25 passed (25)**.

Relever le plafond à `7` aurait été masquer un rouge — un interdit de la
campagne. Le baisser à `5` est le contraire : la digue se **resserre**.

## Pourquoi je ne le pose pas

Le remède touche les **deux fichiers de garde d'un autre lot** (la liste des mots
légitimes et le plafond du n°337), et c'est l'ORDRE 1 d'Istzeiten qui a introduit
la clef. C'est son arbitrage. Je le porte mesuré et prêt ; un mot suffit.
