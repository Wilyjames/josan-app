-- =============================================================================
-- Z1 · Q2 LIGNE 68 (13.12.2026) — « montre son effet rejoué sur les quatre dernières semaines » : le rejeu des Fristen
-- qui n'en avaient pas. HF2 (556c4728ae) rejoue « schritt » (zwilling_szenario_vorschau « frist », 28 jours) et les deux
-- Ziele de la chaîne (plan_bestaetigt, ln_3t). Ici : vorwarnung, objektiv (les autres Ziele), relance, veraltet.
--
-- UNE fonction neuve, en LECTURE seule : zwilling_frist_rejeu(p_art, p_element, p_einheit, p_alt, p_neu)
--   → { art, element, tage: 28, quelle: true, heute: {anzahl, spaet, quote}, simuliert: {…} }
--   → { art, element, quelle: false, grund } quand l'app ne tient aucune donnée datée pour cette Frist (rien d'inventé).
-- Données lues (ce que l'app tient DÉJÀ, rien n'est écrit) :
--   · objektiv  : public.zwilling_fakten (erste_am, geschlossen_am) des règles de l'objectif, ouverts depuis 28 jours :
--                 un cas compte quand il est clos, ou ouvert et déjà au-delà du seuil ; « spaet » = âge ≥ seuil
--                 (même règle que istSpaet du Leitstand : werktage / tage / stunden) ;
--   · vorwarnung: public.zwilling_fakten.frist des règles d'échéance : l'alerte part à « frist − valeur » ; comptées les
--                 alertes tombées dans les 28 jours ; « spaet » = échéance passée sans que le cas soit clos ;
--   · relance   : public.nachtrag_verlauf (« eingereicht » → genehmigt / abgelehnt) : le rappel part à « eingereicht +
--                 valeur » si rien n'est décidé ; comptés les Nachträge eingereicht ; « spaet » = rappels tombés dans les
--                 28 jours ;
--   · veraltet  : AUCUN historique des moments de mesure n'est tenu : le rejeu porte sur AUJOURD'HUI — les faits
--                 ouverts dont la dernière mesure (letzte_am) a plus que la valeur ; « tage » vaut 0 et l'écran le dit.
-- Jamais un nom, jamais un identifiant, jamais un montant : des nombres. Les faits protégés (geschuetzt) ne comptent pas.
-- Garde : celle du Regler (bureau, clé zwilling:regler_1213 → 42501 / 55000) PUIS clé zwilling:q2_konzept_1213 (55000).
-- Entrée hors catalogue ou valeur hors borne : 22023.
-- HF3 (décision Z1, 13.12 — correction sur place, 731200 n'est posée nulle part ; la session Q2 n'existe plus) : l'avance
-- d'alerte TÜV / Führerschein a UNE source, le palier « dringend » de F2B (20261213700000) : les éléments
-- « fahrzeug_tuev_laeuft_ab#2 » (TÜV) et « fuehrerschein_laeuft_ab#2 » (Führerschein) remplacent « fuhrpark » (22023).
-- L7 (décision Z1, 13.12 — correction sur place, 731200 n'est toujours posée nulle part : la pose 1 prod s'arrête à
-- 600300, 731200 est de la pose 2 en fusion) : les deux limites écrites ci-dessus sont levées SOUS LA CLÉ NEUVE
-- zwilling:grenzen_l7_1213 (fiche docs/schalter/zwilling-grenzen-l7-1213.md). Clé absente ou ≠ « an » : les corps d'hier,
-- résultat identique (veraltet sur aujourd'hui, tage 0 ; vorschuss_2t « keine_daten »).
--   · veraltet, clé AN : les 4 dernières semaines RÉELLES. Un fait n'a pas été remesuré entre letzte_am (sa dernière mesure,
--     la plus récente qui existe) et sa clôture (ou maintenant) : de letzte_am + valeur à la clôture, il était veraltet, c'est
--     un FAIT, pas une estimation. Compté : les faits ouverts à un moment des 28 jours ; « spaet » : ceux dont cette période
--     certaine touche les 28 jours. Les trous AVANT la dernière mesure ne sont pas connus (aucun historique) : le chiffre est
--     un MINIMUM et l'écran le dit (« mindestens »). tage = 28.
--   · vorschuss_2t, clé AN : faits datés EXISTANTS de state:sonstige_antraege (la porte de lecture de MESURE,
--     zwilling_messung_kv de 20261213630000) : type, statut, date de la demande (createdAt), date de la décision
--     (entschiedenAm, posée à l'accord par antraege/repository.js ; pour un refus, updatedAt = l'instant du refus). JAMAIS
--     le montant, jamais la personne, jamais une retenue : des nombres. Droit : Träger de « chefin » ou de « lohn »
--     (zwilling_messung_darf, comme 640600) ; sinon grund « nur_traeger », mesure éteinte « messung_aus ». Une demande
--     décidée sans date lisible n'est pas devinée : comptée à part (« ohne_datum »). Même règle que objektiv (âge en jours
--     ouvrés ≥ seuil).
-- ADDITIF : aucune table, aucune colonne, aucune policy, aucune fonction existante touchée. Rien n'est appliqué ici.
-- ROLLBACK : supabase/rollback/20261213731200_q2_frist_rejeu_inverse.sql (retire la fonction neuve, rien d'autre).
-- BANC : src/modules/zwillingRegler/__tests__/q2-frist-rejeu-1213-pglite.test.js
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
  v_l7 boolean := coalesce((select c.value ->> 'zwilling:grenzen_l7_1213' from public.app_config c where c.key = 'read_from'), '') = 'an';
  v_kv jsonb;
  v_o int := 0;
begin
  if p_art = 'objektiv' and p_element = 'vorschuss_2t' then
    -- L7 : lu seulement quand zwilling_frist_rejeu a vérifié la clé et le Träger (sinon on n'arrive pas ici)
    v_kv := public.zwilling_messung_kv('state:sonstige_antraege');
    if v_kv is null or jsonb_typeof(v_kv) <> 'object' or jsonb_typeof(coalesce(v_kv -> 'antraege', '[]'::jsonb)) <> 'array' then return null; end if;
    begin
      with a as (
        select (x ->> 'createdAt')::timestamptz eing,
               case when coalesce(x ->> 'entschiedenAm', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T' then (x ->> 'entschiedenAm')::timestamptz
                    when lower(btrim(coalesce(x ->> 'status', ''))) = 'abgelehnt' and coalesce(x ->> 'updatedAt', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T'
                      then (x ->> 'updatedAt')::timestamptz end entsch,
               lower(btrim(coalesce(x ->> 'status', ''))) in ('beantragt', 'kollege', 'pruefung', 'rueckfrage', 'offen', 'eingereicht', 'neu', 'pending', '') wartet
          from jsonb_array_elements(coalesce(v_kv -> 'antraege', '[]'::jsonb)) x
         where jsonb_typeof(x) = 'object' and x ->> 'typ' = 'vorschuss' and not public.zwilling_messung_weg(x -> 'deletedAt')
           and coalesce(x ->> 'createdAt', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T'
      ), b as (
        select a.*, public.zwilling_werktage(a.eing, coalesce(a.entsch, v_jetzt))::numeric alter_
          from a where a.eing >= v_von and a.eing <= v_jetzt
      )
      select count(*) filter (where b.entsch is not null or (b.wartet and b.alter_ >= p_wert))::int,
             count(*) filter (where (b.entsch is not null or b.wartet) and b.alter_ >= p_wert)::int,
             count(*) filter (where b.entsch is null and not b.wartet)::int
        into v_n, v_s, v_o from b;
    exception when invalid_datetime_format or datetime_field_overflow or invalid_text_representation then
      return null;
    end;
  elsif p_art = 'objektiv' then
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
  elsif p_art = 'veraltet' and v_l7 then
    -- L7 : les 28 derniers jours réels ; « spaet » = veraltet CERTAIN (de letzte_am + valeur à la clôture) dans la fenêtre
    select count(*)::int,
           count(*) filter (where f.letzte_am + v_dauer < least(coalesce(f.geschlossen_am, v_jetzt), v_jetzt))::int
      into v_n, v_s
      from public.zwilling_fakten f
     where not f.geschuetzt and f.erste_am <= v_jetzt and (f.offen or f.geschlossen_am >= v_von);
  elsif p_art = 'veraltet' then
    select count(*)::int, count(*) filter (where v_jetzt - f.letzte_am > v_dauer)::int into v_n, v_s
      from public.zwilling_fakten f where f.offen and not f.geschuetzt;
  end if;
  if p_art = 'objektiv' and p_element = 'vorschuss_2t' then
    return jsonb_build_object('anzahl', v_n, 'spaet', v_s,
      'quote', case when v_n > 0 then round(100.0 * (v_n - v_s) / v_n, 1) else null end, 'ohne_datum', v_o);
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
  v_heute jsonb;
  v_sim jsonb;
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
  if p_element = 'vorschuss_2t' and coalesce((select c.value ->> 'zwilling:grenzen_l7_1213' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    -- les Vorschuss-Anträge ne sont pas des faits datés de la file : aucune donnée pour rejouer
    return jsonb_build_object('art', p_art, 'element', p_element, 'quelle', false, 'grund', 'keine_daten');
  end if;
  if p_element = 'vorschuss_2t' then
    -- L7 : dates de demande et de décision (state:sonstige_antraege), pour le Träger de « chefin » ou de « lohn » seulement
    if not public.zwilling_messung_an() then
      return jsonb_build_object('art', p_art, 'element', p_element, 'quelle', false, 'grund', 'messung_aus');
    end if;
    if not (public.zwilling_messung_darf('chefin') or public.zwilling_messung_darf('lohn')) then
      return jsonb_build_object('art', p_art, 'element', p_element, 'quelle', false, 'grund', 'nur_traeger');
    end if;
    v_heute := public.zwilling_frist_rejeu_zaehlen(p_art, p_element, p_einheit, p_alt);
    v_sim := public.zwilling_frist_rejeu_zaehlen(p_art, p_element, p_einheit, p_neu);
    if v_heute is null or v_sim is null then
      return jsonb_build_object('art', p_art, 'element', p_element, 'quelle', false, 'grund', 'keine_daten');
    end if;
    return jsonb_build_object('art', p_art, 'element', p_element, 'quelle', true, 'tage', 28, 'heute', v_heute, 'simuliert', v_sim);
  end if;
  return jsonb_build_object('art', p_art, 'element', p_element, 'quelle', true,
    'tage', case when p_art = 'veraltet' and coalesce((select c.value ->> 'zwilling:grenzen_l7_1213' from public.app_config c where c.key = 'read_from'), '') <> 'an' then 0 else 28 end,
    'heute', public.zwilling_frist_rejeu_zaehlen(p_art, p_element, p_einheit, p_alt),
    'simuliert', public.zwilling_frist_rejeu_zaehlen(p_art, p_element, p_einheit, p_neu));
end;
$$;
revoke all on function public.zwilling_frist_rejeu(text, text, text, numeric, numeric) from public, anon;
grant execute on function public.zwilling_frist_rejeu(text, text, text, numeric, numeric) to authenticated, service_role;
