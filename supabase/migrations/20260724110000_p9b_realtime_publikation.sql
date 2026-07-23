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
