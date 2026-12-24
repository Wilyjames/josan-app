CREATE OR REPLACE FUNCTION public.planspiel_prognose_festhalten()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_mo date := v_heute - (extract(isodow from v_heute)::int - 1);
  v_neu int;
begin
  if not public.planspiel_prognose_datiert_an() then return jsonb_build_object('an', false, 'neu', 0); end if;
  with basis as (      -- les 8 dernières semaines CLOSES et lues de chaque Bahnhof
    select x.* from (
      select w.glied, w.montag, w.stunden, row_number() over (partition by w.glied order by w.montag desc) r
        from public.zwilling_kette_woche w where w.montag < v_mo and w.stunden is not null) x where x.r <= 8
  ), kern as (
    select g.glied, count(b.montag)::int n, percentile_cont(0.5) within group (order by b.stunden::float8)::numeric mitte, min(b.stunden) klein, max(b.stunden) gross,
           max(b.stunden) filter (where b.r = 1) letzte, min(b.montag) erste,
           coalesce(jsonb_agg(jsonb_build_array(b.montag, b.stunden) order by b.montag) filter (where b.montag is not null), '[]'::jsonb) liste
      from generate_series(1, 7) g(glied) left join basis b on b.glied = g.glied group by g.glied
  )
  insert into public.planspiel_prognose_datiert (woche, genommen_am, glied, horizont_tage, wochen, von, bis, stunden, spanne_von, spanne_bis, einfach, annahmen, regel_version)
  select v_mo, v_heute, k.glied, h.tage, h.w, v_mo + 7, v_mo + 7 + 7 * h.w - 1,
         case when k.n >= 3 then round(k.mitte * h.w, 1) end, case when k.n >= 3 then round(k.klein * h.w, 1) end,
         case when k.n >= 3 then round(k.gross * h.w, 1) end, case when k.n >= 1 then round(k.letzte * h.w, 1) end,
         jsonb_build_object('basis', k.liste, 'gelesen', k.n, 'mindestens', 3, 'fenster', 8,
           'fehlend', coalesce((select jsonb_agg(d::date order by d) from generate_series(k.erste::timestamp, (v_mo - 7)::timestamp, interval '7 days') d
                                 where not exists (select 1 from public.zwilling_kette_woche w where w.glied = k.glied and w.montag = d::date and w.stunden is not null)), '[]'::jsonb)),
         'mitte8/1'
    from kern k cross join (values (7, 1), (30, 4), (90, 13)) h(tage, w)
  on conflict (woche, glied, horizont_tage) do nothing;
  get diagnostics v_neu = row_count;
  return jsonb_build_object('an', true, 'woche', v_mo, 'neu', v_neu);
end;
$function$
;
