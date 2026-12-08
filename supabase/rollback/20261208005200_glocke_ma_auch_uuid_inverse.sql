-- =============================================================================
-- INVERSE de 20261208005200_glocke_ma_auch_uuid.sql — JAMAIS JOUÉ D'OFFICE (à la main).
-- Rend glocke_empfaenger tel que 20261029180800 (r35) l'a posé, à l'octet. Aucune donnée.
-- =============================================================================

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
         (coalesce(p.role, '') <> 'mitarbeiter' and (p.drole = substr(p_an, 7) or p.drole = 'master'))
         or substr(p_an, 7) = any (coalesce(p.droles, '{}')) or 'master' = any (coalesce(p.droles, '{}'))
       else false
     end
$$;
