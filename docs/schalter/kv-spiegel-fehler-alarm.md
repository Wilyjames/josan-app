# `kv.spiegel_fehler_alarm` — G42 : une alarme pour les échecs des miroirs KV → tables (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["kv.spiegel_fehler_alarm"]` = « ein ». Toute autre valeur ou absente = « aus », AUCUNE écriture. Serveur : `supabase/migrations/20261113433230_g42_kv_spiegel_fehler_alarm.sql` (`kv_spiegel_fehler_alarm()`, pg_cron « kv-spiegel-fehler-alarm » toutes les heures, minute 17).

**Profil** : Chefin / Administrator (Empfänger dispo:chefin der Glocke) — Betrieb, keine fachlichen Daten.

**Ce que fait la clé** : « ein » : compte les nouvelles lignes de `kv_spiegel_fehler` depuis le dernier passage ; s'il y en a, UNE cloche agrégée (nombre, première/dernière heure à Berlin, domaines et sqlstates) — jamais le message Postgres ni la ligne refusée — puis avance la mémoire `kv_spiegel_fehler_alarm_stand`. Sans nouvelle ligne : aucune cloche.

**État prod (relevé COORD 19.12 05:32Z)** : « ein » (allumée).

**Rückweg** : `update public.app_config set value = value - 'kv.spiegel_fehler_alarm' where key = 'read_from';` → la fonction rend « aus » et n'écrit rien. Les cloches déjà posées restent (simples avis).

**Banc** : `src/__tests__/zero-g42-1111/kv-spiegel-fehler-alarm-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
