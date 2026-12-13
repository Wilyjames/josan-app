-- =============================================================================
-- 20261213696300 · N1 — LES CANAUX D'UN COMPTE DÉSACTIVÉ (S-KOMM-10) SURVIVENT AU PROFIL PRINCIPAL (décision Z1 13.12).
-- 20261213670100 (HF2) a re-posé eigene_meldungs_kanaele() depuis le corps de 20261029180800 ; la tête d'avant était
-- 20261111423130, qui portait la garde S-KOMM-10 : sous komm:konto_inaktiv_zu AN, un compte désactivé n'a plus de canal.
-- Cette garde était perdue. Corps = celui de 670100, mot pour mot, + la garde de 423130 (même texte, qualifié).
-- search_path vidé (le corps est entièrement qualifié ; SECURITY DEFINER).
-- Dépend de 20261111423030 (komm_schalter_an), 20261111423130 (komm_konto_aktiv), 20261213670100 (fonctions du profil
-- principal). Banc : src/__tests__/n1-reseau-1213/n1-kanaele-konto-inaktiv-pglite.test.js.
-- ADDITIF : une fonction re-posée (droits conservés). Inverse : supabase/rollback/ (le corps de 670100, mot pour mot).
-- =============================================================================

create or replace function public.eigene_meldungs_kanaele()
returns text[]
language sql
stable
security definer
set search_path = ''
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
  -- S-KOMM-10 (423130, interrupteur komm:konto_inaktiv_zu) : un compte désactivé n'a plus de canal — garde perdue par 670100, remise
  where not (public.komm_schalter_an('komm:konto_inaktiv_zu') and not public.komm_konto_aktiv())
$$;
