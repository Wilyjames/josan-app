-- =============================================================================
-- TEST 1 (13.08) — CETTE MIGRATION FAISAIT ÉCHOUER `npm run test:db`.
--
-- `supabase_realtime` est une publication PROVISIONNÉE PAR SUPABASE : elle
-- n existe pas dans un Postgres nu. Le harnais d invariants (scripts/db-test.mjs)
-- monte un PGlite en mémoire, applique les 43 migrations — et s arrêtait ici
-- avec « publication \"supabase_realtime\" does not exist ». Conséquence
-- mesurée : les douze groupes d assertions A→L (RLS, notifications, heures
-- agrégées, event_log) n étaient JAMAIS exécutés. Une suite entière dans le noir.
--
-- Les ajouts ci-dessous se gardaient déjà de `duplicate_object` ; l intention
-- d idempotence était là, elle n avait pas prévu une base sans Supabase autour.
-- Sur un vrai projet Supabase, ce bloc ne fait RIEN (la publication existe).
-- =============================================================================
do $$ begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end $$;

-- =============================================================================
-- 20260724110000_p9b_realtime_publikation.sql — P9b : temps réel v2 (24.07).
-- Jusqu'ici seul app_state (le KV) était dans la publication supabase_realtime :
-- les navigateurs ne voyaient les changements qu'à travers le cahier partagé.
-- La bascule lecture tables exige que les tables ELLES-MÊMES émettent leurs
-- changements. postgres_changes respecte la RLS : chaque abonné ne reçoit que
-- les lignes qu'il a le droit de lire (WALRUS).
-- Idempotent : chaque ajout est protégé (duplicate_object → no-op).
-- =============================================================================
do $$ begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.konversationen;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.konversation_teilnehmer;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.nachrichten;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.schichten;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.zuweisungen;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.kraftstoff_anfragen;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.kraftstoff_transaktionen;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.tankbelege;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.fahrzeuge;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.fahrzeug_zuordnungen;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.baustellen;
exception when duplicate_object then null; end $$;
