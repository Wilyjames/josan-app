-- =============================================================================
-- M3 konto-fix 1208 (B3) — LA CLOCHE « ma:<id> » TROUVE AUSSI LE COMPTE RELIÉ PAR SON UUID.
-- =============================================================================
-- glocke_empfaenger('ma:<id>') ne cherchait que profiles.mitarbeiter_id = <id>.
-- Un compte relié à la fiche par mitarbeiter_uuid seulement — un compte
-- Disposition qui porte une fiche (relié par « Umhängen », admin-accounts), ou
-- un compte dont l'id KV a une autre graphie (« ma:<id> », uuid) — ne recevait
-- AUCUNE cloche adressée à sa fiche. Branche ma: élargie :
--   or p.mitarbeiter_uuid = ma_von_source(<id>)
-- (même résolution que profil_mitarbeiter_ziel). Le reste du corps est celui de
-- 20261029180800 (r35), mot pour mot. La fonction Edge notify suit la même
-- règle (même branche).
-- Aucune donnée touchée. Rejouable (create or replace ; droits inchangés).
-- INVERSE : supabase/rollback/20261208005200_glocke_ma_auch_uuid_inverse.sql
-- Banc : src/__tests__/m3-konto-fix-1208/glocke-ma-uuid-pglite.test.js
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
         substr(p_an, 4) <> ''
         and (p.mitarbeiter_id = substr(p_an, 4)
              or (p.mitarbeiter_uuid is not null
                  and p.mitarbeiter_uuid = public.ma_von_source(substr(p_an, 4))))
       when p_an = 'dispo' then
         p.role = 'disposition'
       when p_an like 'dispo:%' and substr(p_an, 7) <> '' then
         (coalesce(p.role, '') <> 'mitarbeiter' and (p.drole = substr(p_an, 7) or p.drole = 'master'))
         or substr(p_an, 7) = any (coalesce(p.droles, '{}')) or 'master' = any (coalesce(p.droles, '{}'))
       else false
     end
$$;
