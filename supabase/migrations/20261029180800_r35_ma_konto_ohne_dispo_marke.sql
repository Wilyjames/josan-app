-- =============================================================================
-- r35 (28.10.2026, Inhaber-Entscheid via Koordination) — EIN KONTO MIT
-- role = 'mitarbeiter' IST EIN MITARBEITER, AUCH WENN ES EINE DISPO-MARKE TRÄGT.
-- =============================================================================
-- Befund Q4 (c), gemessen auf der Prod-Konstellation role = mitarbeiter,
-- drole = qm, droles = {} : rollen_von und custom_access_token_hook kennen die
-- Regel schon (role = mitarbeiter → ['mitarbeiter'], die Marke zählt nicht).
-- Vier Funktionen lasen die Marke trotzdem ROH :
--   · app_state_drole() gab 'qm' → app_state_matrix_urteil sprach (false statt
--     null) und verweigerte dem Konto fünf Schlüssel, die jeder MA direkt
--     schreibt (state:nichtkonformitaeten, notifstatus, notifv2, qualis,
--     tankbelegzuordnung) ;
--   · eigene_meldungs_kanaele / glocke_profile_des_kontos gaben ihm den Kanal
--     « dispo:qm », glocke_empfaenger('dispo:qm') zählte es zu den Empfängern
--     der QM-Glocke — Dispo-Avis an einen MA.
-- Hier lesen alle vier drole/droles nicht, wenn role = 'mitarbeiter'. Sonst
-- unverändert (Fassungen aus 20261016090000, 20260912200000, 20261022223000,
-- 20261029130200). KEINE Daten : die Marke am Konto entfernt der Deploy-Agent,
-- getrennt und mit OK des Inhabers. Bank : r35-ma-mit-drole-pglite.
-- Wiederholbar : create or replace (Rechte der Funktionen bleiben).
--
-- ROLLBACK : die vier Fassungen aus den genannten Migrationen neu einspielen.
-- =============================================================================

create or replace function public.app_state_drole()
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when coalesce(p.role, '') = 'mitarbeiter' then null
              else nullif(btrim(coalesce(p.drole, '')), '') end
    from public.profiles p
   where p.id = auth.uid()
   limit 1;
$$;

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
      unnest(array[p.drole] || coalesce(p.droles, '{}')) as t(d)
      where p.id = auth.uid() and d is not null and d <> ''
        and coalesce(p.role, '') <> 'mitarbeiter'
    union all
    select 'ma:' || m.source_key from public.profiles p
      join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = auth.uid() and m.source_key is not null
    union all
    select 'global'
  ) s
$$;

create or replace function public.glocke_empfaenger(p_an text)
returns setof uuid
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select p.id from public.profiles p
   where p.aktiv
     and case
       when p_an like 'konto:%' and substr(p_an, 7) <> '' then
         p.id::text = substr(p_an, 7)
       when p_an = 'ma:*' then
         p.role = 'mitarbeiter'
       when p_an like 'ma:%' then
         p.mitarbeiter_id = substr(p_an, 4) and substr(p_an, 4) <> ''
       when p_an = 'dispo' then
         p.role = 'disposition'
       when p_an like 'dispo:%' and substr(p_an, 7) <> '' then
         coalesce(p.role, '') <> 'mitarbeiter'
         and (p.drole = substr(p_an, 7) or substr(p_an, 7) = any (coalesce(p.droles, '{}'))
              or p.drole = 'master' or 'master' = any (coalesce(p.droles, '{}')))
       else false
     end
$$;

create or replace function public.glocke_profile_des_kontos(p_uid uuid)
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(array_agg(distinct k), '{}'::text[])
  from (
    select 'dispo:' || d as k from public.profiles p,
      unnest(array[p.drole] || coalesce(p.droles, '{}')) as t(d)
      where p.id = p_uid and d is not null and d <> ''
        and coalesce(p.role, '') <> 'mitarbeiter'
    union all
    select 'ma:' || coalesce(nullif(p.mitarbeiter_id, ''), m.source_key) from public.profiles p
      left join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = p_uid and coalesce(nullif(p.mitarbeiter_id, ''), m.source_key) is not null
  ) s
$$;
