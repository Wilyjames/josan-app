-- =============================================================================
-- INVERSE de 20261203000300_netz_messung_2.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que zwilling:messung_1203 est « an » (éteindre D'ABORD).
-- Rend netz_messung(int) au corps de 20261203000100 À L'OCTET (mêmes droits). Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'zwilling:messung_1203' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261203000300 refusé : zwilling:messung_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.netz_messung(p_tage int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date;
  v_von timestamptz;
  v_bis timestamptz;
  v_tage int := coalesce(p_tage, 30);
begin
  if not public.netz_messung_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (zwilling:messung_1203)' using errcode = '55000';
  end if;
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Messung liest die Geschäftsführung' using errcode = '42501';
  end if;
  if v_tage < 1 or v_tage > 90 then
    raise exception 'Zeitraum ungültig (1 bis 90 Tage)' using errcode = '22023';
  end if;
  v_heute := public.tagesbericht_heute();
  v_von := (v_heute - (v_tage - 1))::timestamp at time zone 'Europe/Berlin';
  v_bis := (v_heute + 1)::timestamp at time zone 'Europe/Berlin';
  return (
    with fertig as (
      select v.ablauf_id, v.nr, coalesce(v.funktion_id, '') funktion_id, v.frist,
             (v.geschlossen_am at time zone 'Europe/Berlin')::date am,
             public.netz_messung_werktage((v.eroeffnet_am at time zone 'Europe/Berlin')::date, (v.geschlossen_am at time zone 'Europe/Berlin')::date) wt
        from public.netz_motor_vorgaenge v
       where v.stand = 'geschlossen' and v.geschlossen_am >= v_von and v.geschlossen_am < v_bis
         and v.grund in ('erledigt', 'fakt_da')
    ),
    offen as (
      select coalesce(v.funktion_id, '') funktion_id, count(*)::int offen, count(*) filter (where v.frist < v_heute)::int ueberfaellig
        from public.netz_motor_vorgaenge v where v.stand = 'offen' group by 1
    ),
    je_funktion as (
      select f.funktion_id, count(*)::int n,
             percentile_disc(0.5) within group (order by f.wt) median_wt,
             round(avg(f.wt)::numeric, 1) mittel_wt,
             count(*) filter (where f.frist is not null)::int mit_frist,
             count(*) filter (where f.frist is not null and f.am <= f.frist)::int im_soll
        from fertig f group by 1
    ),
    alle_funktionen as (
      select coalesce(j.funktion_id, o.funktion_id) funktion_id, coalesce(j.n, 0) n, j.median_wt, j.mittel_wt,
             coalesce(j.mit_frist, 0) mit_frist, coalesce(j.im_soll, 0) im_soll, coalesce(o.offen, 0) offen, coalesce(o.ueberfaellig, 0) ueberfaellig
        from je_funktion j full join offen o on o.funktion_id = j.funktion_id
    ),
    auto as (
      select a.grund, count(*)::int n from public.netz_motor_aktionen a
       where a.erledigt_am >= v_von and a.erledigt_am < v_bis and not a.simuliert and a.zustand = 'ausgefuehrt'
         and a.aktion = 'schliessen' and a.erledigt_von = 'motor'
       group by 1
    )
    select jsonb_build_object(
      'tage', v_tage, 'von', (v_heute - (v_tage - 1)), 'bis', v_heute,
      'gesamt', (select jsonb_build_object('n', count(*)::int, 'median_wt', percentile_disc(0.5) within group (order by wt),
                   'mit_frist', count(*) filter (where frist is not null)::int,
                   'im_soll', count(*) filter (where frist is not null and am <= frist)::int) from fertig),
      'schritte', coalesce((select jsonb_agg(x order by (x ->> 'n')::int desc, x ->> 'ablauf_id', (x ->> 'nr')::int) from (
                   select jsonb_build_object('ablauf_id', f.ablauf_id, 'nr', f.nr, 'funktion_id', max(f.funktion_id), 'n', count(*)::int,
                     'median_wt', percentile_disc(0.5) within group (order by f.wt), 'mittel_wt', round(avg(f.wt)::numeric, 1),
                     'mit_frist', count(*) filter (where f.frist is not null)::int,
                     'im_soll', count(*) filter (where f.frist is not null and f.am <= f.frist)::int) x
                     from fertig f group by f.ablauf_id, f.nr order by count(*) desc, f.ablauf_id, f.nr limit 50) s), '[]'::jsonb),
      'funktionen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', nullif(a.funktion_id, ''), 'n', a.n, 'median_wt', a.median_wt,
                     'mittel_wt', a.mittel_wt, 'mit_frist', a.mit_frist, 'im_soll', a.im_soll, 'offen', a.offen, 'ueberfaellig', a.ueberfaellig)
                     order by a.funktion_id) from alle_funktionen a), '[]'::jsonb),
      'engpaesse', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', nullif(e.funktion_id, ''), 'ueberfaellig', e.ueberfaellig,
                     'median_wt', e.median_wt) order by e.ueberfaellig desc, e.median_wt desc nulls last, e.funktion_id)
                     from (select * from alle_funktionen a where a.ueberfaellig > 0 or a.median_wt is not null
                            order by a.ueberfaellig desc, a.median_wt desc nulls last, a.funktion_id limit 3) e), '[]'::jsonb),
      'auto_geschlossen', coalesce((select sum(n)::int from auto), 0),
      'auto_gruende', coalesce((select jsonb_object_agg(coalesce(grund, 'ohne'), n) from auto), '{}'::jsonb))
  );
end;
$$;
revoke all on function public.netz_messung(int) from public, anon;
grant execute on function public.netz_messung(int) to authenticated, service_role;
