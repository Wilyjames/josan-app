-- =============================================================================
-- INVERSE de 20261213696300_n1_kanaele_konto_inaktiv : le corps de 20261213670100 CORRIGÉE (garde S-KOMM-10 comprise, Z1 13.12
-- après l'audit t6 Q7z), mot pour mot. Rien d'effacé. Jouer cet inverse ne rend jamais ses canaux à un compte désactivé.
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
