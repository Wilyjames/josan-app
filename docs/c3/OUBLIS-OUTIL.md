# Garde-fou « ZÉRO OUBLI » — `scripts/c3-oublis/oublis.mjs` (A5, compte 3, 19.12.2026)

Outil seul (aucun code d'app). Node sans dépendance, n'utilise que git. Successeur de `docs/plan-1217/outils/oublis.sh`.

## Lancer (à chaque ronde, sous surveillant)
```
git fetch -q origin
node --import <chemin>/paie-garde.wache.mjs scripts/c3-oublis/oublis.mjs [--md] [--cles] [--tous] \
     [--prod <sha>] [--essai <ref>] [--bus <ref>] [--depuis 2026-12-12] [--fetch] [--repo <dossier>]
```
Défauts : prod = 1re ligne de `docs/plan-1217/PROD-SHA` sur `origin/reprise/plan-1217` ; essai = `origin/reprise/pose-1218-n-essai` ; depuis = 2026-12-12. Durée ≈ 5 min (≈ 1300 branches).

## Ce qu'il calcule
Pour chaque branche `origin/*` (dernier commit ≥ depuis ; bus et essai exclus) : ancêtre de la prod ? de l'essai ? sinon le nombre de commits hors essai (`git rev-list --count`, sans contenu ; `git cherry` écarté car son patch-id porte sur le diff entier) vs essai (+ / −) et « fichiers ≠ essai » (fichiers changés par la branche depuis sa base commune avec l'essai, hors paie, qui diffèrent encore de l'essai).

Verdicts reconnus (lus par `git show <bus>:docs/plan-1217/<fichier>`) :
- `compte3/VERDICTS-OUBLIES.md` et `compte3/verdicts/*.md` : ligne `| branche | sha | verdict | …` avec verdict non vide ;
- `LIVRAISON-COMPLETE.md` §A (toutes les sections sauf « ## B. ») : ligne de tableau dont la 1re cellule est la branche et qui porte un mot de verdict ;
- `PRETS.md`, `compte2/PRETS.md`, `compte3/MESSAGES-C3.md` : ligne PRÊT/REFUS/REMPLAC/ARCHIV qui cite la branche (sha = 1er sha qui suit le nom) ou le sha de sa pointe ;
- `controle/FILE-PROD.tsv` (sortie de `lot_fini.py`) et `REGISTRE-ZERO-OUBLI.tsv` : toute ligne qui cite la branche (mêmes registres que `controle_strict.py`) ;
- `coord-compte1/LOTS-OUBLIES.md` : sections INTÉGRÉ / REMPLACÉ / ARCHIVE / REFUSÉ seulement (« À VÉRIFIER » et « EN COURS » ne valent pas verdict).

États : `DEDANS-ESSAI`, `DEDANS-PROD`, `VERDICT`, **`PERIME`** (tous les verdicts portent un autre sha que la pointe actuelle = branche bougée après son verdict), **`SANS-VERDICT`**. La ligne `TOTAL` donne les compteurs ; le nombre SANS VERDICT va dans le POINT.

`--cles` : clés `concept: fix: perf: planspiel: hotfix: innen: autopilot: v2:` écrites en littéral dans `src/` de l'essai (hors paie, hors `__tests__` et `*.test.*`) et absentes de LIVRAISON-COMPLETE §B, des noms de fiches `docs/schalter/` (`:`/`_` → `-`) et du texte des fiches → `CLE-SANS-REGISTRE`.

## Paie
Jamais lue. Chaque nom est testé par `estPaie` (`PAIE_NAME /i || /(^|\/)lohn/i`) AVANT toute lecture ; chaque `git diff` / `git grep` porte les exclusions complètes (`:(exclude,icase,glob)**/lohn*`, `**/lohn*/**`, `src/modules/lohn`, `src/lib/woche.js` + les autres noms des règles). Un fichier de paie d'une branche n'est ni compté ni nommé.

## Banc
`scripts/c3-oublis/__tests__/oublis.test.mjs` — dépôt git temporaire, branches factices (6 tests : classement, faux verdicts, commits/fichiers/paie, `--cles`, sortie `--md`, contre-épreuves). Exige le surveillant (NODE_OPTIONS). Contre-épreuve manuelle faite : classement saboté → 4/6 rouges.

## Relevé du jour
`docs/c3/oublis-1219-1108.md` (11:08Z / 12:08 Berlin) : 1311 branches · dedans essai 904 · dedans prod 5 · verdict 352 · **PÉRIMÉ 22 · SANS VERDICT 28** · clés : 347 lues, 1 sans registre (`fix:planspiel_texte_1219`).
