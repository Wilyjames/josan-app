-- =============================================================================
-- 20261213631200 · LIGNE 124 — Notation : UNE SEULE SOURCE DE PROPOSITION (clé zwilling:messung_alles_1213).
-- Répartition validée par Z1 (13.12, avec t2 / zwilling:q2_konzept_1213) : le bloc « Aus erfassten Fakten » de l'écran
-- Notation PROPOSE (porte faktVorschlagen → state:notation.notenVorschlaege) ; la décision passe par la Notation
-- (ereignisEntscheiden). LA MESURE COMPTE, ELLE NE POSE ET NE PROPOSE PLUS RIEN.
-- zwilling_messung_q_notenpunkte REDÉFINIE à partir de son corps le plus récent (20261213630950) :
--  ① le fait « Tankbeleg fehlt » (même définition : state:fuelreq, ≥ 7 jours, refTabelle fuelreq, refId = l'Anfrage) n'est
--    un cas QUE s'il n'est encore ni proposé (aucune ligne notenVorschlaege quelle tankbeleg_fehlt + refId, quel que soit son
--    statut) ni décidé (bewertungEreignisse quelle + refId) : « noch nicht in der Notation » — plus de nombre, plus d'objet
--    `vorschlag`, plus de geste qui pose un point ; le geste mène à l'écran Notation ;
--  ② chaque proposition « vorgeschlagen » de notenVorschlaege (toutes les sources : Pünktlichkeit, Tankbeleg, Nachweis…)
--    est un cas en attente, âge = createdAt ; « angenommen » / « abgelehnt » = décidé (pas compté) ; une proposition dont
--    le point est déjà posé (bewertungEreignisse, même quelle + refId) n'est pas comptée.
--  Un même fait n'est jamais compté deux fois : ① s'efface dès que ② le porte.
-- ADDITIF : une fonction redéfinie (de cette même série). Inverse :
-- supabase/rollback/20261213631200_zwilling_messung_notenpunkte_eine_quelle_inverse.sql (corps de 630950).
-- =============================================================================
create or replace function public.zwilling_messung_q_notenpunkte(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_s jsonb; v_n jsonb; a jsonb; t jsonb; b jsonb;
  v_delta numeric; v_aktiv boolean;
  v_tag date; v_ab timestamptz; v_tage int; v_bezahlt numeric;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
  v_name text;
begin
  if p_profil not in ('einsatzleiter', 'chefin') or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für Einsatzleitung und Geschäftsführung' using errcode = '42501';
  end if;
  v_n := coalesce(public.zwilling_messung_kv('state:notation'), '{}'::jsonb);
  if jsonb_typeof(v_n) <> 'object' then return null; end if;
  v_s := public.zwilling_messung_kv('state:fuelreq');
  if v_s is not null and jsonb_typeof(v_s) <> 'object' then return null; end if;
  v_aktiv := coalesce(v_n #>> '{regeln,aktiv,tankbeleg_fehlt}', 'true') <> 'false';
  begin v_delta := coalesce((v_n #>> '{regeln,deltas,tankbeleg_fehlt}')::numeric, -2);
  exception when others then v_delta := -2;
  end;

  -- ① Tankbeleg fehlt (≥ 7 jours)
  if v_s is not null and v_aktiv and v_delta <> 0 and jsonb_typeof(v_s -> 'anfragen') = 'array' then
    for a in select x from jsonb_array_elements(v_s -> 'anfragen') x where jsonb_typeof(x) = 'object' loop
      if coalesce(a ->> 'id', '') = '' or coalesce(btrim(a ->> 'maId'), '') = '' then continue; end if;
      select x into t from jsonb_array_elements(case when jsonb_typeof(v_s -> 'transaktionen') = 'array' then v_s -> 'transaktionen' else '[]'::jsonb end) x
       where x ->> 'anfrageId' = a ->> 'id' limit 1;
      if t is null then continue; end if;
      v_basis := v_basis + 1;
      begin v_bezahlt := coalesce((t ->> 'betrag')::numeric, (a ->> 'betragFreigegeben')::numeric);
      exception when others then v_bezahlt := null;
      end;
      if v_bezahlt = 0 then continue; end if;
      if public.zwilling_messung_weg(a -> 'belegVerlust') or public.zwilling_messung_weg(a -> 'fehlendesGeld') then continue; end if;
      if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_s -> 'rueckzahlungen') = 'array' then v_s -> 'rueckzahlungen' else '[]'::jsonb end) r
                  where r ->> 'anfrageId' = a ->> 'id' and r ->> 'status' in ('offen', 'erledigt')) then continue; end if;
      v_tag := public.zwilling_messung_tag(a #> '{schichtInfo,datum}');
      if v_tag is not null and v_tag > v_heute then continue; end if;
      select x into b from jsonb_array_elements(case when jsonb_typeof(v_s -> 'belege') = 'array' then v_s -> 'belege' else '[]'::jsonb end) x
       where x ->> 'transaktionId' = t ->> 'id' and not public.zwilling_messung_weg(x -> 'geloescht') limit 1;
      if b is not null and coalesce(b ->> 'status', '') <> 'fehlt' then continue; end if;
      begin v_ab := coalesce(t ->> 'gesendetAm', b ->> 'createdAt')::timestamptz;
      exception when others then v_ab := null;
      end;
      if v_ab is null then continue; end if;
      v_tage := greatest(0, floor(extract(epoch from (now() - v_ab)) / 86400)::int);
      if v_tage < 7 then continue; end if;
      if jsonb_typeof(v_n -> 'bewertungEreignisse') = 'array' and exists (select 1 from jsonb_array_elements(v_n -> 'bewertungEreignisse') e
           where e ->> 'quelle' = 'tankbeleg_fehlt' and e ->> 'refId' = a ->> 'id') then continue; end if;
      if exists (select 1 from public.zwilling_messung_geste g where g.art = 'notenpunkt_abgelehnt' and g.ref = 'tb:' || (a ->> 'id')) then continue; end if;
      if jsonb_typeof(v_n -> 'notenVorschlaege') = 'array' and exists (select 1 from jsonb_array_elements(v_n -> 'notenVorschlaege') e
           where e ->> 'quelle' = 'tankbeleg_fehlt' and e ->> 'refId' = a ->> 'id') then continue; end if;   -- ② le porte : jamais deux fois
      v_name := left(coalesce(nullif(btrim(a ->> 'name'), ''), 'Mitarbeiter'), 60);
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'note:tb:' || md5(a ->> 'id'),
        'text', v_name || ': Tankbeleg fehlt seit ' || v_tage || ' Tagen · noch nicht in der Notation',
        'seit', v_ab + interval '7 days', 'geste', 'notation', 'ref', 'tb:' || (a ->> 'id')));
    end loop;
  end if;

  -- ② les propositions en attente de la Notation (toutes sources ; une seule porte : faktVorschlagen / check-in)
  if jsonb_typeof(v_n -> 'notenVorschlaege') = 'array' then
    for a in select x from jsonb_array_elements(v_n -> 'notenVorschlaege') x where jsonb_typeof(x) = 'object' loop
      v_basis := v_basis + 1;
      if a ->> 'status' is distinct from 'vorgeschlagen' then continue; end if;
      if coalesce(a ->> 'refId', '') <> '' and jsonb_typeof(v_n -> 'bewertungEreignisse') = 'array' and exists (
           select 1 from jsonb_array_elements(v_n -> 'bewertungEreignisse') e where e ->> 'quelle' = a ->> 'quelle' and e ->> 'refId' = a ->> 'refId') then continue; end if;
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'note:pv:' || md5(coalesce(a ->> 'id', a::text)),
        'text', case coalesce(a ->> 'quelle', 'puenktlichkeit')
                  when 'puenktlichkeit' then 'Pünktlichkeit: Vorschlag offen (in der Notation entscheiden)'
                  when 'tankbeleg_fehlt' then 'Tankbeleg fehlt: Vorschlag offen (in der Notation entscheiden)'
                  when 'dokument_verspaetung' then 'Nachweis abgelaufen: Vorschlag offen (in der Notation entscheiden)'
                  else 'Notenvorschlag offen (in der Notation entscheiden)' end,
        'seit', a ->> 'createdAt', 'geste', 'notation', 'ref', 'pv:' || md5(coalesce(a ->> 'id', a::text))));
    end loop;
  end if;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_notenpunkte(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_notenpunkte(text) to service_role;
