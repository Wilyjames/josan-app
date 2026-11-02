-- =============================================================================
-- M01/M04 (Audit Welle 2, 26.10.2026) — profiles, telle que la plateforme la porte
-- =============================================================================
-- public.profiles existait AVANT la première migration (créée à la console,
-- 20260717000000_baseline_dev ne la pose que « si absente », en version dev).
-- Le manifeste (scripts/db-manifest.mjs vergleich) mesuré le 26.10 : une base
-- RECONSTRUITE depuis le dépôt diffère de Staging sur profiles et seulement là
-- (hors dérives nommées dans supabase/baseline/manifest-abweichungen.json) :
--   · RLS désactivée (Staging : activée) — sur une base neuve, tout compte
--     authentifié lisait TOUS les profils ;
--   · policies « self read » (auth.uid() = id) et auth_admin_liest_profile
--     (hook JWT de supabase_auth_admin) absentes ;
--   · contrainte profiles_email_key (UNIQUE) absente ;
--   · profiles_role_check et NOT NULL sur email/role absents — NON rattrapés
--     ici : une trentaine de bancs PGlite (src/__tests__, db-test) posent des
--     profils role='dispo' ou sans email, que la plateforme refuserait. Écart
--     accepté et nommé dans supabase/baseline/manifest-abweichungen.json,
--     jusqu'à ce que ces jeux d'essai parlent le vrai contrat.
-- Cette migration rattrape la reconstruction de ce qui PROTÈGE (RLS, policies,
-- unicité). Sur une base qui porte déjà tout
-- (Staging, et la production attendue identique), CHAQUE pas est un no-op :
-- tout est gardé par une lecture du catalogue.
--
-- ROLLBACK (base reconstruite seulement — sur Staging/Prod ces objets
-- préexistaient, NE PAS les retirer) :
--   alter table public.profiles disable row level security;
--   drop policy if exists "self read" on public.profiles;
--   drop policy if exists auth_admin_liest_profile on public.profiles;
--   alter table public.profiles drop constraint if exists profiles_email_key;
-- =============================================================================
do $$
begin
  if not (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass) then
    alter table public.profiles enable row level security;
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'self read') then
    create policy "self read" on public.profiles for select using (auth.uid() = id);
  end if;

  if exists (select 1 from pg_roles where rolname = 'supabase_auth_admin')
     and not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'auth_admin_liest_profile') then
    create policy auth_admin_liest_profile on public.profiles for select to supabase_auth_admin using (true);
  end if;

  if not exists (select 1 from pg_constraint where conrelid = 'public.profiles'::regclass and conname = 'profiles_email_key') then
    alter table public.profiles add constraint profiles_email_key unique (email);
  end if;

end $$;
