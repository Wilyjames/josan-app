-- =============================================================================
-- Inverse exact de 20261128400200_kraftstoff_beleg_teilannahme.sql : les trois corps
-- d'avant (20261128180000, 20261111429400), la porte et l'aide retirées.
-- ATTENTION : la colonne `teilannahme` reste (le protocole est EN AJOUT SEUL : un
-- DROP COLUMN est une écriture du protocole ; exporter puis la retirer à la main
-- seulement si la clé n'a jamais été allumée).
-- =============================================================================
create or replace function public.kraftstoff_beleg_ablehnung_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null;
  a jsonb; r jsonb; e jsonb; ab jsonb; v_ok boolean;
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_ablehnen') then return new; end if;
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  begin select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null; end;

  -- (1) une Ablehnung en place ne s'efface ni ne change ; son Beleg ne disparaît pas
  if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'belege') = 'array' then
    for a in select x from jsonb_array_elements(alt -> 'belege') x
              where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'ablehnungen') = 'array'
                and jsonb_array_length(x -> 'ablehnungen') > 0 loop
      r := null;
      select x into r from jsonb_array_elements(case when jsonb_typeof(neu -> 'belege') = 'array' then neu -> 'belege' else '[]'::jsonb end) x
       where jsonb_typeof(x) = 'object' and x ->> 'id' = a ->> 'id' limit 1;
      if r is null then
        raise exception using errcode = 'check_violation',
          message = 'Abgelehnter Tankbeleg bleibt erhalten (wird nie gelöscht)', detail = coalesce(a ->> 'id', '?');
      end if;
      for e in select z from jsonb_array_elements(a -> 'ablehnungen') z loop
        if not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(r -> 'ablehnungen') = 'array' then r -> 'ablehnungen' else '[]'::jsonb end) y
                        where y = e) then
          raise exception using errcode = 'check_violation',
            message = 'Ablehnung eines Tankbelegs wird nie geändert oder entfernt', detail = coalesce(e ->> 'protokollId', '?');
        end if;
      end loop;
    end loop;
  end if;

  -- (2) une Ablehnung NOUVELLE cite sa ligne du protocole et laisse le Beleg « fehlt »
  if jsonb_typeof(neu -> 'belege') = 'array' then
    for r in select x from jsonb_array_elements(neu -> 'belege') x
              where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'ablehnungen') = 'array'
                and jsonb_array_length(x -> 'ablehnungen') > 0 loop
      a := null;
      if alt is not null and jsonb_typeof(alt -> 'belege') = 'array' then
        select x into a from jsonb_array_elements(alt -> 'belege') x
         where jsonb_typeof(x) = 'object' and x ->> 'id' = r ->> 'id' limit 1;
      end if;
      for e in select z from jsonb_array_elements(r -> 'ablehnungen') z loop
        if a is not null and jsonb_typeof(a -> 'ablehnungen') = 'array'
           and exists (select 1 from jsonb_array_elements(a -> 'ablehnungen') y where y = e) then
          continue;
        end if;
        select exists (
          select 1 from public.kraftstoff_beleg_ablehnung p
           where p.id::text = e ->> 'protokollId'
             and p.beleg_id = r ->> 'id'
             and p.transaktion_id = r ->> 'transaktionId'
             and p.grund = e ->> 'grund'
             and (auth.uid() is null or p.akteur = auth.uid())
             and a is not null and a ->> 'status' = 'eingereicht'
             and coalesce(a ->> 'createdAt', '') = p.beleg_eingereicht_am
             and coalesce(r ->> 'status', '') = 'fehlt') into v_ok;
        if not coalesce(v_ok, false) then
          raise exception using errcode = 'check_violation',
            message = 'Abgelehnter Tankbeleg ohne Protokolleintrag — bitte über „Beleg ablehnen“',
            detail = coalesce(r ->> 'id', '?');
        end if;
      end loop;
    end loop;
  end if;
  return new;
end
$$;

