-- =============================================================================
-- 20261213670100 · ZWILLING — LES CANAUX D'UN COMPTE SUIVENT AUSSI LE PROFIL PRINCIPAL (Z1 HOTFIX 2 ; clé
-- fix:nur_hauptprofil_1213, AUS par défaut ; décision Z1 13.12). Fiche : docs/schalter/fix-nur-hauptprofil-1213.md.
-- Dépend de 20261213121300 (zwilling_hp_konto_profile, zwilling_hp_konten). Banc :
-- src/modules/tagesbericht/__tests__/hotfix-profil-1213-transversal-pglite.test.js (②).
--
-- eigene_meldungs_kanaele() (corps le plus récent : 20261111423130, garde S-KOMM-10 comprise ; correction Z1 avant pose) : les canaux par lesquels un compte lit une ligne de cloche SANS
-- destinataire (policy notifications_select de Q7, 20261213210100) — « dispo:<d> » pour drole ET chaque droles.
-- AN : « dispo:<profil du bureau> » seulement pour les profils dont le compte est le Träger résolu (zwilling_hp_konto_profile :
-- choisi par la propriétaire → profil principal → secondaire hors direction) ; un profil du bureau résolu à PERSONNE garde
-- les comptes d'hier (comme glocke_empfaenger, 670000 : aucune cloche perdue) ; un profil hors bureau : comme hier.
-- konto:, ma:, global : inchangés. Évaluée une fois par requête (InitPlan de la policy).
-- ADDITIF : une fonction re-posée (droits d'hier conservés). Inverse : son corps d'hier.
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
        and (not public.zwilling_nur_hauptprofil_an()                     -- AUS : la liste d'hier
             or not (d = any (public.zwilling_buero_profile()))           -- hors bureau : comme hier
             or cardinality(public.zwilling_hp_konten(d)) = 0)            -- résolu à personne : comme hier
    union all
    select 'dispo:' || h from unnest(public.zwilling_hp_konto_profile(auth.uid())) h   -- AN : les profils dont je suis le Träger
      where public.zwilling_nur_hauptprofil_an()
    union all
    select 'ma:' || m.source_key from public.profiles p
      join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = auth.uid() and m.source_key is not null
    union all
    select 'global'
  ) s
  -- S-KOMM-10 (interrupteur komm:konto_inaktiv_zu, 20261111423120/423130) : un compte désactivé n'a plus de canal — gardé (Z1 13.12, t1)
  where not (public.komm_schalter_an('komm:konto_inaktiv_zu') and not public.komm_konto_aktiv())
$$;
