# SCRIPTS-WACHE — les 3 scripts c2 sous le surveillant de paie (I162, 19.12.2026)

**Base** : tête d'essai `reprise/pose-1218-n-essai` @ 7f29601cca. Surveillant : `scripts/paie-garde.wache.mjs` et
`scripts/paie-garde.mjs`, pris de `origin/reprise/c-paie-scripts-1219` @ 6389f71fe3. Copiés par `git show` dans le
scratchpad, **non commis**.

## Contrôle

| Script | Nom testé avant lecture | git grep | Sous le surveillant (`node --import …/paie-garde.wache.mjs <script> --check`) |
|---|---|---|---|
| `scripts/c2-gate-sweep/gate-sweep-gesperrt.mjs` | oui : `istPaie` (scripts/lib/paie-pfad.mjs) dans readdirSync, readFileSync, statSync, lstatSync, openSync, avant d'importer le moteur ; puis le filtre `PAIE_EINTRAG` | aucun | `gate-sweep.gesperrt.json : aktuell` · **[wache] 31667 lectures, 0 paie** · code 0 |
| `scripts/c2-gate-sweep/lauf4-paie-gesperrt.mjs` | oui : `istPaie` sur chaque chemin lu dans les JSON (il ne lit que des JSON du dépôt, aucun source) | aucun | `code-anker…` et `kontrollen.paie-gesperrt.json : aktuell` · **[wache] 40 lectures, 0 paie** · code 0 |
| `scripts/c2-gate-sweep/inventar-outils.mjs` | oui : `istPaie(rel)` avant `readFileSync` (une entrée de paie est notée « PAIE (non lu) ») | aucun : `git grep` n'y figure que dans une regex de relevé | `RELEVE.md : aktuell` · **[wache] 49 lectures, 0 paie** · code 0 |

## Le filtre des scripts comparé à PAIE_NAME

Sur tous les fichiers de `git ls-files`, la règle des scripts (`PAIE_PFAD`) **couvre tout ce que PAIE_NAME
nomme**, à 0 près. Elle écarte aussi 8 fichiers de plus (6 docs `LOHN-*` / `Lohn.json`, `LohnAusgleichHinweis.jsx`,
`LohnkostenAblage.jsx`) : elle est donc plus stricte. Aucun des scripts ne lance `git grep` : PAIE_AUSSCHLUSS n'a pas
d'objet ici.

**Aucune ligne de code changée** : les 3 scripts appliquaient déjà la règle. Ce fichier en est la preuve.

## Bancs des scripts, sous le surveillant (chaque fichier seul, `--maxWorkers=1`)

| Banc | UTC | Berlin |
|---|---|---|
| `src/__tests__/c2-gate-sweep-gesperrt-1219.test.js` | 4/4, [wache] 265 lectures, 0 paie | 4/4, 0 paie |
| `src/__tests__/c2-inventar-outils-1219.test.js` | 2/2, [wache] 265 lectures, 0 paie | 2/2, 0 paie |
| `src/__tests__/c2-lauf4-paie-gesperrt-1219.test.js` | 3/3, [wache] 266 lectures, 0 paie | 3/3, 0 paie |
