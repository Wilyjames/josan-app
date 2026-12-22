# fix:frist_entfernen_1222 — « Entfernen » einer Frist ohne Standardwert meldet keinen falschen Fehler mehr

**Clé** : `read_from["fix:frist_entfernen_1222"] = "an"` — livrée **AUS** (absente). Client seulement :
`src/modules/zwillingRegler/etape7/stand.js` (`reglerPorten().fristSetzen`). Lot C2-PLAN-REGLER, 22.12.2026.

**Profil** : Geschäftsführung et Administrator (droit inchangé). Aucune migration, aucune paie.

**Empfehlung: an**

## Le défaut
Enlever une Frist sans valeur de départ : `zwilling_frist_setzen` l'enlève et répond « null ». La porte prenait ce vide pour un échec :
l'écran disait « Nicht gespeichert », et le geste manquait au Verlauf de l'app.

## Ce que fait la clé AN
Pour un enlèvement (valeur vide) dont l'appel a réussi, la réponse vide vaut « entfernt », et le geste s'écrit au Verlauf. Un vrai refus,
une coupure ou une réponse vide pour une valeur POSÉE restent des échecs.

## Rückweg
**Rückweg** : clé à « aus » ou absente → la réponse d'hier.

**Banc** : `src/modules/zwillingRegler/etape7/__tests__/frist-entfernen-1222.test.js`.
