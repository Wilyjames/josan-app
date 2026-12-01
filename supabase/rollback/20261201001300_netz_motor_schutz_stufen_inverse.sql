-- =============================================================================
-- INVERSE de 20261201001300_netz_motor_schutz_stufen.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant qu'une clé netz:* de read_from est "an" : éteindre D'ABORD.
-- Rend netz_motor_standard, _schutz, _stufe, _stufen_schutz, _stufe_setzen,
-- _einstellungen_setzen, _vorgang_oeffnen aux corps du lot B (20261201001000 / 001100) À L'OCTET, mêmes droits. Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if exists (select 1 from public.app_config c, jsonb_each_text(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) k
              where c.key = 'read_from' and k.key like 'netz:%' and k.value = 'an') then
    raise exception 'Inverse 20261201001300 refusé : une clé netz:* est an' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.netz_motor_standard()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'testmodus', true,
    'einspruch_stunden', 24,
    'stufe_max', 3,
    'stufen_standard', jsonb_build_object('schliessen', 3, 'erinnern', 3, 'starten', 2, 'weitergeben', 2),
    'paliers', jsonb_build_object('erinnerung', 1, 'vertretung', 2, 'leitung', 3, 'gf', 5),
    'leitung_funktion', 'einsatzleitung',
    'max_aktionen_pro_lauf', 25,
    'max_glocken_pro_lauf', 10,
    'schritt_ende', '{}'::jsonb,
    'schutz_extra', '[]'::jsonb);
