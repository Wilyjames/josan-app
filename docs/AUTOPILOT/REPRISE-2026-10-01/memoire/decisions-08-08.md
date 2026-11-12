---
name: decisions-08-08
description: Les quatre arbitrages de le propriétaire du 08.08.2026 qui closent les questions ouvertes de la campagne des 500 scénarios
metadata: 
  node_type: memory
  type: project
  originSessionId: 81a92691-43c7-42cf-b18e-d803a1970623
  modified: 2026-08-07T23:43:39.152Z
---

Arbitrages rendus le 08.08.2026, à la clôture de la campagne des 500 scénarios ([[format-execution-500]]). Gravés dans `src/__tests__/entscheidungen.08-08.test.js` — ne pas les défaire en croyant corriger un oubli.

1. **QR scanné deux fois → REFUSÉ.** La règle vivait au fond du repository ; elle est devenue pure (`einheitSaldo` / `einheitDraussen` / `einheitFehler` dans `material/logic.js`) et l'écran la fait valoir avant le formulaire. Corollaire trouvé en chemin : l'écran jugeait par **article**, pas par **unité** — tenir le cône n° 7 empêchait de prendre le n° 8.

2. **Règle de Zuschlag désactivée → le Nachweis garde le taux du GABARIT, pas 0 %.** Le gabarit est la référence du document client ; éteindre une règle de *paie* ne réécrit pas le taux imprimé. Aucun code changé — la divergence Nachweis/Lohn est **voulue**, elle est documentée dans `lohn/nachweis.js`.

3. **Journées annulées → elles quittent la liste de la Durchführung.** Le juge est `statusWirkung(e.status)`, **jamais `e.wirk`** : une Schicht simplement non confirmée porte `zaehlt:false` elle aussi et doit rester constatable. Sortent : `Storniert`, `Ausfallschicht unbezahlt`. Restent : `Ausfallschicht bezahlt` (le constat commande la paie) et `Ausfallschicht` (décision ouverte). Ce qui sort s'affiche à l'écran.

4. **La Geschäftsführung (`chefin`) entre dans le domaine d'écriture `kraftstoff`** — c'était la seule porte de `SCHREIB_BEREICHE` qui l'excluait.

**Why:** ces quatre points étaient les seules questions que la campagne laissait ouvertes ; sans eux le code portait des comportements « peut-être défectueux » impossibles à trancher seul.

**How to apply:** toute relecture future de ces quatre endroits doit citer cette décision avant de proposer un changement. Voir aussi [[wortlaut-fait-foi]].
