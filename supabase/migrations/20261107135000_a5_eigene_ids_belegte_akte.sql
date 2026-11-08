-- =============================================================================
-- AUDIT-DROITS A5 ② (06.11.2026, lot admin-a5) — UN SECOND COMPTE SUR UNE FICHE
-- DÉJÀ OCCUPÉE NE REÇOIT PLUS L'IDENTITÉ DU SALARIÉ.
-- =============================================================================
-- BEFUND : la garde C12 (« ein Konto je MA-Akte », 20261031123800) est à
--  l'arrêt par défaut (scharf = false tant que la liste LOS-D1 n'est pas
--  bereinigt — geste de A). Pendant ce temps, app_state_eigene_ids() et
--  app_state_eigener_name() résolvaient un compte par profiles.mitarbeiter_id
--  (texte) / ma_von_source / ma_von_name : un 2e compte posé sur la fiche
--  d'Anna ÉTAIT Anna (ses parts KV, ses écritures « à son nom »).
--  profil_mitarbeiter_ziel refuse déjà, lui, de lier (mitarbeiter_uuid) une
--  fiche occupée : « on ne devine jamais ». Les deux fonctions d'identité ne
--  suivaient pas cette règle.
--
-- WAS : un compte SANS mitarbeiter_uuid ne se résout par le texte (id KV,
--  source, nom) que si la fiche n'est pas déjà tenue par un AUTRE compte actif :
--   · un autre compte actif porte mitarbeiter_uuid = la fiche résolue ; ou
--   · un autre compte actif porte le même mitarbeiter_id et il est plus
--     ancien (created_at, puis id).
--  Sinon : identité vide (aucun id, aucun nom). Le premier compte garde son
--  identité ; le doublon n'en a plus. Un compte AVEC mitarbeiter_uuid garde
--  la résolution d'avant (le lien a été posé par profil_mitarbeiter_ziel,
--  qui exige déjà une fiche libre).
--  Indépendant de C12 : quand A la met scharf, rien ne change ici.
--
-- BASE DES DÉFINITIONS (verdict C.aud-droits 20261106T213435Z, règle de B) :
--  droits-fuites B1 (20261106120000), qui fait foi. Ses deux gardes
--  « case when not public.app_state_ma_sitzung() then … end » sont GARDÉES :
--  une session Mitarbeiter ne se résout jamais par le nom (fail-closed T2 « a »).
--  La seule différence avec 120000 est « and not app_state_profil_akte_belegt ».
--  La même garde s'applique à ma_von_name dans app_state_profil_akte_belegt.
--  Tient sans le lot droits-fuites (app_state_ma_sitzung existe depuis
--  20261027035900) et avec lui. Pose : dans l'ordre des numéros (120000
--  AVANT 135000) — reposer 120000 après effacerait la garde « belegt ».
-- NICHT GEÄNDERT : signature, droits d'exécution, policies.
-- ROLLBACK : réappliquer les deux fonctions de 20261106120000 (droits-fuites B1),
--  ou, sans ce lot, §1 de 20261027040100_app_state_eigen.sql (les deux
--  create or replace function app_state_eigene_ids / app_state_eigener_name).
-- Bank : src/__tests__/audit-droits/a5-zweitkonto-auf-fremder-akte-pglite.test.js
-- =============================================================================

create or replace function public.app_state_profil_akte_belegt(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select exists (
    select 1
      from public.profiles p
      join public.profiles o
        on o.id <> p.id and coalesce(o.aktiv, true)
      left join public.mitarbeiter m
        on m.id = coalesce(public.ma_von_source(p.mitarbeiter_id),
                           case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
     where p.id = p_profil
       and p.mitarbeiter_uuid is null
       and ((m.id is not null and o.mitarbeiter_uuid = m.id)
            or (nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
                and btrim(o.mitarbeiter_id) = btrim(p.mitarbeiter_id)
                and (o.created_at, o.id) < (p.created_at, p.id))));
$$;
revoke all on function public.app_state_profil_akte_belegt(uuid) from public, anon, authenticated;
comment on function public.app_state_profil_akte_belegt(uuid) is
  'A5 (06.11.2026) : vrai si le compte, sans mitarbeiter_uuid, désigne par texte une fiche déjà tenue par un autre compte actif (lié par uuid, ou même mitarbeiter_id et plus ancien).';

create or replace function public.app_state_eigene_ids()
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(array_agg(distinct i) filter (where i is not null and i <> ''), '{}')
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),
                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
    cross join lateral unnest(array[p.mitarbeiter_id, m.source_key,
                                    regexp_replace(coalesce(m.source_key, ''), '^ma:', ''), m.id::text]) as t(i)
   where p.id = auth.uid() and coalesce(p.aktiv, true)
     and not public.app_state_profil_akte_belegt(p.id);
$$;

create or replace function public.app_state_eigener_name()
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select nullif(lower(btrim(coalesce(m.name, case when not public.app_state_ma_sitzung() then p.name end, ''))), '')
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),
                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
   where p.id = auth.uid() and coalesce(p.aktiv, true)
     and not public.app_state_profil_akte_belegt(p.id)
   limit 1;
$$;
revoke all on function public.app_state_eigene_ids() from public, anon;
revoke all on function public.app_state_eigener_name() from public, anon;
grant execute on function public.app_state_eigene_ids() to authenticated, service_role;
grant execute on function public.app_state_eigener_name() to authenticated, service_role;
