# fix:hausregeln_wirken_1223 — chaque règle de la maison (Projektierung) agit (C2-EINSTELLEN, 23.12.2026)

**Clé** : `read_from["fix:hausregeln_wirken_1223"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration.
**Recommandation : AN.** Aux valeurs standard, aucun calcul ne change. Une valeur de la maison ne peut être que plus stricte que la règle (bornes de `regelwerk.js`).

**Retour / Rückweg** : « aus » ou absente → les calculs et l'écran d'hier, à l'identique. Les valeurs restent en base.

## Le défaut (mesuré)

L'écran « Rechenregeln des Hauses » offrait trois règles que le calcul ne lisait pas (ou pas partout) :

| Règle | Avant | Clé AN |
|---|---|---|
| Kleinste Sicherheitsfrist bei bis zu drei Versicherten | jamais lue | la plus longue des deux Fristen vaut (Selbstsicherung) |
| Höchste Geschwindigkeit im Nachbargleis mit Absperrposten | lue pour la voie, pas pour le plan des Absperrposten | lue aux deux endroits |
| Warngeber je Richtung, mindestens | jamais lue | plus de champ, une phrase le dit |

Preuve : `src/__tests__/c2-einstellen-1223/hausregeln-wirken.test.js`.
