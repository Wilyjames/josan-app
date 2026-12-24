-- =============================================================================
-- 20261224003000 · Vorhersage ab der ersten Woche (COORD2, 24.12.2026, ordre du Chef : « Toutes les règles doivent être enlevées »)
-- Avant : une prévision datée demandait trois semaines lues ; quatre Bahnhöfe sur sept n'en avaient donc aucune le 21.12.
-- Maintenant : dès la première semaine lue. La base (les semaines et leurs heures) est toujours écrite avec la prévision.
-- ① planspiel_prognose_festhalten : k.n >= 1 au lieu de 3 ; regel_version « mitte8/2 ». Les prochaines prises.
-- ② planspiel_prognose_datiert_lesen : une ligne ancienne sans heures rend la valeur de sa propre base. La table n'est pas touchée (jamais modifiée).
-- Aucun droit, aucune clé, aucune table ne change. Rejouable. Inverse : supabase/rollback/20261224003000_vorhersage_ab_erster_woche_1224_inverse.sql
-- =============================================================================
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
         case when k.n >= 1 then round(k.mitte * h.w, 1) end, case when k.n >= 1 then round(k.klein * h.w, 1) end,
         case when k.n >= 1 then round(k.gross * h.w, 1) end, case when k.n >= 1 then round(k.letzte * h.w, 1) end,
         jsonb_build_object('basis', k.liste, 'gelesen', k.n, 'mindestens', 1, 'fenster', 8,
           'fehlend', coalesce((select jsonb_agg(d::date order by d) from generate_series(k.erste::timestamp, (v_mo - 7)::timestamp, interval '7 days') d
                                 where not exists (select 1 from public.zwilling_kette_woche w where w.glied = k.glied and w.montag = d::date and w.stunden is not null)), '[]'::jsonb)),
         'mitte8/2'
    from kern k cross join (values (7, 1), (30, 4), (90, 13)) h(tage, w)
  on conflict (woche, glied, horizont_tage) do nothing;
  get diagnostics v_neu = row_count;
  return jsonb_build_object('an', true, 'woche', v_mo, 'neu', v_neu);
end;
$function$;

CREATE OR REPLACE FUNCTION public.planspiel_prognose_datiert_lesen(p_wochen integer DEFAULT 26)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_mo date := public.zwilling_montag_heute();
  v_w int := least(greatest(coalesce(p_wochen, 26), 1), 104);
begin
  if not public.planspiel_prognose_datiert_darf() then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  if not public.planspiel_prognose_datiert_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  return jsonb_build_object('heute', (now() at time zone 'Europe/Berlin')::date, 'montag_heute', v_mo, 'zeilen', coalesce((
    select jsonb_agg(jsonb_build_object('woche', p.woche, 'genommen_am', p.genommen_am, 'genommen_um', p.genommen_um, 'glied', p.glied, 'horizont', p.horizont_tage,
             'wochen', p.wochen, 'von', p.von, 'bis', p.bis, 'stunden', coalesce(p.stunden, b.mitte), 'spanne_von', coalesce(p.spanne_von, b.klein), 'spanne_bis', coalesce(p.spanne_bis, b.gross), 'einfach', p.einfach,
             'annahmen', p.annahmen || jsonb_build_object('mindestens', 1), 'regel', p.regel_version,
             'faellig', p.bis < v_mo, 'gemessen', i.n, 'ist', case when p.bis < v_mo and i.n = p.wochen then i.summe end,
             'ist_am', case when p.bis < v_mo and i.n = p.wochen then i.am end, 'berichtigt', i.korr) order by p.woche desc, p.horizont_tage, p.glied)
      from public.planspiel_prognose_datiert p
      -- une ligne prise quand il fallait encore trois semaines : sa base est gardée, la même règle (Mitte der Wochen) se calcule à la lecture
      cross join lateral (select round(percentile_cont(0.5) within group (order by (x ->> 1)::float8)::numeric * p.wochen, 1) mitte, round(min((x ->> 1)::numeric) * p.wochen, 1) klein, round(max((x ->> 1)::numeric) * p.wochen, 1) gross
                            from jsonb_array_elements(case when p.stunden is null and jsonb_typeof(p.annahmen -> 'basis') = 'array' then p.annahmen -> 'basis' else '[]'::jsonb end) x) b
      cross join lateral (select count(w.stunden)::int n, sum(w.stunden) summe, max(w.geschrieben_am) am,
                                 (select count(*)::int from public.zwilling_kette_woche_verlauf v where v.glied = p.glied and v.montag between p.von and p.bis) korr
                            from public.zwilling_kette_woche w where w.glied = p.glied and w.montag between p.von and p.bis and w.montag < v_mo) i
     where p.woche >= v_mo - 7 * v_w), '[]'::jsonb));
end;
$function$;
