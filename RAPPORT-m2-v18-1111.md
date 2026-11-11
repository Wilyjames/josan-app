# RAPPORT — M2.v18 (postes n°41–42) · preuves des parcours 086 à 100

**Arbre jugé : 2a8b95bc09** (candidate du train 30, `origin/claude/coord-trains-27-28-pamhni`). Branche : `m2/v18-1111`, partie de cette tête.
Je TROUVE et je PROUVE ; je ne corrige aucun fichier de l'app. Mes seuls fichiers : `docs/PREUVES-1111/NNN.md`, ce rapport, et des bancs neufs `src/__tests__/preuves-1111/`.

## Fait

- Lu : `coord/bus-1111:PROTOCOLE.md`, `m2/chef-preuves-1111:CONSIGNE-PREUVES-1111.md` (avenants 1, 2, 3), `coord/uebergabe:CHEFS-1111/{groupe-7.md, REPRISE-PAR-A-1111.md, train-30.md, TETES-1111.md}`, `annuaire/A.md` du bus, et les 15 rapports `docs/PARCOURS-1111/086..100.md` sur leurs branches.
- Dressé la liste des fautes des 15 parcours et, pour chacune, son état d'après les sources.
- **D'ABORD l'ancestralité** (avenant 1 pt 3) : `git merge-base --is-ancestor <hash> 2a8b95bc09` pour chaque hash de correctif cité. 37 hashes testés.
- Rejoué les 65 bancs `.rouge` des 15 parcours sur l'arbre jugé (un seul passage, worktree détaché @2a8b95bc09).
- Essai des bancs sur la branche du correctif, un passage par branche (avenant 3 pt 2 : un essai par faute suffit ; les bancs d'une même branche partent ensemble — c'est le même essai, moins cher).
- **P096-04 (BLOQUANTE) jugée en premier** : banc NEUF écrit, joué, verdict rendu. Voir `docs/PREUVES-1111/096.md`.

## Ce que l'ancestralité a montré, et qui commande tout le reste

Le train 30 (`train-30.md`) a fondu 26 branches. **Presque aucune des branches qui portent les correctifs des parcours 086–100 n'en fait partie** :
- hors du train : `a/corr-verwaltung-1111` (096 : 8 fautes), `a/lot-c-sid-1111` (086, 091, 095, 098, 099, 100 : non prise, « K retravaille »), `a/rev-components-1111` (093-F2, non prise), `a/rev-dispoteam-1111`, `a/rev-notifications-1111`, `a/rev-datencenter-1111`, `a/rev-dokumentation-1111`, `a/rev-fuhrpark-1111`, `a/rev-unterkunft-1111`, `a/rev-ln-1111`, `a/rev-smart-1111`, `a/rev-abwesenheit-1111`, `a/corr-g3-divers-1111`, `a/rev-lib-1111`.
- dans le train, mais à une tête PLUS ANCIENNE que le correctif (wagon pris « à la tête dite WAGON PRÊT ») : `rev-verlauf` @3804f57b8e (les correctifs P100-03 `0ac2191c4f` et P100-05 `2af3435417` sont postérieurs), `rev-statistik` @548967f091, `rev-notifications` @7c72f48c2e (P087-F4 `15b755d165` postérieur).
- dans le train : `a/fix-planmerge-1111` @d868851dc4 (P091-1, BLOQUANT), `a/fix-lib-1111` @fbe3ab299d (P070-01/04/09/10, famille de P100-06/02/09/10), `a/rev-ma-design` @ee97bdcdd5 qui apporte `corr-antraege` @189766bac2 (P095-Q1), et le hash de P092-1 @57b0ae46c0.

C'est la leçon de M2.v01 confirmée sur 15 parcours de plus : sur la candidate, ce qui est rouge ne l'est pas parce qu'une correction fondue serait fausse, mais parce que la correction n'est pas encore fondue.

## Tableau de compte par parcours

| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 096 | 10 | 8 | 0 | 0 | 8 | 0 (1 banc neuf écrit pour la bloquante ouverte) | 2 | 0 |
| 086–095, 097–100 | — | — | — | — | — | — | — | *en cours, voir POINT D'ARRÊT* |

## Bancs joués (liste + codes nus)

| passage | arbre / branche | fichiers | commande | code nu |
|---|---|---|---|---|
| P096-04, banc neuf | 2a8b95bc09 | `src/__tests__/preuves-1111/p096-04-erstschreiben-part-rueckfall.rouge.test.js` | `TZ=Europe/Berlin npx vitest run <fichier>` | **1** (rouge voulu : la faute est présente ; témoin ③ vert) |
| bancs du parcours 096 | `a/corr-verwaltung-1111` @ba22cc43e (worktree détaché) | `src/__tests__/parcours-096-1111/` (3 fichiers, 6 tests) | `TZ=Europe/Berlin npx vitest run src/__tests__/parcours-096-1111/` | **0** |

## Bancs neufs écrits (mes fichiers)

- `src/__tests__/preuves-1111/p096-04-erstschreiben-part-rueckfall.rouge.test.js` — P096-04, BLOQUANT sur un monde neuf. Affirme le comportement juste, donc rouge tant que la faute est ouverte.

## Tête jugée

`2a8b95bc09` — « train 30 : artefacts refabriqués, bloc monat de notationRepository.stellungnahmeSpeichern, greffes après la 3.2 (lots A, B, F) ».

## POINT D'ARRÊT

Parcours 096 jugé (la BLOQUANTE P096-04 d'abord, comme demandé). Rejeu des 65 bancs des 15 parcours sur l'arbre jugé en cours ; essais par branche de correctif à suivre, puis les 14 autres fichiers `docs/PREUVES-1111/`.