create or replace function public.kraftstoff_beleg_abl_datei_halten()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key text := case when tg_op = 'DELETE' then old.key else new.key end;
  v_id  text := regexp_replace(v_key, '^(demo:)?file:', '');
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_ablehnen') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if exists (select 1 from public.kraftstoff_beleg_ablehnung p where v_id = any (p.datei_ids)) then
    if tg_op = 'DELETE' then
      raise exception using errcode = 'check_violation',
        message = 'Datei eines abgelehnten Tankbelegs wird nie gelöscht', detail = v_key;
    end if;
    if tg_op = 'UPDATE' and new.value is distinct from old.value then
      raise exception using errcode = 'check_violation',
        message = 'Datei eines abgelehnten Tankbelegs wird nie überschrieben', detail = v_key;
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end
$$;

create or replace function public.kraftstoff_beleg_geldfelder_pruefen(p_alt jsonb, p_neu jsonb)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  c_msg constant text := 'Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felder der Prüfung setzt nur die Kraftstoff-Verwaltung';
  -- die Felder des Kraftstoff-Managers (kraftstoff/repository.js, siehe Kopf)
  c_km constant text[] := array['betragGesendet', 'betragAusgezahlt', 'geprueftVon', 'geprueftAm',
    'differenzGesperrt', 'erinnerungsStufe', 'letzteErinnerungAm', 'erinnerungRufId', 'erinnerungRufIds',
    'revisionen', 'geloescht', 'deletedAt', 'geloeschtVon', 'loeschGrund', 'wiederhergestelltAm',
    'wiederhergestelltVon', 'dateiPapierkorb', 'dateiGeloescht'];
  nb jsonb; ob jsonb; t jsonb; a jsonb; f text;
  v_basis numeric; v_ges numeric; v_soll numeric; v_verb numeric; v_alt_verb numeric; v_bw numeric;
