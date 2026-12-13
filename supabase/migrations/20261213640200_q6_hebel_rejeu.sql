-- =============================================================================
-- 20261213640200 · ZWILLING Q6 — 15.11 LE REJEU SERVEUR DES LEVIERS DES MAILLONS (Z1 HF3 ; clé zwilling:q6_konzept_1213).
-- Fiche : docs/schalter/zwilling-q6-konzept-1213.md. Dépend de 20261213050000 (zwilling_fakten), 20261213090000
-- (zwilling_regler_garde, zwilling_werktage, zwilling_frist_wert), 20261213640100 (zwilling_q6_an).
--
-- zwilling_hebel_rejeu(p_element, p_wert, p_tage) rejoue sur les faits RÉELS des p_tage derniers jours (zwilling_fakten :
-- ouverts et fermés, jamais effacés) ce qu'un autre seuil d'objectif aurait donné. Un fait compte s'il porte une des règles
-- du levier (concept ch. 11, etape4/profilRegelkreis.js) et s'est ouvert dans la fenêtre. Sa fin = fermeture, sinon maintenant.
--   · art « alter »      : en retard si sa durée (tage / werktage / stunden) dépasse le seuil ;
--   · art « vor_woche »  : seuil = n jours avant le lundi ; le fait porte sa frist (= lundi − seuil en vigueur) ; décalé de
--                          (en vigueur − simulé) jours ; un fait SANS frist n'est pas deviné (compté à part : ohne_frist) ;
--   · art « nach_woche » : seuil = n jours ouvrés après la semaine ; même décalage en jours ouvrés.
-- Le seuil « en vigueur » = zwilling_frist ('objektiv', élément) s'il est posé, sinon la valeur du concept.
-- vorschuss_2t n'a pas de règle dans la file : réponse « nicht gemessen », jamais un chiffre.
-- Garde du Regler (bureau) puis clé Q6 (55000) ; élément inconnu, seuil ou fenêtre hors borne : 22023.
-- ADDITIF : une fonction neuve, aucune table, aucune fonction re-posée, aucune donnée de paie lue. Inverse : porte fermée.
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
  if v_regeln is null then
    return jsonb_build_object('element', p_element, 'gemessen', false, 'grund', 'keine_regel_in_der_file', 'hier', v_hier, 'wert', p_wert, 'tage', p_tage);
  end if;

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
  return v_res
    || jsonb_build_object('heute', (v_res -> 'heute') || jsonb_build_object('quote', case when (v_res #>> '{heute,anzahl}')::int > 0
         then round(100.0 * ((v_res #>> '{heute,anzahl}')::int - (v_res #>> '{heute,spaet}')::int) / (v_res #>> '{heute,anzahl}')::int, 1) end))
    || jsonb_build_object('simuliert', (v_res -> 'simuliert') || jsonb_build_object('quote', case when (v_res #>> '{simuliert,anzahl}')::int > 0
         then round(100.0 * ((v_res #>> '{simuliert,anzahl}')::int - (v_res #>> '{simuliert,spaet}')::int) / (v_res #>> '{simuliert,anzahl}')::int, 1) end));
end;
$$;
revoke all on function public.zwilling_hebel_rejeu(text, numeric, int) from public, anon;
grant execute on function public.zwilling_hebel_rejeu(text, numeric, int) to authenticated, service_role;
