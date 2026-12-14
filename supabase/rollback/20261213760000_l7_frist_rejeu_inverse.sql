-- =============================================================================
-- INVERSE de 20261213760000_l7_frist_rejeu.sql : remet les deux fonctions dans leur corps de 20261213731200_q2_frist_rejeu
-- (version posée avec la pose 2, d'avant L7), mêmes signatures, SECURITY DEFINER, search_path '', mêmes REVOKE / GRANT.
-- Aucune donnée touchée (lecture seule) ; aucune table, aucune autre fonction.
-- =============================================================================

create or replace function public.zwilling_frist_rejeu_zaehlen(p_art text, p_element text, p_einheit text, p_wert numeric)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_regeln text[];
  v_jetzt timestamptz := now();
  v_von timestamptz := now() - interval '28 days';
  v_n int := 0;
  v_s int := 0;
  v_dauer interval := case p_einheit when 'stunden' then make_interval(hours => p_wert::int) else make_interval(days => p_wert::int) end;
begin
  if p_art = 'objektiv' then
    v_regeln := case p_element
      when 'entscheidung_2t' then array['abwesenheit_offen', 'tausch_offen', 'lohn_abrechnung_ungesehen']
      when 'blockiert_2t' then array['aufgabe_blockiert', 'aufgabe_ueberfaellig']
      when 'abwesenheit_tag' then array['abwesenheit_offen']
      when 'ruecklauf_2t' then array['ln_ruecklauf_zu_pruefen', 'ln_korrektur_angefordert', 'ln_abgelehnt']
      when 'beleg_48h' then array['kraftstoff_offen']
      when 'nk_5t' then array['nk_bewertung_offen'] end;
    select count(*)::int, count(*) filter (where alter_ >= p_wert)::int into v_n, v_s from (
      select case p_einheit
               when 'werktage' then public.zwilling_werktage(f.erste_am, coalesce(f.geschlossen_am, v_jetzt))::numeric
               when 'stunden' then extract(epoch from coalesce(f.geschlossen_am, v_jetzt) - f.erste_am) / 3600
               else floor(extract(epoch from coalesce(f.geschlossen_am, v_jetzt) - f.erste_am) / 86400) end as alter_,
             f.offen
        from public.zwilling_fakten f
       where f.regel = any (v_regeln) and not f.geschuetzt and f.erste_am >= v_von) x
     where not x.offen or x.alter_ >= p_wert;
  elsif p_art = 'vorwarnung' then
    v_regeln := case p_element
      when 'fahrzeug_tuev_laeuft_ab#2' then array['fahrzeug_tuev_laeuft_ab']
      when 'fuehrerschein_laeuft_ab#2' then array['fuehrerschein_laeuft_ab']
      when 'nachweis' then array['nachweis_laeuft_ab']
      when 'abfahrt' then array['abwesenheit_offen', 'tausch_offen'] end;
    select count(*)::int,
           count(*) filter (where (f.frist::timestamp at time zone 'Europe/Berlin') <= v_jetzt
                              and coalesce(f.geschlossen_am, v_jetzt) > (f.frist::timestamp at time zone 'Europe/Berlin'))::int
      into v_n, v_s
      from public.zwilling_fakten f
     where f.regel = any (v_regeln) and not f.geschuetzt and f.frist is not null
       and (f.frist::timestamp at time zone 'Europe/Berlin') - v_dauer between v_von and v_jetzt;
  elsif p_art = 'relance' then
    select count(*)::int,
           count(*) filter (where e.am + v_dauer between v_von and v_jetzt and coalesce(e.entschieden, v_jetzt) > e.am + v_dauer)::int
      into v_n, v_s
      from (select v.nachtrag_id, max(v.ts) filter (where v.nach_status = 'eingereicht') am,
                   min(v.ts) filter (where v.nach_status in ('genehmigt', 'abgelehnt', 'abgerechnet')) entschieden
              from public.nachtrag_verlauf v group by v.nachtrag_id) e
     where e.am is not null and e.am <= v_jetzt and coalesce(e.entschieden, v_jetzt) >= v_von;   -- en attente de décision dans les 28 jours
  elsif p_art = 'veraltet' then
    select count(*)::int, count(*) filter (where v_jetzt - f.letzte_am > v_dauer)::int into v_n, v_s
      from public.zwilling_fakten f where f.offen and not f.geschuetzt;
  end if;
  return jsonb_build_object('anzahl', v_n, 'spaet', v_s,
    'quote', case when v_n > 0 then round(100.0 * (v_n - v_s) / v_n, 1) else null end);
end;
$$;
revoke all on function public.zwilling_frist_rejeu_zaehlen(text, text, text, numeric) from public, anon, authenticated;

create or replace function public.zwilling_frist_rejeu(p_art text, p_element text, p_einheit text, p_alt numeric, p_neu numeric)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_ok boolean;
  v_max numeric := case p_einheit when 'stunden' then 8760 else 365 end;
begin
  perform public.zwilling_regler_garde();
  if coalesce((select value ->> 'zwilling:q2_konzept_1213' from public.app_config where key = 'read_from'), '') <> 'an' then
    raise exception 'Q2 ist ausgeschaltet' using errcode = '55000';
  end if;
  v_ok := (p_art, p_element, p_einheit) in (
    ('objektiv', 'entscheidung_2t', 'werktage'), ('objektiv', 'blockiert_2t', 'tage'), ('objektiv', 'abwesenheit_tag', 'tage'),
    ('objektiv', 'ruecklauf_2t', 'werktage'), ('objektiv', 'beleg_48h', 'stunden'), ('objektiv', 'nk_5t', 'werktage'),
    ('objektiv', 'vorschuss_2t', 'werktage'),
    ('vorwarnung', 'fahrzeug_tuev_laeuft_ab#2', 'tage'), ('vorwarnung', 'fuehrerschein_laeuft_ab#2', 'tage'),
    ('vorwarnung', 'nachweis', 'tage'), ('vorwarnung', 'abfahrt', 'stunden'),
    ('relance', 'nachtrag', 'tage'), ('veraltet', 'messung', 'stunden'));
  if not coalesce(v_ok, false) or p_alt is null or p_neu is null or p_alt <= 0 or p_neu <= 0 or p_alt > v_max or p_neu > v_max
     or p_alt <> trunc(p_alt) or p_neu <> trunc(p_neu) then
    raise exception 'Ungültige Frist' using errcode = '22023';
  end if;
  if p_element = 'vorschuss_2t' then
    -- les Vorschuss-Anträge ne sont pas des faits datés de la file : aucune donnée pour rejouer
    return jsonb_build_object('art', p_art, 'element', p_element, 'quelle', false, 'grund', 'keine_daten');
  end if;
  return jsonb_build_object('art', p_art, 'element', p_element, 'quelle', true, 'tage', case when p_art = 'veraltet' then 0 else 28 end,
    'heute', public.zwilling_frist_rejeu_zaehlen(p_art, p_element, p_einheit, p_alt),
    'simuliert', public.zwilling_frist_rejeu_zaehlen(p_art, p_element, p_einheit, p_neu));
end;
$$;
revoke all on function public.zwilling_frist_rejeu(text, text, text, numeric, numeric) from public, anon;
grant execute on function public.zwilling_frist_rejeu(text, text, text, numeric, numeric) to authenticated, service_role;
