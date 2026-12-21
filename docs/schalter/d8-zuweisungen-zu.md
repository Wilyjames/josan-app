# Interrupteur `d8:zuweisungen_zu` (D8 étape 6, 14.11.2026)

- Clé : `app_config.read_from["d8:zuweisungen_zu"] = "an"`. Absente = AUS = aujourd'hui.
- Migration : `20261113433090` (étape 6 du plan D8, `travail/A.mig/D8-PLAN.md` sur le bus).
- Sous AN, la garde `trg_000_d8_zu` (BEFORE INSERT/UPDATE/DELETE sur `zuweisungen`) refuse toute écriture
  d'une session CLIENT (JWT présent, rôle ≠ service_role) : 42501 « zuweisungen ist stillgelegt (D8) ».
  Cela vaut aussi à travers les RPC security definer appelées par un client (schicht_bestaetigen, rpc_schicht_antwort…).
- Passent toujours : service_role, sessions sans JWT (migrations, semis), et les écritures INDUITES (pg_trigger_depth() > 1 : déclencheur d'une autre table, cascade ON DELETE des FK). Une Schicht ou un Mitarbeiter liés à une zuweisung se modifient et se suppriment donc toujours sous AN.
- Qui perd quoi : un client ne peut plus écrire `zuweisungen`. En prod la table a 0 ligne (personne n'y écrit).
  En staging, 1 ligne connue : sa confirmation par RPC serait refusée (voulu : arrêt). Aucune ligne supprimée.
- Ordre : allumer `d8:ohne_zuweisungen` d'abord, puis celle-ci ; staging d'abord. Éteindre : retirer la clé.
- Banc : `src/__tests__/d8-1114/d8-e6-zuweisungen-zu-pglite.test.js`.
