-- =============================================================================
-- 20261213630950 · LIGNE 124 — Notation : des points PROPOSÉS à partir des faits (clé zwilling:messung_alles_1213).
-- « Des faits vers un nombre, que la personne valide ; jamais calculés en silence. » Catalogue cb93cc4a05 (Notenvorschlag
-- annehmen / ablehnen : Geschäftsführung, Einsatzleitung). Droit : le Träger résolu de l'un de ces deux profils
-- (zwilling_messung_darf, zwilling_verteil_profile).
--  · FAIT « Tankbeleg fehlt » : state:fuelreq — une Anfrage dont l'argent est parti (transaktion, montant ≠ 0), Schicht
--    passée (Berlin), sans Tankbeleg (aucun, ou statut « fehlt ») et dont la chasse n'est pas close (ni belegVerlust, ni
--    fehlendesGeld, ni Rückzahlung offen/erledigt) — la règle de kraftstoff/logic.js#belegFehlt, recopiée — depuis au moins
--    7 jours (la dernière relance avant l'escalade). Le NOMBRE : le barème RÉGLÉ de la Notation (state:notation.regeln :
--    deltas.tankbeleg_fehlt, défaut −2 ; source désactivée → rien n'est proposé). Rien n'est écrit : la proposition
--    attend la main ; « seit » = le jour où le fait a mûri (envoi + 7 jours). Elle disparaît quand le point est posé (bewertungEreignisse, même quelle et refId) ou refusé
--    (geste « notenpunkt_abgelehnt »).
--  · FAIT « Pünktlichkeit » : les propositions déjà posées par le check-in (state:notation.notenVorschlaege, statut
--    « vorgeschlagen », décision 20) — comptées ici, décidées dans la Notation.
--  Le texte nomme la personne : la décision porte sur elle (comme l'écran Notation). Aucun montant d'argent n'est lu
--  au-delà de « versé ou non », aucune donnée de paie.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630950_zwilling_messung_notenpunkte_inverse.sql.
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
      v_name := left(coalesce(nullif(btrim(a ->> 'name'), ''), 'Mitarbeiter'), 60);
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'note:tb:' || md5(a ->> 'id'),
        'text', v_name || ': Tankbeleg fehlt seit ' || v_tage || ' Tagen → ' || (case when v_delta > 0 then '+' else '' end) || (case when v_delta = trunc(v_delta) then trunc(v_delta)::bigint::text else replace(round(v_delta, 2)::text, '.', ',') end) || ' Punkte',
        'seit', v_ab + interval '7 days', 'geste', 'notenpunkt', 'ref', 'tb:' || (a ->> 'id'),
        'vorschlag', jsonb_build_object('mitarbeiterId', btrim(a ->> 'maId'), 'quelle', 'tankbeleg_fehlt', 'delta', v_delta,
          'refTabelle', 'fuelreq', 'refId', a ->> 'id', 'notiz', 'Tankbeleg fehlt seit ' || v_tage || ' Tagen')));
    end loop;
  end if;

  -- ② Pünktlichkeit : les propositions du check-in en attente (décidées dans la Notation)
  if jsonb_typeof(v_n -> 'notenVorschlaege') = 'array' then
    for a in select x from jsonb_array_elements(v_n -> 'notenVorschlaege') x where jsonb_typeof(x) = 'object' loop
      v_basis := v_basis + 1;
      if a ->> 'status' is distinct from 'vorgeschlagen' then continue; end if;
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'note:pv:' || md5(coalesce(a ->> 'id', a::text)),
        'text', 'Pünktlichkeit: Vorschlag offen (in der Notation entscheiden)', 'seit', a ->> 'createdAt'));
    end loop;
  end if;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_notenpunkte(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_notenpunkte(text) to service_role;
