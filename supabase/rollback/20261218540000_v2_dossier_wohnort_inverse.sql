-- Inverse de 20261218540000_v2_dossier_wohnort.sql (AUDIT §19 G6) : rend à public.v2_dossier_verbotene_schluessel le corps de
-- 20261218490000 (paie et motif d'absence seulement, immutable). Aucune donnée touchée.
create or replace function public.v2_dossier_verbotene_schluessel(p jsonb)
returns boolean language sql immutable set search_path = '' as $$
  with recursive t(v) as (
    select coalesce(p, '{}'::jsonb)
    union all
    select c.v from t, lateral (
      select e.value as v from jsonb_each(case when jsonb_typeof(t.v) = 'object' then t.v else '{}'::jsonb end) e
      union all
      select a.value from jsonb_array_elements(case when jsonb_typeof(t.v) = 'array' then t.v else '[]'::jsonb end) a
    ) c
  )
  select exists (select 1 from t, jsonb_object_keys(case when jsonb_typeof(t.v) = 'object' then t.v else '{}'::jsonb end) k
                  where k ~* '(lohn|gehalt|paie|stundensatz|lohnsatz|brutto|netto|verdienst|abwesenheitsgrund|abwesenheit_grund|abwesenheitsart|krank|urlaub|motiv)');
$$;
revoke all on function public.v2_dossier_verbotene_schluessel(jsonb) from public, anon, authenticated;
