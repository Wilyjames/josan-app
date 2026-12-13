-- =============================================================================
-- 20261213640600 · ZWILLING Q6 — 15.11 : « vorschuss_2t » MESURÉ (Z1 HF3 ; clé zwilling:q6_konzept_1213, AUS par défaut).
-- Règle de la propriétaire : plus aucun « nicht gemessen ». Le levier « Vorschüsse binnen 2 Werktagen » n'avait pas de règle
-- dans la file ; la source existe désormais au serveur (MESURE, ligne 241 : 20261213630900_zwilling_messung_vorschuss, lue par
-- zwilling_messung_lesen(p_profil) de 20261213630000 — Träger résolu, jamais le drole seul).
-- zwilling_hebel_rejeu est re-posée sur son corps le PLUS RÉCENT (20261213640200), mot pour mot, avec UNE branche de plus :
--   · vorschuss_2t : les Vorschuss-Anträge encore OUVERTS (type, statut, date seuls), leur âge en jours ouvrés jusqu'à
--     maintenant ; en retard au seuil en vigueur / au seuil simulé ; « quelle » = offene_vorschuesse (une demande décidée ne
--     porte pas sa date de décision dans la source : elle n'est pas devinée) ;
--   · l'appelant n'est Träger ni de « chefin » ni de « lohn » : grund « nur_traeger » (un droit, pas une mesure absente) ;
--   · la mesure éteinte ou illisible : grund « messung_aus ».
-- Les sept autres leviers : inchangés. Garde, bornes, codes : inchangés.
-- Inverse : supabase/rollback/20261213640600_q6_hebel_vorschuss_inverse.sql re-pose le corps de 640200 (rien d'effacé).
-- =============================================================================

create or replace function public.zwilling_hebel_rejeu(p_element text, p_wert numeric, p_tage int default 28)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_regeln text[];
  v_art text;
  v_einheit text;
  v_konzept numeric;
  v_hier numeric;
  v_max numeric;
  v_res jsonb;
  v_prof text;
  v_q jsonb;
begin
  perform public.zwilling_regler_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  select d.regeln, d.art, d.einheit, d.wert, d.maxi into v_regeln, v_art, v_einheit, v_konzept, v_max
    from (values
      ('plan_bestaetigt', array['schicht_unbestaetigt'],                                           'vor_woche',  'tage',     2::numeric, 14::numeric),
      ('ln_3t',           array['ln_fehlt', 'ln_freigabe_ohne_empfaenger'],                         'nach_woche', 'werktage', 3, 20),
      ('abwesenheit_tag', array['abwesenheit_offen'],                                               'alter',      'tage',     1, 14),
      ('ruecklauf_2t',    array['ln_ruecklauf_zu_pruefen', 'ln_korrektur_angefordert', 'ln_abgelehnt'], 'alter', 'werktage', 2, 20),
      ('blockiert_2t',    array['aufgabe_blockiert', 'aufgabe_ueberfaellig'],                       'alter',      'tage',     2, 14),
      ('beleg_48h',       array['kraftstoff_offen'],                                                'alter',      'stunden', 48, 240),
      ('nk_5t',           array['nk_bewertung_offen'],                                              'alter',      'werktage', 5, 20),
      ('vorschuss_2t',    null::text[],                                                             'alter',      'werktage', 2, 20)
    ) d(element, regeln, art, einheit, wert, maxi)
   where d.element = p_element;
  if v_art is null then raise exception 'Ungültige Angabe' using errcode = '22023'; end if;
  if p_wert is null or p_wert < 0 or p_wert > v_max or p_tage is null or p_tage < 7 or p_tage > 84 then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  v_hier := coalesce((public.zwilling_frist_wert('objektiv', p_element) ->> 'wert')::numeric, v_konzept);
  -- 640600 : vorschuss_2t est MESURÉ — les Vorschuss-Anträge encore ouverts, lus par la porte de MESURE
  -- (zwilling_messung_lesen(p_profil), 20261213630000/630900 : type, statut, date seuls ; jamais montant ni personne).
  if p_element = 'vorschuss_2t' then
    if not public.zwilling_messung_an() then
      return jsonb_build_object('element', p_element, 'gemessen', false, 'grund', 'messung_aus', 'hier', v_hier, 'wert', p_wert, 'tage', p_tage);
    end if;
    v_prof := case when public.zwilling_messung_darf('chefin') then 'chefin' when public.zwilling_messung_darf('lohn') then 'lohn' end;
    if v_prof is null then
      return jsonb_build_object('element', p_element, 'gemessen', false, 'grund', 'nur_traeger', 'hier', v_hier, 'wert', p_wert, 'tage', p_tage);
    end if;
    begin
      v_q := public.zwilling_messung_lesen(v_prof) #> '{quellen,vorschuss}';
    exception when others then
      return jsonb_build_object('element', p_element, 'gemessen', false, 'grund', 'messung_aus', 'hier', v_hier, 'wert', p_wert, 'tage', p_tage);
    end;
    if v_q is null or jsonb_typeof(v_q -> 'faelle') <> 'array' then
      return jsonb_build_object('element', p_element, 'gemessen', false, 'grund', 'messung_aus', 'hier', v_hier, 'wert', p_wert, 'tage', p_tage);
    end if;
    with m as (
      select public.zwilling_werktage((x ->> 'seit')::timestamptz, now())::numeric mass
        from jsonb_array_elements(v_q -> 'faelle') x
       where coalesce(x ->> 'seit', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
    )
    select jsonb_build_object(
        'element', p_element, 'gemessen', true, 'art', v_art, 'einheit', v_einheit, 'hier', v_hier, 'wert', p_wert, 'tage', p_tage,
        'quelle', 'offene_vorschuesse', 'profil', v_prof, 'basis', (v_q ->> 'basis')::int,
        'ohne_frist', jsonb_array_length(v_q -> 'faelle') - count(*),
        'heute', jsonb_build_object('anzahl', count(*), 'spaet', count(*) filter (where m.mass > v_hier)),
        'simuliert', jsonb_build_object('anzahl', count(*), 'spaet', count(*) filter (where m.mass > p_wert)))
      into v_res from m;
  elsif v_regeln is null then
    return jsonb_build_object('element', p_element, 'gemessen', false, 'grund', 'keine_regel_in_der_file', 'hier', v_hier, 'wert', p_wert, 'tage', p_tage);
  else

  with f as (
    select z.erste_am, coalesce(z.geschlossen_am, now()) ende, z.frist
      from public.zwilling_fakten z
     where z.regel = any (v_regeln) and z.erste_am >= now() - make_interval(days => p_tage)
  ), m as (
    select
      case v_art
        when 'alter' then case v_einheit
            when 'stunden' then extract(epoch from (f.ende - f.erste_am)) / 3600.0
            when 'werktage' then public.zwilling_werktage(f.erste_am, f.ende)::numeric
            else extract(epoch from (f.ende - f.erste_am)) / 86400.0 end
        when 'vor_woche' then case when f.frist is null then null
            else ((f.ende at time zone 'Europe/Berlin')::date - f.frist)::numeric end
        else case when f.frist is null then null
            when (f.ende at time zone 'Europe/Berlin')::date <= f.frist then -public.zwilling_werktage((f.ende at time zone 'Europe/Berlin')::date::timestamptz, f.frist::timestamptz)::numeric
            else public.zwilling_werktage(f.frist::timestamptz, f.ende)::numeric end
      end mass
      from f
  )
  select jsonb_build_object(
      'element', p_element, 'gemessen', true, 'art', v_art, 'einheit', v_einheit, 'hier', v_hier, 'wert', p_wert, 'tage', p_tage,
      'ohne_frist', count(*) filter (where m.mass is null),
      'heute', jsonb_build_object('anzahl', count(m.mass), 'spaet', count(*) filter (where m.mass > (case v_art when 'alter' then v_hier else 0 end))),
      'simuliert', jsonb_build_object('anzahl', count(m.mass), 'spaet', count(*) filter (where m.mass > (case v_art when 'alter' then p_wert
                                                                                                when 'vor_woche' then v_hier - p_wert
                                                                                                else p_wert - v_hier end))))
    into v_res from m;
  end if;
  return v_res
    || jsonb_build_object('heute', (v_res -> 'heute') || jsonb_build_object('quote', case when (v_res #>> '{heute,anzahl}')::int > 0
         then round(100.0 * ((v_res #>> '{heute,anzahl}')::int - (v_res #>> '{heute,spaet}')::int) / (v_res #>> '{heute,anzahl}')::int, 1) end))
    || jsonb_build_object('simuliert', (v_res -> 'simuliert') || jsonb_build_object('quote', case when (v_res #>> '{simuliert,anzahl}')::int > 0
         then round(100.0 * ((v_res #>> '{simuliert,anzahl}')::int - (v_res #>> '{simuliert,spaet}')::int) / (v_res #>> '{simuliert,anzahl}')::int, 1) end));
end;
$$;
revoke all on function public.zwilling_hebel_rejeu(text, numeric, int) from public, anon;
grant execute on function public.zwilling_hebel_rejeu(text, numeric, int) to authenticated, service_role;