begin
  if not public.kraftstoff_beleg_geldfelder_fest_an() then return; end if;
  if not public.app_state_ma_sitzung() then return; end if;
  if p_neu is null or jsonb_typeof(p_neu -> 'belege') is distinct from 'array' then return; end if;
  for nb in select x from jsonb_array_elements(p_neu -> 'belege') x where jsonb_typeof(x) = 'object' loop
    ob := null;
    if jsonb_typeof(p_alt -> 'belege') = 'array' then
      select y into ob from jsonb_array_elements(p_alt -> 'belege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = nb ->> 'id' limit 1;
    end if;
    if ob is not null and ob = nb then continue; end if;

    if ob is not null and coalesce(ob ->> 'status', '') <> 'fehlt' then
      -- ① ein bestehender Beleg
      if coalesce(ob ->> 'status', '') <> 'eingereicht' then
        raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : status ' || coalesce(ob ->> 'status', '');
      end if;
      foreach f in array c_km loop
        if (nb -> f) is distinct from (ob -> f) then
          raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : ' || f;
        end if;
      end loop;
      if (nb -> 'verbuchtDifferenz') is distinct from (ob -> 'verbuchtDifferenz') then
        v_basis := coalesce(public.tankbeleg_doppel_zahl(ob -> 'betragAusgezahlt'), public.tankbeleg_doppel_zahl(ob -> 'betragGesendet'), 0);
        v_alt_verb := coalesce(public.tankbeleg_doppel_zahl(ob -> 'verbuchtDifferenz'),
                               least(round(coalesce(public.tankbeleg_doppel_zahl(ob -> 'belegBetrag'), 0) - v_basis, 2), 0));
        v_soll := least(round(coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0) - v_basis, 2), 0);
        v_verb := public.tankbeleg_doppel_zahl(nb -> 'verbuchtDifferenz');
        if v_verb is null or v_verb < v_alt_verb - 0.005
           or (abs(v_verb - v_soll) > 0.005 and abs(v_verb - v_alt_verb) > 0.005) then
          raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : verbuchtDifferenz';
        end if;
      end if;
      continue;
    end if;

    -- ② Einreichen : ein neuer Beleg, oder die Kachel « fehlt »
    t := null; a := null;
    if jsonb_typeof(p_alt -> 'transaktionen') = 'array' then
      select y into t from jsonb_array_elements(p_alt -> 'transaktionen') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = nb ->> 'transaktionId' limit 1;
    end if;
    if t is null then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : Transaktion';
    end if;
    if jsonb_typeof(p_alt -> 'anfragen') = 'array' then
      select y into a from jsonb_array_elements(p_alt -> 'anfragen') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = t ->> 'anfrageId' limit 1;
    end if;
    v_ges := public.tankbeleg_doppel_zahl(t -> 'betrag');
    v_basis := coalesce(round(public.tankbeleg_doppel_zahl(a -> 'betragFreigegeben'), 2), v_ges);
    if (public.tankbeleg_doppel_zahl(nb -> 'betragGesendet') is null) <> (v_ges is null)
       or abs(coalesce(public.tankbeleg_doppel_zahl(nb -> 'betragGesendet'), 0) - coalesce(v_ges, 0)) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : betragGesendet';
    end if;
    if (public.tankbeleg_doppel_zahl(nb -> 'betragAusgezahlt') is null) <> (v_basis is null)
       or abs(coalesce(public.tankbeleg_doppel_zahl(nb -> 'betragAusgezahlt'), 0) - coalesce(v_basis, 0)) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : betragAusgezahlt';
    end if;
    v_soll := least(round(coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0) - coalesce(v_basis, 0), 2), 0);
    v_verb := public.tankbeleg_doppel_zahl(nb -> 'verbuchtDifferenz');
    if v_verb is null or (abs(v_verb - v_soll) > 0.005 and abs(v_verb) > 0.005) then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : verbuchtDifferenz';
    end if;
    select coalesce(sum(coalesce(public.tankbeleg_doppel_zahl(z -> 'betrag'), 0)), 0) into v_bw
      from jsonb_array_elements(case when jsonb_typeof(p_neu -> 'bewegungen') = 'array' then p_neu -> 'bewegungen' else '[]'::jsonb end) z
     where jsonb_typeof(z) = 'object' and z ->> 'refId' = nb ->> 'id'
       and not (jsonb_typeof(p_alt -> 'bewegungen') = 'array' and exists (
             select 1 from jsonb_array_elements(p_alt -> 'bewegungen') w
              where jsonb_typeof(w) = 'object' and w ->> 'id' = z ->> 'id'));
    if abs(v_bw - v_verb) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : bewegungen ≠ verbuchtDifferenz';
    end if;
    foreach f in array c_km loop
      if f in ('betragGesendet', 'betragAusgezahlt', 'differenzGesperrt') then continue; end if;
      if (nb -> f) is not null and (ob is null or (nb -> f) is distinct from (ob -> f)) then
        raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : ' || f;
      end if;
    end loop;
  end loop;
end;
$$;
revoke all on function public.kraftstoff_beleg_geldfelder_pruefen(jsonb, jsonb) from public, anon, authenticated;
-- la greffe ⑥ retirée (le corps EN PLACE, motif greffé exactement une fois)
do $greffe$
declare
  v_fn  constant text := 'public.lohndroits_kraftstoff_konto_garde()';
  v_gr  constant text := 'if ob is null or nb is null or (coalesce(ob ->> ''status'', '''') <> ''eingereicht'' and not public.kraftstoff_beleg_teil_nachreichen(ob, nb)) then /* 400200 teilannahme */';
  v_alt constant text := 'if ob is null or nb is null or coalesce(ob ->> ''status'', '''') <> ''eingereicht'' then';
  v_def text;
begin
  if to_regprocedure(v_fn) is null then return; end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_gr) = 0 then return; end if;
  execute replace(v_def, v_gr, v_alt);
end
$greffe$;
drop function if exists public.kraftstoff_beleg_teil_nachreichen(jsonb, jsonb);
drop function if exists public.kraftstoff_beleg_teilannahme_protokollieren(text, text[], numeric, text, text);
