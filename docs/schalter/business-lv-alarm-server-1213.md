# business:lv_alarm_server_1213 — l'alarme LV « Verbrauch » au serveur (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, HAUT 3)** : l'alarme LV n'était calculée que dans le navigateur (LvWaechter), chez un profil qui écrit `projekte` et qui a l'app ouverte. Personne de connecté, pas d'alarme.

- **AN** (et `waechter_uhr.aktiv`) : `public.n3_lv_verbrauch_ticken` (pg_cron `n3-lv-verbrauch`, chaque jour 05:23 UTC) lit `state:projekte` et `state:nachtraege`, calcule la règle de `lvVerbrauch1213.js` (mêmes ids, titres, textes, priorités), pose les cloches à `dispo:projektmanager` et `dispo:chefin` (règle `glocke_empfaenger` de l'app), met le chiffre à jour en place et **retire** (jamais efface) ce qui n'est plus dû. Plafond 500 cloches par passage. LvWaechter n'émet ni ne retire plus la famille `lv-verbrauch:*`.
- **AUS** : `{lauf: "aus"}` avant toute lecture ; le navigateur garde la famille (sous `business:lv_verbrauch_alarm_1213`).
- L'alarme « payée » (`lv-alarm:*`) reste au navigateur : elle sonne toujours plus tard que celle-ci (les LN payés sont une partie des LN saisis).
- **Droits** : `SECURITY DEFINER`, `search_path ''`, exécutable par personne (seul le job l'appelle).
- **Migration** : `supabase/migrations/20261213200000_n3_lv_verbrauch_server.sql` ; inverse `supabase/rollback/20261213200000_n3_lv_verbrauch_server_inverse.sql` (refuse tant que la clé est AN ; n'efface aucune cloche).
- **Retour** : `read_from["business:lv_alarm_server_1213"]` ≠ « an ».

Banc : `src/__tests__/n3-circuits-1213/a-lv-verbrauch-server-pglite.test.js`.