$$;
revoke all on function public.netz_motor_standard() from public, anon, authenticated;
grant execute on function public.netz_motor_standard() to service_role;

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
  if v_text ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)' then return 'paie'; end if;
  if v_text ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin)' then return 'person'; end if;
  if v_text ~ '(unterschrift|unterschreib|signatur|signier)' then return 'signatur'; end if;
  if v_text ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreibung|mahnung)' then return 'kunde'; end if;
  if v_text ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf)' then return 'geld'; end if;
  if v_text ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)' then return 'irreversibel'; end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_schutz(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_motor_schutz(text, int, text) to service_role;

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
                   then greatest(0, least(3, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;
    end if;
  end if;
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not public.netz_motor_schalter('netz:stufen_1201') then
    v_st := least(v_st, 1);
  end if;
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  if v_schutz is not null then
    v_st := least(v_st, 1);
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
  if new.schutz is not null and new.stufe > 1 then
    new.gewollt := new.stufe;
    new.stufe := 1;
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
  if p_art is null or p_art not in ('ablauf', 'schritt', 'signal')
     or coalesce(p_element, '') !~ '^[A-Za-z0-9_:#./-]{2,160}$'
     or coalesce(p_aktion, 'alle') not in ('alle', 'starten', 'schliessen', 'weitergeben', 'erinnern')
     or p_stufe is null or p_stufe not between 0 and 3
     or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Stufe ungültig (art, element, aktion, stufe 0–3)' using errcode = '22023';
  end if;
  v_schutz := public.netz_motor_schutz_element(p_art, p_element);
  if v_schutz is not null and p_stufe > 1 then
    raise exception 'Schutz (%): dieses Element bleibt höchstens auf Stufe 1 (Vorschlagen)', v_schutz using errcode = '22023';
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

create or replace function public.netz_motor_einstellungen_setzen(p_werte jsonb, p_grund text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  e public.netz_motor_einstellungen;
  d jsonb := public.netz_motor_standard();
  k text;
  v_alt jsonb;
begin
  if jsonb_typeof(p_werte) is distinct from 'object' or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_werte) loop
    if not (d ? k) then raise exception 'Einstellung unbekannt: %', k using errcode = '22023'; end if;
  end loop;
  if (p_werte ? 'testmodus' and jsonb_typeof(p_werte -> 'testmodus') <> 'boolean')
     or (p_werte ? 'einspruch_stunden' and not (jsonb_typeof(p_werte -> 'einspruch_stunden') = 'number' and (p_werte ->> 'einspruch_stunden')::numeric between 1 and 168))
     or (p_werte ? 'stufe_max' and not (jsonb_typeof(p_werte -> 'stufe_max') = 'number' and (p_werte ->> 'stufe_max')::numeric in (0, 1, 2, 3)))
     or (p_werte ? 'max_aktionen_pro_lauf' and not (jsonb_typeof(p_werte -> 'max_aktionen_pro_lauf') = 'number' and (p_werte ->> 'max_aktionen_pro_lauf')::numeric between 0 and 500))
     or (p_werte ? 'max_glocken_pro_lauf' and not (jsonb_typeof(p_werte -> 'max_glocken_pro_lauf') = 'number' and (p_werte ->> 'max_glocken_pro_lauf')::numeric between 0 and 200))
     or (p_werte ? 'leitung_funktion' and coalesce(p_werte ->> 'leitung_funktion', '') !~ '^[a-z0-9_]{2,40}$')
     or (p_werte ? 'stufen_standard' and (jsonb_typeof(p_werte -> 'stufen_standard') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'stufen_standard') x
            where x.key not in ('schliessen', 'erinnern', 'starten', 'weitergeben') or jsonb_typeof(x.value) <> 'number' or (x.value #>> '{}')::numeric not in (0, 1, 2, 3))))
     or (p_werte ? 'paliers' and (jsonb_typeof(p_werte -> 'paliers') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'paliers') x
            where x.key not in ('erinnerung', 'vertretung', 'leitung', 'gf') or jsonb_typeof(x.value) <> 'number' or (x.value #>> '{}')::numeric not between 1 and 60)))
     or (p_werte ? 'schritt_ende' and (jsonb_typeof(p_werte -> 'schritt_ende') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'schritt_ende') x
            where x.key !~ '^[a-z0-9_]{2,40}#[1-8]$' or jsonb_typeof(x.value) <> 'object'
               or coalesce(x.value ->> 'quelle', '') !~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$' or coalesce(x.value ->> 'wenn', 'da') not in ('da', 'weg'))))
     or (p_werte ? 'schutz_extra' and (jsonb_typeof(p_werte -> 'schutz_extra') <> 'array' or exists (
           select 1 from jsonb_array_elements(p_werte -> 'schutz_extra') x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^[A-Za-z0-9_:#./-]{2,160}$'))) then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  -- les garde-fous ajoutés ne se retirent pas par un réglage
  v_alt := coalesce(e.werte -> 'schutz_extra', '[]'::jsonb);
  if p_werte ? 'schutz_extra' and exists (select 1 from jsonb_array_elements(v_alt) x where not ((p_werte -> 'schutz_extra') @> jsonb_build_array(x))) then
    raise exception 'Schutz: ein Schutz-Element lässt sich nicht per Einstellung entfernen' using errcode = '22023';
  end if;
  insert into public.netz_motor_einstellungen_verlauf (version, werte, geaendert_am, geaendert_von, grund)
  values (e.version, e.werte, e.geaendert_am, e.geaendert_von, e.grund);
  update public.netz_motor_einstellungen
     set werte = e.werte || p_werte, version = e.version + 1, geaendert_am = now(), geaendert_von = v_wer,
         grund = nullif(btrim(coalesce(p_grund, '')), '')
   where id = 1;
  return jsonb_build_object('version', e.version + 1, 'werte', public.netz_motor_werte());
end;
$$;
revoke all on function public.netz_motor_einstellungen_setzen(jsonb, text, int) from public, anon;
grant execute on function public.netz_motor_einstellungen_setzen(jsonb, text, int) to authenticated, service_role;

create or replace function public.netz_motor_vorgang_oeffnen(p_ablauf text, p_nr int, p_anlass text, p_signal text,
                                                             p_herkunft text, p_vorschlag uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_s jsonb;
  v_t jsonb;
  v_id uuid;
begin
  select s into v_s from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and a.archiviert_am is null and (s ->> 'nr') = p_nr::text
   limit 1;
  if v_s is null then return null; end if;
  v_t := public.netz_motor_traeger(v_s ->> 'funktion_id', v_heute);
  insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, vorschlag_id)
  values (p_ablauf, p_nr, p_anlass, p_signal, p_herkunft, v_s ->> 'funktion_id', nullif(v_t ->> 'traeger', '')::uuid, v_t ->> 'art',
          public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric::int else 0 end),
          p_vorschlag)
  on conflict (ablauf_id, anlass, nr) do nothing
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;
