# TEST-ULTIME — FLAKY REGISTRY

| unité/sonde | fingerprint identique ? | résultat 1 | résultat 2 | divergences | hypothèses | état | défaut |
|---|---|---|---|---|---|---|---|

Règle :
- 1 divergence : enregistrer et re-prouver différentiellement ;
- 2 divergences sans changement pertinent : `FLAKY_INVESTIGATION_REQUIRED` ;
- un retry heureux n'efface pas un FAIL ;
- `DONE` interdit tant qu'une ligne `FLAKY_INVESTIGATION_REQUIRED` reste ouverte.
