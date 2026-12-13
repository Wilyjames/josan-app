-- =============================================================================
-- 20261213670000 · ZWILLING — LE PROFIL PRINCIPAL AUSSI POUR LES CLOCHES (Z1 HOTFIX 2, revue transversale ;
-- clé fix:nur_hauptprofil_1213, AUS par défaut). Fiche : docs/schalter/fix-nur-hauptprofil-1213.md.
-- Dépend de 20261213121300 (zwilling_hp_konten, zwilling_nur_hauptprofil_an). Banc :
-- src/modules/tagesbericht/__tests__/hotfix-profil-1213-transversal-pglite.test.js.
--
-- Revue (13.12) — ce qui distribue encore par profil sans suivre le Träger résolu :
--   · glocke_empfaenger(p_an) (corps de 20261029180800) : depuis Q7 (20261213210100) le SEUL endroit qui décide quel
--     compte reçoit sa copie d'une cloche « dispo:<profil> ». Hier : drole = profil, OU le profil dans droles, OU tout
--     compte master — le compte maître à 15 profils recevait toutes les cloches de tous les profils.
--     AN : pour un profil du bureau, les comptes résolus par zwilling_hp_konten (choisis par la propriétaire, sinon
--     profil principal, sinon secondaire hors direction). Profil résolu à personne : la liste d'hier (aucune cloche
--     perdue). Toute autre adresse (konto:, ma:, dispo, dispo:<hors bureau>) : inchangée.
--   · zwilling_hauptprofil_konten(p) (corps de 20261213110000 ; cloches rattachées au catalogue, zwilling_glocke_ziele) :
--     drole seul, sans le Träger choisi — un profil sans titulaire principal (Fuhrpark, Kraftstoff, Unterkunft…) ne
--     sonnait chez personne. AN : zwilling_hp_konten.
-- ADDITIF : deux fonctions re-posées (droits d'hier conservés par create or replace). Inverse : leurs corps d'hier.
-- =============================================================================

create or replace function public.zwilling_hauptprofil_konten(p_profil text)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_nur_hauptprofil_an() then public.zwilling_hp_konten(p_profil)
              else (select coalesce(array_agg(p.id order by p.id), '{}'::uuid[])
    from public.profiles p
   where p_profil = any (public.zwilling_buero_profile())
     and p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole = p_profil) end;
$$;

create or replace function public.glocke_empfaenger(p_an text)
returns setof uuid
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  with hp as (   -- clé AUS ou adresse hors « dispo:<profil du bureau> » : aucune ligne, zwilling_hp_konten n'est pas appelée
    select x.id
      from (select 1 where public.zwilling_nur_hauptprofil_an() and p_an like 'dispo:%'
                       and substr(p_an, 7) = any (public.zwilling_buero_profile())) an_
      cross join lateral unnest(public.zwilling_hp_konten(substr(p_an, 7))) x(id)
  ), alt as (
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
  )
  select hp.id from hp
  union all
  select alt.id from alt where not exists (select 1 from hp);
$$;
