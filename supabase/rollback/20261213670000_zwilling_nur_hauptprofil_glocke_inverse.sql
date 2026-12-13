-- =============================================================================
-- INVERSE de 20261213670000_zwilling_nur_hauptprofil_glocke : les corps d'hier, mot pour mot
-- (zwilling_hauptprofil_konten : 20261213110000 ; glocke_empfaenger : 20261029180800). Rien d'effacé.
-- =============================================================================

create or replace function public.zwilling_hauptprofil_konten(p_profil text)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(p.id order by p.id), '{}'::uuid[])
    from public.profiles p
   where p_profil = any (public.zwilling_buero_profile())
     and p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole = p_profil;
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
         (coalesce(p.role, '') <> 'mitarbeiter' and (p.drole = substr(p_an, 7) or p.drole = 'master'))
         or substr(p_an, 7) = any (coalesce(p.droles, '{}')) or 'master' = any (coalesce(p.droles, '{}'))
       else false
     end
$$;
