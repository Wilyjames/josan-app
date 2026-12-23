-- =============================================================================
--  23.12.2026 · A5-MITTEILUNGEN — LA CLOCHE D'UN MESSAGE PRIVÉ ÉCRIT DEPUIS UNE BAUSTELLE.
--
--  DÉFAUT : un Mitarbeiter touche un collègue dans le fil d'une Baustelle et lui
--  écrit en privé (fil d_b_<semaine>_b<k>_<a>__<b>). Le message est écrit, mais
--  glocke_senden refuse la cloche (42501) : glocke_kollegen_sachverhalt ④ ne
--  connaît que le fil privé d'une Schicht (d_s_…_t<jour>_…). Le collègue n'apprend rien.
--
--  GESTE : le corps de 20261121030000 mot pour mot, plus la branche ④b. Conditions,
--  toutes lues par le serveur : le fil nomme exactement l'émetteur et le
--  destinataire (Stammdaten), et tous deux sont au plan de CETTE Baustelle, CETTE
--  semaine. Titre, texte, priorité et cible écrits par le serveur ; le contenu du
--  message ne voyage pas dans la cloche. Un tiers reste refusé (42501).
--
--  NE CHANGE PAS : glocke_senden, les autres faits, les droits de lecture des fils,
--  aucune table, aucune donnée. Rejouable. S'arrête sur un corps inconnu.
--  RETOUR : supabase/rollback/20261223540000_a5_glocke_privat_baustelle_1223_inverse.sql
--  Banc : src/__tests__/a5-mitteilungen-1223/glocke-privat-baustelle-pglite.test.js
--  JAMAIS posée par son auteur ; la pose est à COORD2.
-- =============================================================================

do $a5glp$
declare
  v_md5 text;
begin
  if to_regprocedure('public.glocke_kollegen_sachverhalt(text, text, text, text[], text)') is null
     or to_regprocedure('public.app_state_ma_slug(text)') is null then
    raise exception 'a5_glocke_privat_baustelle : glocke_kollegen_sachverhalt oder app_state_ma_slug fehlt — nichts wurde geändert'
      using errcode = 'P0001';
  end if;
  select md5(p.prosrc) into v_md5 from pg_catalog.pg_proc p
   where p.oid = to_regprocedure('public.glocke_kollegen_sachverhalt(text, text, text, text[], text)');
  if v_md5 not in ('4262733281895459d13b72e375c9be13', '8a007863137b34b669b3879dcc5ce297') then
    raise exception 'a5_glocke_privat_baustelle : glocke_kollegen_sachverhalt hat einen unbekannten Stand (md5 %) — nichts wurde geändert', v_md5
      using errcode = 'P0001';
  end if;
end $a5glp$;

create or replace function public.glocke_kollegen_sachverhalt(p_typ text, p_quelle text, p_text text,
                                                             p_eigene text[], p_x text)
returns jsonb
language plpgsql stable
security definer set search_path = ''
as $$
declare
  v_ich     text;      -- der Name des Absenders (Stammdaten), für die Texte
  v_id      text;
  v_a       jsonb;
  v_fg      jsonb;
  v_teil    text[];
  v_heute   date := (now() at time zone 'Europe/Berlin')::date;
  v_w       record;
  v_wj      jsonb;
  v_mo      date;
  v_tag     date;
  v_d       int;
  v_bi      int;
  v_m       text[];
  v_fp      jsonb;        -- ⑤ state:fuhrpark
  v_pv      jsonb;        -- ⑤ das Übernahme-Protokoll, das den Sachverhalt trägt
  v_fz      jsonb;        -- ⑤ das Fahrzeug, wie der Server es führt
  v_fzid    text;
  v_ts      timestamptz;
