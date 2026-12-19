# besoins/registre — preuves de test du compte 2 pour `scripts/v2-registre/registre.mjs --tests` (C2-CODIERT-GETESTET, I77)

- Quoi : les résultats des 54 bancs des 17 lots du compte 2, une ligne par banc, au format que lit le script
  (`<chemin> :: Tests …`, registre.mjs:110-115) : `tests-c2-utc.txt` (TZ=UTC) et `tests-c2-berlin.txt` (TZ=Europe/Berlin).
  Chaque banc joué seul, `--maxWorkers=1`. 49 sur la pose n `e1a1bffb40`, 5 recalés sur `reprise/c2-codiert-getestet-1219`.
- Utilisation (compte 1, au moment où la pose n devient la production) :
  `node scripts/v2-registre/registre.mjs --prod <pose n en prod> --integration <suivante> --tests docs/plan-1217/compte2/besoins/registre/tests-c2-utc.txt,docs/plan-1217/compte2/besoins/registre/tests-c2-berlin.txt`
- Effet (simulé, prod = pose n) : 15 lots « getestet » ; `ansicht/karte` et `pilot` restent « integriert » (un résultat « failed » lu) —
  voir docs/plan-1217/audit/CODIERT-GETESTET-C2.md §4.
- Ordre : après la fusion de `reprise/c2-codiert-getestet-1219` (les 5 bancs recalés), sinon 3 lots de plus lisent un rouge.
