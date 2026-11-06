# glocke-pose, ligne d'état

Kit de pose de 20261106140200, sur la branche `coord/glocke-pose`, partie de `03af31c40`.

## 06.11.2026, push 1 : RENDU + BLOQUÉ partiel

- Kit : `docs/AUTOPILOT/VT2609/LAUF-4/POSE-GLOCKE-140200/` (KIT.md, kontrolle.json, rollback.sql).
- Banc : `src/__tests__/anrufen/glocke-pose-kit-pglite.test.js`, 5/5. Mutants 4/4 tués : rollback sans glocke_meldungen, droit ouvert dans le rollback, colonne de contenu dans un contrôle, contrôle qui écrit.
- **BLOQUANT :** 20261106120500 (droits-fuites) redéfinit aussi glocke_meldungen (masque médical ⑩). Posé après lui, 140200 l'efface. Voie proposée : une migration de composition 140300 (KIT.md §6). À trancher par le coordinateur.
