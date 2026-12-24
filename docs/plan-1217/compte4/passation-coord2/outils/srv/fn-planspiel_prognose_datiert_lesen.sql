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
             'wochen', p.wochen, 'von', p.von, 'bis', p.bis, 'stunden', p.stunden, 'spanne_von', p.spanne_von, 'spanne_bis', p.spanne_bis, 'einfach', p.einfach,
             'annahmen', p.annahmen, 'regel', p.regel_version,
             'faellig', p.bis < v_mo, 'gemessen', i.n, 'ist', case when p.bis < v_mo and i.n = p.wochen then i.summe end,
             'ist_am', case when p.bis < v_mo and i.n = p.wochen then i.am end, 'berichtigt', i.korr) order by p.woche desc, p.horizont_tage, p.glied)
      from public.planspiel_prognose_datiert p
      cross join lateral (select count(w.stunden)::int n, sum(w.stunden) summe, max(w.geschrieben_am) am,
                                 (select count(*)::int from public.zwilling_kette_woche_verlauf v where v.glied = p.glied and v.montag between p.von and p.bis) korr
                            from public.zwilling_kette_woche w where w.glied = p.glied and w.montag between p.von and p.bis and w.montag < v_mo) i
     where p.woche >= v_mo - 7 * v_w), '[]'::jsonb));
end;
$function$
;
