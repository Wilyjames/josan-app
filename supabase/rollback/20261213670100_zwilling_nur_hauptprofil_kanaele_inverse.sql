-- =============================================================================
-- INVERSE de 20261213670100_zwilling_nur_hauptprofil_kanaele : le corps d'hier (20261111423130, garde S-KOMM-10 comprise), mot pour mot.
-- Rien d'effacé.
-- =============================================================================

create or replace function public.eigene_meldungs_kanaele()
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(array_agg(distinct k), '{}'::text[])
  from (
    select 'konto:' || lower(p.email) as k from public.profiles p
      where p.id = auth.uid() and p.email is not null
    union all
    select 'dispo:' || d from public.profiles p,
      unnest(array[case when coalesce(p.role, '') = 'mitarbeiter' then null else p.drole end]
             || coalesce(p.droles, '{}')) as t(d)
      where p.id = auth.uid() and d is not null and d <> ''
    union all
    select 'ma:' || m.source_key from public.profiles p
      join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = auth.uid() and m.source_key is not null
    union all
    select 'global'
  ) s
  -- S-KOMM-10 (interrupteur komm:konto_inaktiv_zu) : un compte désactivé n'a plus de canal
  where not (public.komm_schalter_an('komm:konto_inaktiv_zu') and not public.komm_konto_aktiv())
$$;
