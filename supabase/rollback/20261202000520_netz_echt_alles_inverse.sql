-- =============================================================================
-- INVERSE de 20261202000520_netz_echt_alles.sql (M9, 02.12). JAMAIS JOUÉ D'OFFICE — seulement sur décision de M3.
-- Refuse 55000 tant que la clé netz:echt_alles_1202 est « an » — et (M40-NZ, lot 29-bis) tant que netz_steuerung_zurueck porte la marque
-- « -- lot 29 (netz-zurueck-garde » (jouer d'abord les inverses de 20261205101100 puis 20261205100700) ; (l'éteindre d'abord : la décision cesse aussitôt d'agir ;
-- revenir aussi, si voulu, par netz_steuerung_zurueck sur la version d'avant). Rend À L'OCTET les corps d'avant :
-- netz_motor_stufe (20261202000510), netz_motor_stufen_schutz (20261201001300), netz_motor_stufe_setzen (20261201003400),
-- netz_motor_vorgang_oeffnen (20261202000400), netz_steuerung_zurueck (20261201003700), netz_zwilling_verlauf_roh et
-- netz_echt_status (20261202000500), netz_motor_schutz (20261202000480), avec leurs droits d'avant (réémis à l'identique).
-- Retire les huit fonctions neuves (netz_motor_schutz rendue d'abord : plus rien ne les appelle).
-- N'efface RIEN : la table netz_echt_alles, ses lignes et toutes les versions de la Steuerung restent (inertes).
-- =============================================================================
do $g$
begin
  if coalesce((select value->>'netz:echt_alles_1202' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261202000520 verweigert: netz:echt_alles_1202 ist an (zuerst ausschalten)' using errcode = '55000';
  end if;
  if strpos(coalesce((select p.prosrc from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_steuerung_zurueck(integer,text,uuid)')), ''), '-- lot 29 (netz-zurueck-garde') > 0 then   -- M40-NZ (05.12, lot 29-bis, décision 134 (6), forme D43) : la garde du lot 29 est en vigueur
    raise exception 'Inverse 20261202000520 verweigert: netz_steuerung_zurueck trägt die Marke « -- lot 29 (netz-zurueck-garde » — zuerst die Inversen von 20261205101100 und 20261205100700 spielen (rückwärts)' using errcode = '55000';
  end if;
end
$g$;

create or replace function public.netz_motor_stufe(p_aktion text, p_ablauf text, p_nr int, p_signal text, p_simulation boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_null boolean;
  v_st int;
  v_gewollt int;
  v_schutz text;
  v_max int;
  v_standard boolean := false;   -- M9 (02.12) netz-echt-anwenden (F2) : niveau tiré du défaut global (hier : —)
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : read_from lu une fois par instruction (hier : —)
begin
  select bool_or(s.stufe = 0) into v_null from public.netz_motor_stufen s
   where s.aktion in (p_aktion, 'alle')
     and ((s.art = 'ablauf' and s.element = p_ablauf)
       or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
       or (s.art = 'signal' and s.element = p_signal));
  if coalesce(v_null, false) then
    v_st := 0;
  else
    select s.stufe into v_st from public.netz_motor_stufen s
     where s.aktion in (p_aktion, 'alle')
       and ((s.art = 'ablauf' and s.element = p_ablauf)
         or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
         or (s.art = 'signal' and s.element = p_signal))
     order by case s.art when 'signal' then 0 when 'schritt' then 1 else 2 end, (s.aktion = 'alle')
     limit 1;
    if v_st is null then
      v_st := case when jsonb_typeof(w #> array['stufen_standard', p_aktion]) = 'number'
                   then greatest(0, least(case when (w #>> array['stufen_standard', p_aktion])::numeric::int > 1 then case when public.netz_echt_frei_tx() then 3 else 1 end else 1 end, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (02.12) netz-echt-anwenden R3 : la condition lue UNE fois par transaction (netz_echt_frei_tx, cache set_config local) (hier : netz_echt_standard_frei() à chaque élément)
      v_standard := true;   -- M9 (02.12) netz-echt-anwenden (F2) : la valeur vient du défaut global, pas d'une ligne (hier : —)
    end if;
  end if;
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not (case when left(v_cache, 1) = 't' then substr(v_cache, 2, 1) = 't' else public.netz_motor_schalter('netz:stufen_1201') end) then   -- M9 (02.12) netz-schutz-erweitert : sous AN, la clé netz:stufen_1201 vient du cache de l'instruction (hier : netz_motor_schalter à chaque appel)
    v_st := least(v_st, 1);
  end if;
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  if v_schutz = 'paie' then
    v_st := 0;   -- M9 (01.12) R4 : la paie = niveau 0, rien, pas même proposé (verdrahtungKern.js SCHUTZ.paie) (hier : ramenée à 1)
  elsif v_schutz is not null then
    v_st := least(v_st, 1);
  end if;
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
    v_st := least(v_st, 1);
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null);
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

create or replace function public.netz_motor_stufen_schutz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.schutz := public.netz_motor_schutz_element(new.art, new.element);
  if new.schutz is not null and new.stufe > (case when new.schutz = 'paie' then 0 else 1 end) then   -- M9 (01.12) R4 : paie plafonnée à 0 (hier : tout garde-fou à 1)
    new.gewollt := new.stufe;
    new.stufe := case when new.schutz = 'paie' then 0 else 1 end;   -- M9 (01.12) R4 (hier : 1)
  elsif tg_op = 'INSERT' or new.stufe is distinct from old.stufe then
    new.gewollt := null;
  end if;
  return new;
end;
$$;
revoke all on function public.netz_motor_stufen_schutz() from public, anon, authenticated;

create or replace function public.netz_motor_stufe_setzen(p_art text, p_element text, p_aktion text, p_stufe int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_schutz text;
  s public.netz_motor_stufen;
begin
  if (case when public.netz_steuerung_an() then not public.netz_steuerung_freigabe_nehmen('stufe') else false end) then raise exception 'Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck' using errcode = '55000'; end if;   -- M9 (01.12) netz-steuerung-4 (6) : un jeton à usage unique écrit par la Steuerung dans la même transaction, consommé ici (hier : current_setting('josan.netz_steuerung'), réglable par l'appelant en SQL brut)
  if p_art is null or p_art not in ('ablauf', 'schritt', 'signal')
     or coalesce(p_element, '') !~ '^[A-Za-z0-9_:#./-]{2,160}$'
     or coalesce(p_aktion, 'alle') not in ('alle', 'starten', 'schliessen', 'weitergeben', 'erinnern')
     or p_stufe is null or p_stufe not between 0 and 3
     or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Stufe ungültig (art, element, aktion, stufe 0–3)' using errcode = '22023';
  end if;
  v_schutz := public.netz_motor_schutz_element(p_art, p_element);
  if v_schutz is not null and p_stufe > (case when v_schutz = 'paie' then 0 else 1 end) then   -- M9 (01.12) R4 : paie au-dessus de 0 refusée (hier : > 1)
    raise exception 'Schutz (%): dieses Element bleibt höchstens auf Stufe %', v_schutz, case when v_schutz = 'paie' then '0 (Aus)' else '1 (Vorschlagen)' end using errcode = '22023';   -- M9 (01.12) R4 (hier : toujours « Stufe 1 »)
  end if;
  insert into public.netz_motor_stufen (art, element, aktion, stufe, geaendert_am, geaendert_von, grund)
  values (p_art, p_element, coalesce(p_aktion, 'alle'), p_stufe, now(), v_wer, nullif(btrim(coalesce(p_grund, '')), ''))
  on conflict (art, element, aktion) do update
    set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von, grund = excluded.grund
  returning * into s;
  return jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz);
end;
$$;
revoke all on function public.netz_motor_stufe_setzen(text, text, text, int, text) from public, anon;
grant execute on function public.netz_motor_stufe_setzen(text, text, text, int, text) to authenticated, service_role;

create or replace function public.netz_motor_vorgang_oeffnen(p_ablauf text, p_nr int, p_anlass text, p_signal text,
                                                             p_herkunft text, p_vorschlag uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := public.netz_perf_heute();   -- M9 (02.12) netz-perf : le jour du PASSAGE (= tagesbericht_heute() hors tranches) (hier : tagesbericht_heute())
  v_s jsonb;
  v_t jsonb;
  v_id uuid;
begin
  select s into v_s from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and a.archiviert_am is null and (s ->> 'nr') = p_nr::text
   limit 1;
  if v_s is null then return null; end if;
  if public.netz_motor_schutz(p_ablauf, p_nr, p_signal) = 'paie' then return null; end if;   -- M9 (01.12) R4 : une étape de paie n'est pas même suivie (hier : suivie, gestes proposés)
  v_t := public.netz_motor_traeger(v_s ->> 'funktion_id', v_heute);
  insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, vorschlag_id, eroeffnet_am)   -- M9 (02.12) netz-perf (hier : eroeffnet_am par défaut)
  values (p_ablauf, p_nr, p_anlass, p_signal, p_herkunft, v_s ->> 'funktion_id', nullif(v_t ->> 'traeger', '')::uuid, v_t ->> 'art',
          public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric::int else 0 end),
          p_vorschlag, public.netz_perf_jetzt())   -- M9 (02.12) netz-perf (hier : now() par défaut)
  on conflict (ablauf_id, anlass, nr) do update   -- M9 (01.12) netz-motor-3 A : une étape ARRÊTÉE (nicht_verfolgt ; ou abgelehnt / eingespruch, fermées par motor-2) se rouvre sur la même ligne — la trace de l'arrêt reste au journal (hier : do nothing, plus jamais suivie)
    set stand = 'offen', geschlossen_am = null, geschlossen_von = null, grund = 'wieder_offen', eroeffnet_am = public.netz_perf_jetzt(),   -- M9 (02.12) netz-perf (hier : now())
        signal = excluded.signal, herkunft = excluded.herkunft, funktion_id = excluded.funktion_id, traeger = excluded.traeger,
        traeger_art = excluded.traeger_art, frist = excluded.frist, vorschlag_id = excluded.vorschlag_id
    where public.netz_motor_vorgaenge.stand = 'geschlossen' and public.netz_motor_vorgaenge.grund in ('nicht_verfolgt', 'abgelehnt', 'eingespruch')
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;

create or replace function public.netz_steuerung_zurueck(p_version int, p_grund text, p_simulation uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();
  v_grund text := public.netz_steuerung_grund(p_grund);
  e public.netz_motor_einstellungen;
  t public.netz_steuerung_versionen;
  s public.netz_steuerung_simulationen;
  v_ziel jsonb;
  v_extra jsonb;
  x jsonb;
  v_schutz text;
  v_st int;
  v_ist int;
  v_plan jsonb := '[]'::jsonb;
  v_nicht jsonb := '[]'::jsonb;
  v_hoch boolean;
  v_neu int;
begin
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  select * into t from public.netz_steuerung_versionen v where v.version = p_version;
  if t.version is null then
    raise exception 'Version % hat keine Momentaufnahme der Steuerung', p_version using errcode = '22023';
  end if;
  if p_version = e.version then
    raise exception 'Version % gilt schon', p_version using errcode = '22023';
  end if;
  v_extra := coalesce((select jsonb_agg(distinct y) from (
               select jsonb_array_elements(case when jsonb_typeof(t.werte -> 'schutz_extra') = 'array' then t.werte -> 'schutz_extra' else '[]'::jsonb end) y
               union select jsonb_array_elements(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'
                                                     then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end)) z), '[]'::jsonb);
  select coalesce(jsonb_object_agg(k.key, k.value), '{}'::jsonb) into v_ziel
    from jsonb_each(t.werte) k where public.netz_motor_standard() ? k.key;
  v_ziel := v_ziel || jsonb_build_object('schutz_extra', v_extra);
  if jsonb_typeof(v_ziel -> 'stufen_standard') = 'object' then   -- R5 (netz-motor-2) : le défaut global ne dépasse pas 1
    v_ziel := v_ziel || jsonb_build_object('stufen_standard', (select coalesce(jsonb_object_agg(k.key, case when jsonb_typeof(k.value) = 'number'
                then to_jsonb(least((k.value #>> '{}')::numeric, 1)) else k.value end), '{}'::jsonb) from jsonb_each(v_ziel -> 'stufen_standard') k));
  end if;
  -- le PLAN : chaque ligne à écrire, et si quelque chose remonte
  v_hoch := public.netz_steuerung_hoeher(e.werte, e.werte || v_ziel);
  for x in select y from jsonb_array_elements(t.stufen) y loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := least((x ->> 'stufe')::int, case when v_schutz = 'paie' then 0 when v_schutz is not null then 1 else 3 end);
    v_ist := (select ms.stufe from public.netz_motor_stufen ms where ms.art = x ->> 'art' and ms.element = x ->> 'element' and ms.aktion = x ->> 'aktion');
    if v_ist is distinct from v_st then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
      if v_ist is null or v_st > v_ist then v_hoch := true; end if;
    end if;
  end loop;
  for x in select jsonb_build_object('art', ms.art, 'element', ms.element, 'aktion', ms.aktion, 'stufe', ms.stufe) from public.netz_motor_stufen ms
            where not (t.stufen @> jsonb_build_array(jsonb_build_object('art', ms.art, 'element', ms.element, 'aktion', ms.aktion))) loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := least((x ->> 'stufe')::int, case when v_schutz = 'paie' then 0 else 1 end);   -- jamais remontée (hier : posée à 1 même depuis 0)
    if (x ->> 'stufe')::int is distinct from v_st then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
    end if;
    v_nicht := v_nicht || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
  end loop;
  if v_hoch or p_simulation is not null then
    if p_simulation is null then
      raise exception 'Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation (zuerst „Zurücksetzen simulieren“)' using errcode = '55000';
    end if;
    s := public.netz_steuerung_simulation_pruefen(p_simulation, v_wer, e.version, public.netz_steuerung_hash(t.werte, t.stufen));
  end if;
  perform public.netz_steuerung_ausgangslage();
  for x in select y from jsonb_array_elements(v_plan) y loop
    perform public.netz_steuerung_freigabe_geben('stufe');
    perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', x ->> 'aktion', (x ->> 'stufe')::int, v_grund);
  end loop;
  perform public.netz_steuerung_freigabe_geben('einstellungen');
  v_neu := (public.netz_motor_einstellungen_setzen(v_ziel, v_grund, e.version) ->> 'version')::int;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, simulation_id, ergebnis, grund, geaendert_von,
                                               verlauf_stand, verlauf_tage, simuliert_werte, simuliert_stufen)   -- M9 (01.12) netz-steuerung-5 (a) : idem pour un retour simulé ; une descente sans simulation : rien (hier : ergebnis seul)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), p_version, s.id, s.ergebnis, v_grund, v_wer,
          s.verlauf_stand, s.verlauf_tage, case when s.id is not null then coalesce(s.simuliert_werte, t.werte) end,
          case when s.id is not null then coalesce(s.simuliert_stufen, t.stufen) end);   -- (une simulation annoncée avant 003700 : l'instantané visé, de même md5)
  if s.id is not null then
    update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  end if;
  return jsonb_build_object('version', v_neu, 'zurueck_auf', p_version, 'nicht_exakt', v_nicht, 'mit_simulation', s.id is not null);
end;
$$;
revoke all on function public.netz_steuerung_zurueck(int, text, uuid) from public, anon;
grant execute on function public.netz_steuerung_zurueck(int, text, uuid) to authenticated, service_role;

create or replace function public.netz_zwilling_verlauf_roh(p_tage int, p_salz text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_von date := public.tagesbericht_heute() - p_tage;
  v_von_ts timestamptz := ((public.tagesbericht_heute() - p_tage)::timestamp at time zone 'Europe/Berlin');
  e public.netz_motor_einstellungen;
  u public.netz_motor_uhr;
  v_paie text[];
  v_funktionen jsonb;   -- M9 (02.12) netz-perf : les jours sans porteur / sans remplaçant, par fonction   -- M9 (02.12) netz-perf : les triples (ablauf, étape, signal) de paie, jugés UNE fois chacun (hier : netz_motor_schutz par ligne, ×2)
begin
  -- M9 (02.12) netz-perf : netz_motor_schutz (stable) est jugée une fois par triple DISTINCT des trois fenêtres, au lieu d'une fois par
  -- ligne et par liste (97 000 appels à 500 dossiers / 3 mois). Même fonction, mêmes arguments : même verdict, même sortie.
  select coalesce(array_agg(t.k), '{}') into v_paie
    from (select distinct jsonb_build_array(z.a, z.n, z.s)::text k, z.a, z.n, z.s
            from (select x.ablauf_id a, x.nr n, x.quelle s from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts
                  union select x.ablauf_id, x.nr, x.signal from public.netz_motor_vorgaenge x
                   where x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts
                  union select x.ablauf_id, x.nr, x.signal from public.netz_motor_aktionen x
                   where x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet')) z
          offset 0) t   -- la barrière : le verdict n'est pas poussé sous le distinct (sinon : une fois par ligne)
   where public.netz_motor_schutz(t.a, t.n, t.s) is not distinct from 'paie';
  -- M9 (02.12) netz-perf : « funktionen » — le porteur du jour (netz_motor_traeger) lu UNE fois par fonction et par jour ; « sans remplaçant »
  -- = le prédicat de netz_motor_empfaenger(2, f, jour) (20261201001100) sur CE porteur : un remplaçant en vigueur, autre que le
  -- porteur, présent, sans « Kann nicht » ce jour (hier : netz_motor_empfaenger(2, …) relisait le porteur)
  select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'ohne_traeger', coalesce(x.ot, '[]'::jsonb), 'ohne_vertretung', coalesce(x.ov, '[]'::jsonb)) order by f.id), '[]'::jsonb)
    into v_funktionen
    from public.tagesbericht_funktionen f
   cross join lateral (
     select jsonb_agg(g.t::date order by g.t) filter (where g.tr is null) ot,
            jsonb_agg(g.t::date order by g.t) filter (where not g.vertreten) ov
       from (select g1.t, g1.tr,
                    exists (select 1 from public.tagesbericht_zuordnungen z
                             where z.funktion_id = f.id and z.art = 'vertretung' and z.archiviert_am is null
                               and z.gueltig_ab <= g1.t::date and (z.gueltig_bis is null or z.gueltig_bis >= g1.t::date)
                               and z.profil_id is distinct from g1.tr
                               and not public.tagesbericht_abwesend_am(z.profil_id, g1.t::date)
                               and not exists (select 1 from public.tagesbericht_absagen a where a.funktion_id = f.id and a.profil_id = z.profil_id
                                                  and a.datum = g1.t::date and a.archiviert_am is null)) vertreten
               from (select g0.t, nullif(public.netz_motor_traeger(f.id, g0.t::date) ->> 'traeger', '')::uuid tr
                       from generate_series(v_von, v_heute, interval '1 day') g0(t) offset 0) g1) g) x
   where f.archiviert_am is null or f.archiviert_am >= v_von_ts;
  select * into e from public.netz_motor_einstellungen where id = 1;
  select * into u from public.netz_motor_uhr where id = 1;
  return jsonb_build_object(
    'format', 2, 'stichtag', v_heute, 'von', v_von, 'tage', p_tage,
    'schalter', jsonb_build_object('stufen_an', public.netz_motor_schalter('netz:stufen_1201'), 'testmodus', public.netz_motor_testmodus(),
                              'echtbetrieb_freigabe', coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an') || case when public.netz_echt_standard_frei() then '{"standard_frei": true}'::jsonb else '{}'::jsonb end,   -- M9 (02.12) netz-echt-anwenden : + standard_frei SEULEMENT sous la décision appliquée (le jumeau lève R5 comme le serveur ; AUS : à l'octet, empreinte inchangée) (hier : stufen_an, testmodus, echtbetrieb_freigabe seuls)
    'einstellungen', jsonb_build_object('version', e.version, 'geaendert_am', e.geaendert_am, 'werte', public.netz_zwilling_pseudo_werte(public.netz_motor_werte(), p_salz)),   -- M9 (01.12) netz-steuerung-6 (1) : les valeurs du réglage (schutz_extra, schritt_ende — clés et quelle —, leitung_funktion, toute chaîne) pseudonymisées par le même sel que quelle / signal / anlass ; sel null = inchangées, l'empreinte « stand » garde sa définition (hier : netz_motor_werte() tel quel, uuid en clair)
    'stufen', coalesce((select jsonb_agg(jsonb_build_object('art', s.art,
                 'element', case when s.art = 'signal' then public.netz_zwilling_pseudo(s.element, p_salz) else s.element end,
                 'aktion', s.aktion, 'stufe', s.stufe, 'gewollt', s.gewollt, 'schutz', s.schutz, 'geaendert_am', s.geaendert_am) order by s.art, s.element, s.aktion)
               from public.netz_motor_stufen s), '[]'::jsonb),
    'uhr', jsonb_build_object('an_seit', u.an_seit, 'echt_seit', u.echt_seit),
    'ablaeufe', coalesce((select jsonb_agg(jsonb_build_object('id', a.id,
                 'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', (s ->> 'nr')::int, 'funktion_id', s ->> 'funktion_id',
                                  'frist_werktage', case when jsonb_typeof(s -> 'frist_werktage') = 'number' then (s ->> 'frist_werktage')::numeric::int else 0 end)
                                  order by (s ->> 'nr')::int)
                               from jsonb_array_elements(a.schritte) s where (s ->> 'nr') ~ '^[1-8]$'), '[]'::jsonb)) order by a.id)
               from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb),
    'schutz', (with el(art, element) as (
                 select 'ablauf', a.id from public.tagesbericht_ablaeufe a where a.archiviert_am is null
                 union select 'schritt', a.id || '#' || (s ->> 'nr') from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
                  where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$'
                 union select 'ablauf', v.ablauf_id from public.netz_motor_vorgaenge v where v.eroeffnet_am >= v_von_ts or v.stand = 'offen'
                 union select 'schritt', v.ablauf_id || '#' || v.nr from public.netz_motor_vorgaenge v where v.eroeffnet_am >= v_von_ts or v.stand = 'offen'
                 union select 'signal', v.signal from public.netz_motor_vorgaenge v where v.signal is not null and (v.eroeffnet_am >= v_von_ts or v.stand = 'offen')
                 union select 'ablauf', p.ablauf_id from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= v_von_ts
                 union select 'schritt', p.ablauf_id || '#1' from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= v_von_ts
                 union select 'signal', p.quelle from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= v_von_ts
                 union select 'signal', x.signal from public.netz_motor_aktionen x where x.signal is not null and x.erstellt_am >= v_von_ts
                 union select s.art, s.element from public.netz_motor_stufen s)
               select coalesce(jsonb_object_agg(el.art || ':' || case when el.art = 'signal' then public.netz_zwilling_pseudo(el.element, p_salz) else el.element end,
                                                public.netz_motor_schutz_element(el.art, el.element)), '{}'::jsonb)
                 from el where el.element is not null),
    'feiertage', coalesce((select jsonb_agg(g.t::date order by g.t) from generate_series(v_von - 7, v_heute + 120, interval '1 day') g(t)
                 where extract(isodow from g.t) < 6 and not public.netz_motor_werktag(g.t::date)), '[]'::jsonb),
    'funktionen', v_funktionen,   -- M9 (02.12) netz-perf : calculé plus haut, un porteur par fonction et par jour (hier : l'expression ci-dessus, le porteur lu deux fois par jour — ohne_traeger, puis dans netz_motor_empfaenger(2))
    'gf_anzahl', cardinality(public.netz_motor_empfaenger(4, null, v_heute)),
    -- M9 (01.12) netz-steuerung-4 (1) : la paie en COMPTE, jamais un id (hier : les lignes de paie rendues comme les autres)
    'paie', jsonb_build_object(
      'vorschlaege', (select count(*)::int from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts
                        and jsonb_build_array(x.ablauf_id, x.nr, x.quelle)::text = any (v_paie)),
      'vorgaenge', (select count(*)::int from public.netz_motor_vorgaenge x where (x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts)
                      and jsonb_build_array(x.ablauf_id, x.nr, x.signal)::text = any (v_paie)),
      'aktionen', (select count(*)::int from public.netz_motor_aktionen x where (x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet'))
                     and jsonb_build_array(x.ablauf_id, x.nr, x.signal)::text = any (v_paie))),
    'vorschlaege', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'tun', p.tun, 'ablauf_id', p.ablauf_id, 'nr', p.nr,
                 'anlass', public.netz_zwilling_pseudo(p.anlass, p_salz), 'quelle', public.netz_zwilling_pseudo(p.quelle, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : anlass, quelle tels quels)
                 'stand', p.stand, 'erstellt_am', p.erstellt_am, 'entschieden_am', p.entschieden_am) order by p.erstellt_am, p.id)
               from (select * from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts
                        and not (jsonb_build_array(x.ablauf_id, x.nr, x.quelle)::text = any (v_paie))   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.erstellt_am desc limit 5000) p), '[]'::jsonb),
    'vorgaenge', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                 'anlass', public.netz_zwilling_pseudo(v.anlass, p_salz), 'signal', public.netz_zwilling_pseudo(v.signal, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : tels quels)
                 'herkunft', v.herkunft, 'funktion_id', v.funktion_id, 'traeger_da', v.traeger is not null, 'traeger_art', v.traeger_art, 'frist', v.frist,
                 'eroeffnet_am', v.eroeffnet_am, 'stand', v.stand, 'geschlossen_am', v.geschlossen_am, 'durch_motor', v.geschlossen_von = 'motor',
                 'grund', v.grund, 'vorschlag_id', v.vorschlag_id) order by v.eroeffnet_am, v.id)
               from (select * from public.netz_motor_vorgaenge x where (x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts)
                        and not (jsonb_build_array(x.ablauf_id, x.nr, x.signal)::text = any (v_paie))   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.eroeffnet_am desc limit 5000) v), '[]'::jsonb),
    'aktionen', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'schluessel', a.schluessel, 'aktion', a.aktion, 'vorgang_id', a.vorgang_id,
                 'vorschlag_id', a.vorschlag_id, 'ablauf_id', a.ablauf_id, 'nr', a.nr, 'signal', public.netz_zwilling_pseudo(a.signal, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : signal tel quel)
                 'palier', a.palier, 'grund', a.grund,
                 'stufe', a.stufe, 'gewollt', a.gewollt, 'schutz', a.schutz, 'simuliert', a.simuliert, 'zustand', a.zustand, 'faellig_ab', a.faellig_ab,
                 'erstellt_am', a.erstellt_am, 'erledigt_am', a.erledigt_am, 'durch_motor', a.erledigt_von = 'motor',
                 'durch_mensch', coalesce(a.erledigt_von <> 'motor', false), 'empfaenger_n', coalesce(cardinality(a.empfaenger), 0)) order by a.erstellt_am, a.id)
               from (select * from public.netz_motor_aktionen x where (x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet'))
                        and not (jsonb_build_array(x.ablauf_id, x.nr, x.signal)::text = any (v_paie))   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.erstellt_am desc limit 5000) a), '[]'::jsonb),
    'dossiers', (select coalesce(jsonb_agg(case when jsonb_typeof(d.d) = 'object' then d.d || jsonb_build_object('anlass', public.netz_zwilling_pseudo(d.d ->> 'anlass', p_salz)) else d.d end
                                           order by d.i), '[]'::jsonb)
                   from jsonb_array_elements(public.netz_motor_dossiers()) with ordinality d(d, i)));   -- M9 (01.12) netz-steuerung-4 (1) : l'anlass du dossier, même jeton que celui des étapes (hier : netz_motor_dossiers() tel quel)
end;
$$;
revoke all on function public.netz_zwilling_verlauf_roh(int, text) from public, anon, authenticated;
grant execute on function public.netz_zwilling_verlauf_roh(int, text) to service_role;

create or replace function public.netz_echt_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_echt boolean;
  w jsonb;
begin
  if not public.netz_echt_anwenden_an() then
    raise exception 'Die Entscheidung vom 02.12 ist nicht freigeschaltet (netz:echt_anwenden_1202)' using errcode = '55000';
  end if;
  perform public.tagesbericht_ablauf_konto();   -- 42501 : pas un compte du module
  v_echt := public.netz_motor_an() and not public.netz_motor_testmodus();
  w := public.netz_motor_werte();
  return jsonb_build_object('echt', v_echt,
    'automatisch', v_echt and public.netz_echt_standard_frei() and public.netz_motor_schalter('netz:stufen_1201')
                         and (case when jsonb_typeof(w -> 'stufe_max') = 'number' then (w ->> 'stufe_max')::numeric else 1 end) >= 2
                         and (case when jsonb_typeof(w #> '{stufen_standard,starten}') = 'number' then (w #>> '{stufen_standard,starten}')::numeric else 1 end) >= 2
                         and (case when jsonb_typeof(w #> '{stufen_standard,schliessen}') = 'number' then (w #>> '{stufen_standard,schliessen}')::numeric else 1 end) >= 2);
end;
$$;
revoke all on function public.netz_echt_status() from public, anon;
grant execute on function public.netz_echt_status() to authenticated, service_role;

-- netz_motor_schutz : le corps de 20261202000480, à l'octet
create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_a public.tagesbericht_ablaeufe;
  v_text text;
  v_extra jsonb := public.netz_motor_werte() -> 'schutz_extra';
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : clé et table lues une fois par instruction (hier : —)
  v_wort text;   -- M9 (02.12) netz-schutz-erweitert : la liste de mots (hier : —)
  v_klasse text;   -- M9 (02.12) netz-schutz-erweitert : le classement explicite (hier : —)
begin
  v_text := coalesce(p_ablauf, '') || ' ' || coalesce(p_signal, '');
  if p_ablauf is not null and to_regclass('public.tagesbericht_ablaeufe') is not null then
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = p_ablauf;
    if v_a.id is not null then
      v_text := v_text || ' ' || coalesce(v_a.name, '') || ' '
        || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                       from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
                      where p_nr is null or (s ->> 'nr') = p_nr::text), '');
    end if;
  end if;
  v_text := lower(v_text);
  v_text := replace(replace(replace(replace(v_text, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  if jsonb_typeof(v_extra) = 'array' and exists (
       select 1 from jsonb_array_elements_text(v_extra) x
        where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
    return 'extra';
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : clé AN = la plus stricte de (table, liste de mots) ; AUS = les lignes d'hier ci-dessous, inchangées (hier : sans ce bloc)
    if exists (select 1 from unnest(array['jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot']) x
                where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
      return 'extra';   -- M9 (02.12) netz-schutz-erweitert : schutz_extra du lot, ajouté à celui du réglage (aucune écriture) (hier : —)
    end if;
    v_wort := public.netz_schutz_wortliste(v_text);
    v_klasse := public.netz_schutz_klasse_von(p_ablauf, p_nr, p_signal);
    return case when v_wort = 'paie' or v_klasse = 'paie' then 'paie'   -- la paie gagne toujours (niveau 0)
                when v_wort is not null then v_wort                   -- mots §7 : garde-fou même si la table dit frei
                when v_klasse = 'frei' then null                      -- SEUL chemin vers « sans garde-fou »
                when v_klasse = 'unumkehrbar' then 'irreversibel'
                else v_klasse end;                                    -- catégorie de la table, ou 'neu' (non classé)
  end if;
  if v_text ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)' then return 'paie'; end if;
  if v_text ~ '(krank|arbeitsunfaehig|ueberstund|mehrarbeit|vorschuss|spesen)'
     or regexp_replace(v_text, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])au([^a-z]|$)' then return 'paie'; end if;   -- M9 (01.12) netz-steuerung-4 (7) : « HU-AU », « HU+AU » (et « HU - AU », « HU + AU ») échappent aussi à la paie, comme « HU/AU » ; « AU » seul, AU-Bescheinigung, Arbeitsunfähig… restent paie (hier : 'hu\s*/\s*au' — le seul « / »)
  if v_text ~ '(wochenplan|plansperre|planversand)' or v_text ~ '(^|[^a-z])kw([^a-z]|$)' then return 'plan'; end if;   -- M9 (01.12) R4 : Wochenplan / Plansperre / KW = garde-fou « plan », niveau 1 au plus (hier : non couvert)
  if v_text ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin)' then return 'person'; end if;
  if v_text ~ '(unterschrift|unterschreib|signatur|signier)' then return 'signatur'; end if;
  if v_text ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreibung|mahnung|lieferschein)' then return 'kunde'; end if;   -- M9 (01.12) R4 : + Lieferschein (hier : sans)
  if v_text ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf)' then return 'geld'; end if;
  if v_text ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)' then return 'irreversibel'; end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_schutz(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_motor_schutz(text, int, text) to service_role;

drop function if exists public.netz_echt_alles_lohn_modell(text, jsonb);
drop function if exists public.netz_echt_alles_lohn_gespeichert(text, int, text);
drop function if exists public.netz_echt_alles_lohnwort(text);
drop function if exists public.netz_echt_alles_norm(text);
drop function if exists public.netz_echt_alles_anwenden();
drop function if exists public.netz_echt_alles_tx();
drop function if exists public.netz_echt_alles_frei();
drop function if exists public.netz_echt_alles_an();