begin
  if p_x is null or p_x = '' or p_x = any (p_eigene) then return null; end if;
  select m.name into v_ich from public.mitarbeiter m
   where m.source_key = any (p_eigene) and m.deleted_at is null limit 1;
  v_ich := coalesce(nullif(btrim(v_ich), ''), 'Ein Kollege');

  -- ① SCHICHTTAUSCH — der Antrag in state:sonstige_antraege (antraege/repository.js)
  if p_typ in ('tausch_anfrage', 'tausch_kollege', 'tausch_zurueckgezogen') then
    v_id := substring(p_quelle from '^tausch-(?:anfrage|kollege|zurueckgezogen):(.+)$');
    if v_id is null then return null; end if;
    select e into v_a from jsonb_array_elements(
      coalesce(public.kv_json('state:sonstige_antraege') -> 'antraege', '[]'::jsonb)) e
     where e ->> 'id' = v_id and e ->> 'typ' = 'tausch'
       and coalesce((e ->> 'geloescht')::text, 'false') not in ('true')
     limit 1;
    if v_a is null then return null; end if;
    if p_typ = 'tausch_anfrage' then
      if not (v_a ->> 'mitarbeiterId' = any (p_eigene) and v_a ->> 'zielMitarbeiterId' = p_x
              and v_a ->> 'status' = 'kollege') then return null; end if;
      return jsonb_build_object('titel', 'Schichttausch — deine Zusage fehlt',
        'text', coalesce(nullif(btrim(v_a ->> 'name'), ''), v_ich) || ' möchte mit dir tauschen'
                || coalesce(' · ' || nullif(btrim(v_a #>> '{schichtRef,label}'), ''), ''),
        'prioritaet', 'wichtig', 'ziel', jsonb_build_object('tab', 'antr'));
    elsif p_typ = 'tausch_zurueckgezogen' then
      if not (v_a ->> 'mitarbeiterId' = any (p_eigene) and v_a ->> 'zielMitarbeiterId' = p_x
              and v_a ->> 'status' = 'entfallen') then return null; end if;
      return jsonb_build_object('titel', 'Schichttausch zurückgezogen',
        'text', coalesce(nullif(btrim(v_a ->> 'name'), ''), v_ich) || ' hat die Anfrage zurückgezogen',
        'prioritaet', 'info', 'ziel', jsonb_build_object('tab', 'antr'));
    else
      if not (v_a ->> 'zielMitarbeiterId' = any (p_eigene) and v_a ->> 'mitarbeiterId' = p_x) then return null; end if;
      return jsonb_build_object(
        'titel', case v_a ->> 'kollegeAntwort' when 'ja' then 'Dein Kollege sagt zu'
                                                when 'nein' then 'Dein Kollege sagt ab'
                                                else 'Antwort deines Kollegen zurückgenommen' end,
        'text', coalesce('Begründung: ' || nullif(btrim(v_a ->> 'kollegeGrund'), ''), ''),
        'prioritaet', case when v_a ->> 'kollegeAntwort' = 'ja' then 'info' else 'wichtig' end,
        'ziel', jsonb_build_object('tab', 'antr'));
    end if;
  end if;

  -- ② FAHRGEMEINSCHAFT — beide in DERSELBEN (state:fahrgemeinschaften,
  --    state:fahrgemeinschaft) ; nennt die Kennung eine FG, dann diese.
  if p_typ in ('fahrgemeinschaft_bestaetigt', 'fahrgemeinschaft_geaendert',
               'fahrgemeinschaft_bestaetigung_aufgehoben', 'fahrgemeinschaft_fahrer_ausgefallen',
               'fahrgemeinschaft_empfang') then
    for v_fg in
      select e from jsonb_array_elements(
               coalesce(public.kv_json('state:fahrgemeinschaften') -> 'fahrgemeinschaften', '[]'::jsonb)
            || coalesce(public.kv_json('state:fahrgemeinschaft') -> 'fahrten', '[]'::jsonb)) e
       where jsonb_typeof(e) = 'object'
         and (p_quelle is null or p_quelle not like 'fg-%' or p_quelle like 'fg-%:' || (e ->> 'id') || ':%')
    loop
      select array_agg(distinct k) into v_teil from (
        select v_fg #>> '{fahrer,maId}' k
        union all select coalesce(m ->> 'maId', case when jsonb_typeof(m) = 'string' then m #>> '{}' end)
          from jsonb_array_elements(case when jsonb_typeof(v_fg -> 'mitfahrer') = 'array' then v_fg -> 'mitfahrer' else '[]'::jsonb end
                                 || case when jsonb_typeof(v_fg -> 'mitglieder') = 'array' then v_fg -> 'mitglieder' else '[]'::jsonb end) m
      ) t where k is not null and k <> '';
      -- der abgelöste Fahrer steht nicht mehr in der FG : seine Kennung nennt
      -- die FG und ihn (fg-fahrer-abgeloest:<fg>:<x>), der neue Fahrer schickt.
      if (p_x = any (coalesce(v_teil, '{}'))
          or (p_quelle = 'fg-fahrer-abgeloest:' || (v_fg ->> 'id') || ':' || p_x
              and v_fg #>> '{fahrer,maId}' = any (p_eigene)))
         and coalesce(v_teil, '{}') && p_eigene then
        return jsonb_build_object(
          'titel', case p_typ
                     when 'fahrgemeinschaft_bestaetigt' then 'Fahrgemeinschaft bestätigt'
                     when 'fahrgemeinschaft_geaendert' then 'Fahrgemeinschaft geändert'
                     when 'fahrgemeinschaft_bestaetigung_aufgehoben' then 'Fahrgemeinschaft: Bestätigung aufgehoben'
                     when 'fahrgemeinschaft_fahrer_ausgefallen' then 'Fahrgemeinschaft: Fahrer ausgefallen'
                     else 'Mitfahrer bestätigt' end,
          'text', v_ich || ' · ' || coalesce(nullif(btrim(v_fg ->> 'baustelle'), ''), 'Fahrgemeinschaft')
                  || coalesce(' am ' || nullif(btrim(v_fg ->> 'datum'), ''), ''),
          'prioritaet', case when p_typ = 'fahrgemeinschaft_empfang' then 'info' else 'wichtig' end,
          'ziel', jsonb_build_object('view', case when p_typ = 'fahrgemeinschaft_empfang'
                                                  then 'fahrgemeinschaft' else 'plan' end));
      end if;
    end loop;
    return null;
  end if;

  -- ③ NOTFALL — nur an den Sakra der Schicht, in der der Melder HEUTE (oder
  --    in der Nacht von gestern) steht. Die Nachricht ist der Notfall selbst :
  --    sie bleibt, der Server stellt den Namen davor (Sicherheit vor
  --    Einschränkung, Auflage zu E1).
  if p_typ = 'ma_notfall' then
    for v_w in
      select a.value from public.app_state a
       where a.key like 'plan:week:%' and a.value is not null
         and substring(a.value from '"monday":"([0-9]{4}-[0-9]{2}-[0-9]{2}T[^"]*)"') is not null
    loop
      begin
        v_mo := (substring(v_w.value from '"monday":"([0-9]{4}-[0-9]{2}-[0-9]{2}T[^"]*)"')::timestamptz
                 at time zone 'Europe/Berlin')::date;
      exception when others then continue;
      end;
      continue when v_mo is null or v_mo < v_heute - 7 or v_mo > v_heute;
      v_wj := v_w.value::jsonb;
      foreach v_tag in array array[v_heute, v_heute - 1] loop
        v_d := v_tag - v_mo;
        continue when v_d < 0 or v_d > 6;
        for v_bi in 0 .. greatest(jsonb_array_length(coalesce(v_wj -> 'blocks', '[]'::jsonb)) - 1, -1) loop
          if public.glocke_plan_steht(v_wj, v_bi, v_d, p_eigene, false)
             and public.glocke_plan_steht(v_wj, v_bi, v_d, array[p_x], true) then
            return jsonb_build_object('titel', '🚨 Notfall-Standort',
              'text', left(v_ich || ': ' || coalesce(nullif(btrim(p_text), ''), 'Notfall'), 500),
              'prioritaet', 'kritisch', 'ziel', jsonb_build_object('view', 'msgs'));
          end if;
        end loop;
      end loop;
    end loop;
    return null;
  end if;

  -- ④ PRIVATER CHAT-FADEN — `chat:d_s_<woche>_b<k>_t<tag>_<a>__<b>:<msg>:ma:<x>`
  --    (chat/logic.js#direktKonvId) : beide stehen in DIESER Schicht. Der
  --    Inhalt reist nicht in der Glocke — er steht im Faden.
  if p_typ = 'chat_nachricht' then
    v_m := regexp_match(p_quelle, '^chat:d_s_([a-z0-9-]+)_b([0-9]+)_t([0-6])_[^:]*:.*:ma:' || regexp_replace(p_x, '([^a-zA-Z0-9])', '\\\1', 'g') || '$');
    if v_m is null then
      -- ④b DERSELBE PRIVATE FADEN, AUS EINER BAUSTELLE GEÖFFNET (23.12.2026, A5) —
      --    `chat:d_b_<woche>_b<k>_<a>__<b>:<msg>:ma:<x>` : der Faden nennt GENAU
      --    diese zwei Personen, und beide stehen in dieser Woche auf dieser
      --    Baustelle (gleich an welchem Tag).
      v_m := regexp_match(p_quelle, '^chat:d_b_([a-z0-9-]+)_b([0-9]+)_([a-z0-9-]+)__([a-z0-9-]+):[^:]+:ma:' || regexp_replace(p_x, '([^a-zA-Z0-9])', '\\\1', 'g') || '$');
      if v_m is null then return null; end if;
      if v_m[3] = v_m[4]
         or not exists (select 1 from public.mitarbeiter m where m.source_key = any (p_eigene) and m.deleted_at is null
                           and public.app_state_ma_slug(m.name) in (v_m[3], v_m[4]))
         or not exists (select 1 from public.mitarbeiter m where m.source_key = p_x and m.deleted_at is null
                           and public.app_state_ma_slug(m.name) in (v_m[3], v_m[4])
                           and public.app_state_ma_slug(m.name) <> public.app_state_ma_slug(v_ich)) then
        return null;
      end if;
      select a.value::jsonb into v_wj from public.app_state a
       where a.key like 'plan:week:%' and a.value is not null
         and btrim(regexp_replace(lower(substr(a.key, 11)), '[^a-z0-9]+', '-', 'g'), '-') = v_m[1]
       limit 1;
      if v_wj is null
         or not exists (select 1 from generate_series(0, 6) t where public.glocke_plan_steht(v_wj, v_m[2]::int, t, p_eigene, false))
         or not exists (select 1 from generate_series(0, 6) t where public.glocke_plan_steht(v_wj, v_m[2]::int, t, array[p_x], false)) then
        return null;
      end if;
      return jsonb_build_object('titel', 'Neue Nachricht: ' || v_ich,
        'text', v_ich || ' hat dir privat geschrieben.',
        'prioritaet', 'wichtig', 'ziel', jsonb_build_object('tab', 'chat'));
    end if;
    select a.value::jsonb into v_wj from public.app_state a
     where a.key like 'plan:week:%' and a.value is not null
       and btrim(regexp_replace(lower(substr(a.key, 11)), '[^a-z0-9]+', '-', 'g'), '-') = v_m[1]
     limit 1;
    if v_wj is null
       or not public.glocke_plan_steht(v_wj, v_m[2]::int, v_m[3]::int, p_eigene, false)
       or not public.glocke_plan_steht(v_wj, v_m[2]::int, v_m[3]::int, array[p_x], false) then
      return null;
    end if;
    return jsonb_build_object('titel', 'Neue Nachricht: ' || v_ich,
      'text', v_ich || ' hat dir im Schicht-Chat geschrieben.',
      'prioritaet', 'wichtig', 'ziel', jsonb_build_object('tab', 'chat'));
  end if;

  -- ⑤ FUHRPARK (21.11.2026, M8 · QR-Übernahme) — wer am QR ein Fahrzeug
  --    übernimmt, das einem Kollegen zugeordnet war, sagt es DIESEM Kollegen :
  --    « Fahrzeug weitergegeben » (fz-protokoll-ma-vorher:<protokoll>) und
  --    « Fahrzeug nicht mehr zugeordnet » (fz-entzug:<fahrzeug>:<x>).
  --    Der Sachverhalt steht in state:fuhrpark : ein Übernahme-Protokoll
  --    DIESES Kontos (maId), auf DIESEM Fahrzeug, höchstens 15 Minuten alt,
  --    nicht widerrufen, dessen « mitarbeiterIdVorher » der Empfänger ist —
  --    und der Empfänger hat das Fahrzeug wirklich gehalten (er steht noch am
  --    Fahrzeug oder in einer seiner Zuordnungen). Titel und Text vom Server.
  if p_typ in ('fz_protokoll', 'fahrzeug_entzogen') then
    v_id := null; v_fzid := null;
    if p_typ = 'fz_protokoll' then
      v_id := substring(p_quelle from '^fz-protokoll-ma-vorher:(.+)$');
      if v_id is null then return null; end if;
    else
      if p_quelle is null or p_quelle not like 'fz-entzug:%'
         or right(p_quelle, length(p_x) + 1) <> ':' || p_x
         or length(p_quelle) <= length('fz-entzug:') + length(p_x) + 1 then return null; end if;
      v_fzid := substr(p_quelle, length('fz-entzug:') + 1,
                       length(p_quelle) - length('fz-entzug:') - length(p_x) - 1);
    end if;
    v_fp := public.kv_json('state:fuhrpark');
    if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return null; end if;
    for v_pv in
      select e from jsonb_array_elements(
               case when jsonb_typeof(v_fp -> 'protokolle') = 'array' then v_fp -> 'protokolle' else '[]'::jsonb end) e
       where jsonb_typeof(e) = 'object'
         and e ->> 'art' = 'uebernahme'
         and e ->> 'maId' = any (p_eigene)
         and e ->> 'mitarbeiterIdVorher' = p_x
         and coalesce(e ->> 'widerrufen', 'false') = 'false'
         and ((p_typ = 'fz_protokoll' and e ->> 'id' = v_id)
              or (p_typ = 'fahrzeug_entzogen' and e ->> 'fahrzeugId' = v_fzid))
    loop
      begin
        v_ts := (v_pv ->> 'ts')::timestamptz;
      exception when others then v_ts := null;
      end;
      if v_ts is null or v_ts < now() - interval '15 minutes' or v_ts > now() + interval '5 minutes' then
        continue;
      end if;
      select f into v_fz from jsonb_array_elements(
               case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f
       where jsonb_typeof(f) = 'object' and f ->> 'id' = v_pv ->> 'fahrzeugId'
       limit 1;
      if v_fz is null then continue; end if;
      -- Entscheid CTRL (n°54) : NUR DER LETZTE FAHRER. Der Empfänger ist der
      -- Fahrer, den DIESES Protokoll ablöst — eine frühere Zuordnung zählt nicht :
      --   (a) er steht NOCH am Fahrzeug (die Zuordnung nach dem Protokoll ist
      --       noch nicht geschrieben), oder
      --   (b) das Fahrzeug steht schon beim Absender, und die Zuordnung des
      --       Empfängers wurde ZU ODER NACH der Stunde des Protokolls geschlossen,
      --       im selben Augenblick, in dem die offene Zuordnung des Absenders
      --       beginnt (fuhrpark/logic.js#zuordnungenAktualisiert : bis = von) —
      --       also die Zuordnung, die dieses Protokoll geschlossen hat, und nur sie.
      if not (coalesce(v_fz ->> 'mitarbeiterId', '') = p_x
              or (coalesce(v_fz ->> 'mitarbeiterId', '') = any (p_eigene)
                  and exists (
                    select 1
                      from jsonb_array_elements(
                             case when jsonb_typeof(v_fp -> 'zuordnungen') = 'array' then v_fp -> 'zuordnungen' else '[]'::jsonb end) z,
                           jsonb_array_elements(
                             case when jsonb_typeof(v_fp -> 'zuordnungen') = 'array' then v_fp -> 'zuordnungen' else '[]'::jsonb end) n
                     where jsonb_typeof(z) = 'object' and jsonb_typeof(n) = 'object'
                       and z ->> 'fahrzeugId' = v_pv ->> 'fahrzeugId'
                       and z ->> 'mitarbeiterId' = p_x
                       and z ->> 'bis' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]+)?Z$'
                       and z ->> 'bis' >= to_char(v_ts at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
                       and n ->> 'fahrzeugId' = v_pv ->> 'fahrzeugId'
                       and n ->> 'mitarbeiterId' = any (p_eigene)
                       and coalesce(n ->> 'bis', '') = ''
                       and n ->> 'von' = z ->> 'bis'))) then
        continue;
      end if;
      if p_typ = 'fz_protokoll' then
        begin
          v_ts := coalesce(nullif(v_pv ->> 'zeitpunkt', '')::timestamptz, v_ts);
        exception when others then null;
        end;
        return jsonb_build_object(
          'titel', 'Fahrzeug weitergegeben',
          'text', 'Übernahme ' || coalesce(nullif(btrim(v_fz ->> 'kennzeichen'), ''), 'Fahrzeug')
                  || ' · ' || to_char(v_ts at time zone 'Europe/Berlin', 'DD.MM.YYYY, HH24:MI')
                  || case when jsonb_typeof(v_pv -> 'km') = 'number' then ' · km ' || (v_pv ->> 'km') else '' end
                  || ' · protokolliert von ' || case when coalesce(v_pv ->> 'selbstAbholung', 'false') = 'true'
                                                     then 'QR (ohne Manager)' else 'Fuhrpark' end
                  || ' · übernommen von ' || v_ich,
          'prioritaet', 'info',
          'ziel', jsonb_build_object('tab', 'profil', 'fzProtokoll', v_pv ->> 'id'));
      end if;
      return jsonb_build_object(
        'titel', 'Fahrzeug nicht mehr zugeordnet',
        'text', coalesce(nullif(btrim(v_fz ->> 'kennzeichen'), ''), 'Das Fahrzeug')
                || coalesce(' · ' || nullif(btrim(v_fz ->> 'name'), ''), '')
                || ' ist dir nicht mehr zugeordnet.',
        'prioritaet', 'info',
        'ziel', jsonb_build_object('tab', 'profil'));
    end loop;
    return null;
  end if;

  return null;
end $$;

revoke all on function public.glocke_kollegen_sachverhalt(text, text, text, text[], text) from public, anon, authenticated;
