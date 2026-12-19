-- Inverse de 20261218595000_v2_dossier_grund.sql (compte 2, correctif F40 S1) : rend à public.v2_dossier_verbotene_schluessel le
-- corps de 20261218540000 (paie, motif d'absence par mot-clé, ligne G6), à l'identique. Ne retire que ce que la migration a posé
-- (les deux lignes S1). Aucune donnée touchée.
create or replace function public.v2_dossier_verbotene_schluessel(p jsonb)
returns boolean language sql stable set search_path = '' as $$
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
                  where k ~* '(lohn|gehalt|paie|stundensatz|lohnsatz|brutto|netto|verdienst|abwesenheitsgrund|abwesenheit_grund|abwesenheitsart|krank|urlaub|motiv)'
                     or (k ~* '(wohnort|wohnadresse|wohnsitz|heimatort|anschrift|privatadresse)'   -- G6
                         and coalesce((select value ->> 'v2audit:g6_wohnort_1218' from public.app_config where key = 'read_from'), '') = 'an'));
$$;
revoke all on function public.v2_dossier_verbotene_schluessel(jsonb) from public, anon, authenticated;
