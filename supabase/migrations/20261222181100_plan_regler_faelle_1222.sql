-- =============================================================================
-- AU-6.14 (audit du 22.12.2026, C2-PLAN-REGLER) — ESSAYER UN TITULAIRE, UNE SUPPLÉANCE OU UNE DISTRIBUTION AVANT DE VALIDER.
-- Clé commune planspiel:plan_konzept_1222 (AUS : 55000, rien n'est rendu ; aucune fonction existante n'est touchée).
-- Rend, par profil et par règle de la file des cas (zwilling_fakten) : combien sont ouverts maintenant, combien sont nés dans les
-- quatre dernières semaines, et la durée médiane jusqu'à la fermeture. `seit` : le plus ancien cas de la file (moins de quatre
-- semaines : l'écran le dit).
--   · LECTURE SEULE (stable), aucune table neuve ; Leitung seulement (zwilling_darf_regeln).
--   · Que des nombres : jamais un titre, un nom, un objet, un identifiant de cas.
-- Inverse : supabase/rollback/20261222181100_plan_regler_faelle_1222_inverse.sql
-- =============================================================================
create or replace function public.zwilling_faelle_vier_wochen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_res jsonb;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if coalesce((select c.value ->> 'planspiel:plan_konzept_1222' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'Ausgeschaltet' using errcode = '55000';
  end if;
  with z as (
    select f.regel, f.inhaber, f.offen, f.erste_am >= now() - interval '28 days' neu,
           case when not f.offen and f.geschlossen_am is not null then extract(epoch from (f.geschlossen_am - f.erste_am)) / 3600.0 end dauer
      from public.zwilling_fakten f where f.offen or f.erste_am >= now() - interval '28 days'
  ), g as (
    select 'profil' art, p.profil wer, z.offen, z.neu, z.dauer from z cross join lateral (select distinct unnest(z.inhaber) profil) p
    union all
    select 'regel', z.regel, z.offen, z.neu, z.dauer from z where z.regel is not null
  ), s as (
    select g.art, g.wer, jsonb_build_object('offen', count(*) filter (where g.offen), 'neu', count(*) filter (where g.neu),
             'median_h', round((percentile_cont(0.5) within group (order by g.dauer) filter (where g.neu))::numeric, 1)) w
      from g group by g.art, g.wer
  )
  select jsonb_build_object('tage', 28, 'gemessen_am', now(), 'seit', (select min(f.erste_am) from public.zwilling_fakten f),
      'profil', coalesce((select jsonb_object_agg(s.wer, s.w) from s where s.art = 'profil'), '{}'::jsonb),
      'regel', coalesce((select jsonb_object_agg(s.wer, s.w) from s where s.art = 'regel'), '{}'::jsonb))
    into v_res;
  return v_res;
end;
$$;
revoke all on function public.zwilling_faelle_vier_wochen() from public, anon;
grant execute on function public.zwilling_faelle_vier_wochen() to authenticated, service_role;
