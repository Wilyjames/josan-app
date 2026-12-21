# Interrupteur `d8:ohne_zuweisungen` (D8, 14.11.2026)

- Clé : `app_config.read_from["d8:ohne_zuweisungen"] = "an"`. Absente = AUS = aujourd'hui.
- Migrations : `20261113433070` (étape 3 ①) et `20261113433080` (③, push_nicht_stoeren_lage) du plan D8 (`travail/A.mig/D8-PLAN.md` sur le bus).
- Sous AN, trois déclencheurs ne lisent ni n'écrivent plus `zuweisungen` :
  `schicht_version_sync` (schichten trg_50), `schicht_storno_benachrichtigen` (schichten trg_70),
  `presence_genehmigt_pruefen` (presence trg_60).
- `zuweisungen` a 0 ligne en prod (mesure M4, 14.11 00:36Z) : AN ne change rien de visible.
  L'événement `schicht.version_erhoeht` part dans les deux positions.
- Qui perd quoi : personne (la table est vide). Aucun droit, aucune donnée.
- Allumer : staging d'abord, après la pose et les sondes. Éteindre : retirer la clé.
- Banc : `src/__tests__/d8-1114/d8-e1-schichten-presence-pglite.test.js`.
- 433080 : sous AN, `push_nicht_stoeren_lage` (push-dispatch) ne compte plus une Schicht « en service » par `zuweisungen`,
  seulement par `schicht_zeilen` (comme aujourd'hui, puisque `zuweisungen` est vide). Banc : `src/__tests__/d8-1114/d8-e3-push-nicht-stoeren-pglite.test.js`.
