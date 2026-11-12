# T22 — Fin des doubles écritures : le plan, domaine par domaine

M2.t-serveur, 12.11.2026. Le plan est versionné dans `docs/schalter/T22-PLAN.json` (ordre, état d'aujourd'hui, étape, bancs d'égalité, preuve staging en lecture seule, pose, retour, blocage). Le banc `src/__tests__/m2-t22/t22-plan-gleichheit.test.js` le tient vrai par rapport au code.
**Aucune bascule ici.** Le levier existe déjà : `app_config.read_from`. Ce que fait A, staging d'abord, la prod sur décision du propriétaire :

1. **notifications** : poser `read_from["notifications:kv"] = "aus"`. `kvAus` coupe la copie blob. Preuve juste avant : `glocke_kv_paritaet()` = 0 écart, et les bancs k4 sont verts.
2. **planung** : vérifier ou poser `schreib_zeile.plan_week` et `schreib_zeile.plan_index` = `"ein"`. La copie blob passe alors au serveur.
3. **verwaltung** : à préparer. Il faut d'abord un lot client qui câble `kvAus("verwaltung")`.
4. **lohn** : bloqué tant que `lohn_stundensaetze` n'est pas mesuré égal au blob (sinon l'écran montre des taux vides). La paie ne se corrige jamais par SQL.
5. **verlauf** : bloqué. La fonction `konfig` refuse `verlauf` (FAUTE envoyée à son propriétaire).

chat, kraftstoff, ln et material restent sur le KV : leur branche tables est obsolète, ou ils n'en ont pas, et ils n'écrivent pas en double. `dateien` suit son propre plan.
Retour pour chaque étape : la valeur d'avant. Le cache client se relit en 5 min.
