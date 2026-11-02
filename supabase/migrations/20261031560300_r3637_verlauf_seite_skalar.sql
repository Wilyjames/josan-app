-- =============================================================================
-- Hotfix r363.7.1 · K1-BAU-VSEITE (31.10.2026) — DER VERLAUF VERTRÄGT ALTZEILEN,
-- DEREN details / KV-EINTRAG KEIN OBJEKT IST.
-- =============================================================================
-- BEFUND (Deploy-Bestellung 22:17Z) : auf Prod, mit read_from["verlauf:kv"] = "aus",
-- antwortete rpc/verlauf_seite in 13 von 15 Rollen HTTP 400, SQLSTATE 22023
-- « cannot delete from scalar » (Ansicht plan / quartal). Ursache, in PGlite
-- nachgebaut (src/__tests__/umzug/verlauf-seite-skalar-pglite.test.js) :
--   verlauf_seite (zuletzt 20261031138300) maskiert die Beträge mit
--     (l.payload -> 'details') - array['abweichungCent', 'satzCentProStunde']
--   für jede Rolle OHNE lohn.betraege_lesen. Ist details ein jsonb-SKALAR
--   (Zahl, Text, true, null — Altdaten, verlauf_anhaengen nimmt e -> 'details'
--   wie geliefert), wirft der Operator 22023 und die GANZE Seite scheitert.
--   Genau die drei Rollen mit dem Recht (administrator, geschaeftsfuehrung, lohn)
--   liefen sauber : 16 − 3 = 13.
-- NACHBAR, dieselbe Klasse : eventlog_kv_anfuegen (20261031161400, U1 v2, der
--   Nachzug der KV-Kopie bei EIN — genau dann, wenn verlauf:kv = aus) entfernt
--   die Marke mit `x - '_neu'` von JEDEM Element einer rotierten Tranche, auch
--   von Alt-Elementen der KV-Kopie, die kein Objekt sind → 22023, das Insert
--   von verlauf_anhaengen scheitert. Und eventlog_kv_tranche_anhaengen
--   entdoppelt mit `distinct on (x ->> 'id')` : alle Elemente OHNE id (die
--   Skalare) fielen auf EINEN zusammen — mit dem behobenen 22023 ginge sonst
--   still ein Alt-Eintrag verloren.
--   Geprüft und ohne Befund : chat_faden_bilanz (prüft jsonb_typeof vor jedem
--   Zugriff), verlauf_ohne_fixgehalt (prüft jsonb_typeof), eventlog_kv_eintrag
--   (nur -> / ->>), eventlog_stand_nachfuehren (`- 'server'` unter
--   exception when others), verlauf_anhaengen (prüft jsonb_typeof(p_eintraege)).
--
-- DER GESTE (nur Lesen/Kopieren, KEINE Daten werden geändert) :
--   · verlauf_seite : die Maske greift nur, wenn details ein OBJEKT ist
--     (jsonb_typeof = 'object') ; Skalare, Arrays und null gehen UNVERÄNDERT
--     durch (sie tragen keinen Schlüssel abweichungCent). Sonst die Funktion von
--     20261031138300 Wort für Wort : gleiche Signatur, STABLE SECURITY DEFINER,
--     gleicher search_path, gleiche Rechte (create or replace behält die GRANTs,
--     hier zur Sicherheit wiederholt).
--   · eventlog_kv_anfuegen : `x - '_neu'` nur auf Objekte, sonst x unverändert.
--     Sonst Wort für Wort 20261031161400.
--   · eventlog_kv_tranche_anhaengen : entdoppelt nur Einträge MIT id ; ein
--     Eintrag ohne id wird nie mit einem anderen verschmolzen. Sonst Wort für
--     Wort 20261031161400.
-- Rechte : keine Policy, kein GRANT, keine Zeile von role_permissions ändert sich.
-- Daten : nichts gelöscht, nichts umgeschrieben.
--
-- Rejouable : create or replace.
-- ROLLBACK :
--   verlauf_seite aus 20261031138300 wieder einspielen ;
--   eventlog_kv_tranche_anhaengen und eventlog_kv_anfuegen aus 20261031161400 wieder einspielen.
-- =============================================================================

create or replace function public.verlauf_seite(p_domaene text DEFAULT NULL::text, p_von timestamp with time zone DEFAULT NULL::timestamp with time zone, p_bis timestamp with time zone DEFAULT NULL::timestamp with time zone, p_ref text DEFAULT NULL::text, p_vor_am timestamp with time zone DEFAULT NULL::timestamp with time zone, p_vor_id bigint DEFAULT NULL::bigint, p_limit integer DEFAULT 200)
 RETURNS TABLE(server_id bigint, id text, ts timestamp with time zone, domaene text, aktion text, akteur text, rolle text, ref text, vorher text, nachher text, grund text, details jsonb, dateien jsonb, demo boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_alle boolean;
  v_ids  text[];
  v_refs text[];
  v_name text;
  v_dom  text[];
  v_euro boolean := public.app_state_lese_recht('lohn.betraege_lesen');
begin
  if auth.uid() is null then
    raise exception 'verlauf_seite : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  -- W4 27.10.2026 : le journal entier pour qui lit le KV du journal ET n'est
  -- pas seulement Mitarbeiter ; sinon, ce qui me regarde.
  -- r35 27.10.2026 : « ce qui me regarde » = aussi les domaines de mes menus
  -- (verlauf_domaene_recht) et les lignes dont la ref est un de mes profils.
  v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');
  if not v_alle then
    v_ids  := public.app_state_eigene_ids();
    v_refs := v_ids || array(select 'ma:' || i from unnest(v_ids) i)
                    || public.glocke_profile_des_kontos(auth.uid());
    v_name := public.app_state_eigener_name();
    v_dom  := public.verlauf_lesbare_domaenen();
  end if;
  return query
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text,
           -- QCM C3 b 30.10.2026 : le Fixgehalt d'une personne pour lohn.betraege_lesen seul.
           case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
                else public.verlauf_ohne_fixgehalt(l.vorher) end,
           case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
                else public.verlauf_ohne_fixgehalt(l.nachher) end,
           l.grund,
           -- 27.10.2026 : les montants d'une Abrechnung pour lohn.betraege_lesen seul.
           -- Hotfix r363.7.1 31.10.2026 : die Maske nur auf ein Objekt ; Skalar/Array/null unverändert (sonst 22023).
           case when v_euro or jsonb_typeof(l.payload -> 'details') is distinct from 'object' then l.payload -> 'details'
                else (l.payload -> 'details') - array['abweichungCent', 'satzCentProStunde'] end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and (p_domaene is null or l.domaene = p_domaene or l.payload ->> 'domaene_roh' = p_domaene)
       and (p_von is null or l.am >= p_von)
       and (p_bis is null or l.am < p_bis)
       and (p_ref is null or l.ref_text = p_ref)
       and (p_vor_am is null or (l.am, l.id) < (p_vor_am, coalesce(p_vor_id, 9223372036854775807)))
       and (v_alle
            or coalesce(l.payload ->> 'domaene_roh', l.domaene) = any(v_dom)
            or l.akteur = auth.uid()
            or l.ref_text = any(v_refs)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any(v_ids)
                           or (v_name is not null and lower(btrim(l.payload -> 'details' ->> f)) = v_name)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce(p_limit, 200), 1), 500);
end;
$function$;
revoke all on function public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) from public, anon;
grant execute on function public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) to authenticated, service_role;

-- An eine Tranche anhängen, ohne Doppel über die id (③). Rendert die Zahl der wirklich angehängten.
create or replace function public.eventlog_kv_tranche_anhaengen(p_key text, p_eintraege jsonb)
returns int
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb;
  v_dazu jsonb;
begin
  if p_eintraege is null or jsonb_array_length(p_eintraege) = 0 then return 0; end if;
  insert into public.app_state (key, value, version, updated_at) values (p_key, '[]', 1, now()) on conflict (key) do nothing;
  v_alt := public.eventlog_kv_liste(p_key, true);
  if v_alt is null then
    raise warning 'eventlog_kv_tranche_anhaengen : % unlesbar, % Eintrag/Einträge nicht kopiert (eventlog_kv_reparieren)', p_key, jsonb_array_length(p_eintraege);
    return 0;
  end if;
  select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into v_dazu
    -- Hotfix r363.7.1 : ein Eintrag OHNE id (Altwert, Skalar) wird nie mit einem anderen verschmolzen.
    from (select distinct on (x ->> 'id' is null, coalesce(x ->> 'id', o::text)) x, o
            from jsonb_array_elements(p_eintraege) with ordinality t(x, o)
           where not (v_alt @> jsonb_build_array(jsonb_build_object('id', x ->> 'id')))
           order by x ->> 'id' is null, coalesce(x ->> 'id', o::text), o) s;
  if jsonb_array_length(v_dazu) = 0 then return 0; end if;
  update public.app_state set value = (v_alt || v_dazu)::text, version = coalesce(version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_array_length(v_dazu);
end;
$$;
revoke all on function public.eventlog_kv_tranche_anhaengen(text, jsonb) from public, anon, authenticated;

-- ① ② ③ : der Nachzug EINER Menge von Einträgen (KV-Form), für Trigger und Reparatur.
create or replace function public.eventlog_kv_anfuegen(p_eintraege jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_heute  text := to_char(now() at time zone 'utc', 'YYYY-MM-DD');
  v_log    jsonb;
  v_bleibt jsonb := '[]'::jsonb;
  v_weg    jsonb := '{}'::jsonb;
  v_x      jsonb;
  v_tag    text;
  v_k      text;
  v_neu    int := 0;
  v_dazu   int;
  v_stand  jsonb;
  v_anzahl bigint;
  v_ueber  bigint;
  v_rest   jsonb;
  v_nimm   jsonb;
  v_arch   jsonb := '{}'::jsonb;
  v_archiviert int := 0;
  v_astand jsonb;
  v_geaendert boolean := false;
  v_ids    jsonb := '{}'::jsonb;
begin
  if p_eintraege is null or jsonb_array_length(p_eintraege) = 0 then return jsonb_build_object('neu', 0); end if;
  perform set_config('josan.eventlog_stand_inkrementell', txid_current()::text, true);
  insert into public.app_state (key, value, version, updated_at) values ('state:eventlog', '[]', 1, now()) on conflict (key) do nothing;
  v_log := public.eventlog_kv_liste('state:eventlog', true);   -- EINE Sperre je Aufruf : die Nachzüge reihen sich am Server
  if v_log is null then
    perform set_config('josan.eventlog_stand_inkrementell', '', true);
    raise warning 'eventlog_kv_anfuegen : state:eventlog unlesbar, % Eintrag/Einträge nicht kopiert (eventlog_kv_reparieren)', jsonb_array_length(p_eintraege);
    return jsonb_build_object('neu', 0, 'unlesbar', true);
  end if;
  -- ② Rotation nach der SERVER-Zeit : was nicht von heute ist, geht in die Tranche SEINES Tages.
  for v_x in select * from jsonb_array_elements(v_log) loop
    v_tag := public.eventlog_kv_tag(v_x ->> 'ts');
    if v_tag = v_heute then v_bleibt := v_bleibt || jsonb_build_array(v_x);
    else v_weg := jsonb_set(v_weg, array[v_tag], coalesce(v_weg -> v_tag, '[]'::jsonb) || jsonb_build_array(v_x)); v_geaendert := true;
    end if;
    v_ids := jsonb_set(v_ids, array[coalesce(v_x ->> 'id', '')], 'true');
  end loop;
  -- Die neuen Einträge : heute → Tranche des Tages, sonst direkt in die Tranche ihres Tages (③ ohne Doppel).
  for v_x in select * from jsonb_array_elements(p_eintraege) loop
    if v_x ->> 'id' is null or v_ids ? (v_x ->> 'id') then continue; end if;
    v_ids := jsonb_set(v_ids, array[v_x ->> 'id'], 'true');
    v_tag := public.eventlog_kv_tag(v_x ->> 'ts');
    if v_tag = v_heute then v_bleibt := v_bleibt || jsonb_build_array(v_x); v_neu := v_neu + 1; v_geaendert := true;
    else v_weg := jsonb_set(v_weg, array[v_tag], coalesce(v_weg -> v_tag, '[]'::jsonb) || jsonb_build_array(v_x || '{"_neu": true}'::jsonb));
    end if;
  end loop;
  for v_k in select * from jsonb_object_keys(v_weg) loop
    -- Hotfix r363.7.1 : die Marke nur von einem Objekt entfernen ; ein Alt-Element, das kein Objekt ist, unverändert (sonst 22023).
    select coalesce(jsonb_agg(case when jsonb_typeof(x) = 'object' then x - '_neu' else x end), '[]'::jsonb) into v_rest
      from jsonb_array_elements(v_weg -> v_k) x;
    v_dazu := public.eventlog_kv_tranche_anhaengen('state:eventlog_tag_' || v_k, v_rest);
    -- nur die NEUEN zählen für den Zähler (rotierte waren schon in der Fenster)
    select v_neu + least(v_dazu, count(*) filter (where (x ->> '_neu') = 'true'))::int into v_neu from jsonb_array_elements(v_weg -> v_k) x;
  end loop;
  if v_geaendert then
    update public.app_state set value = v_bleibt::text, version = coalesce(version, 0) + 1, updated_at = now()
     where key = 'state:eventlog';
  end if;

  -- ① der Zähler, inkrementell ; unbekannt → einmal zählen
  select case when a.value is not null then a.value::jsonb end into v_stand from public.app_state a where a.key = 'state:eventlog_stand';
  if v_stand is not null and (v_stand ->> 'server') = 'true' and jsonb_typeof(v_stand -> 'anzahl') = 'number' then
    v_anzahl := (v_stand ->> 'anzahl')::bigint + v_neu;
  else
    perform set_config('josan.eventlog_stand_inkrementell', '', true);
    perform public.eventlog_stand_setzen();
    perform set_config('josan.eventlog_stand_inkrementell', txid_current()::text, true);
    select (a.value::jsonb ->> 'anzahl')::bigint into v_anzahl from public.app_state a where a.key = 'state:eventlog_stand';
  end if;

  -- ① ARCHIV : über 500 gehen die ältesten Einträge der Fenster ins Archiv (wie der Client).
  v_ueber := coalesce(v_anzahl, 0) - 500;
  while v_ueber > 0 loop
    select a.key into v_k from public.app_state a
     where starts_with(a.key, 'state:eventlog_tag_') and a.value is not null and a.value <> '[]'
     order by (a.key like '%ohne-datum') desc, a.key asc limit 1;
    if v_k is null then v_k := 'state:eventlog'; end if;
    v_rest := public.eventlog_kv_liste(v_k, true);
    if v_rest is null or jsonb_array_length(v_rest) = 0 then exit; end if;
    select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into v_nimm from jsonb_array_elements(v_rest) with ordinality t(x, o) where o <= v_ueber;
    select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into v_rest from jsonb_array_elements(v_rest) with ordinality t(x, o) where o > v_ueber;
    for v_x in select * from jsonb_array_elements(v_nimm) loop
      v_tag := 'state:eventlog_archiv_tag_' || public.eventlog_kv_tag(v_x ->> 'ts')
            || case when coalesce(v_x ->> 'ts', '') ~ '^\d{4}-\d{2}-\d{2}T\d{2}' then '__' || substr(v_x ->> 'ts', 12, 2) else '' end;
      v_arch := jsonb_set(v_arch, array[v_tag], coalesce(v_arch -> v_tag, '[]'::jsonb) || jsonb_build_array(v_x));
    end loop;
    for v_tag in select * from jsonb_object_keys(v_arch) loop
      v_archiviert := v_archiviert + public.eventlog_kv_tranche_anhaengen(v_tag, v_arch -> v_tag);
    end loop;
    v_arch := '{}'::jsonb;
    update public.app_state set value = v_rest::text, version = coalesce(version, 0) + 1, updated_at = now() where key = v_k;
    v_ueber := v_ueber - jsonb_array_length(v_nimm);
    v_anzahl := v_anzahl - jsonb_array_length(v_nimm);
    v_k := null;
  end loop;
  if v_archiviert > 0 then
    select case when a.value is not null then a.value::jsonb end into v_astand from public.app_state a where a.key = 'state:eventlog_archiv_stand';
    if v_astand is not null and jsonb_typeof(v_astand -> 'anzahl') = 'number' then
      update public.app_state set value = jsonb_build_object('anzahl', (v_astand ->> 'anzahl')::bigint + v_archiviert,
               'stand', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))::text,
             version = coalesce(version, 0) + 1, updated_at = now()
       where key = 'state:eventlog_archiv_stand';
    end if;   -- unbekannt bleibt unbekannt (wie archivStandLesen im Client)
  end if;

  insert into public.app_state as s (key, value, version, updated_at)
  values ('state:eventlog_stand', jsonb_build_object('anzahl', greatest(coalesce(v_anzahl, 0), 0),
            'stand', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'server', true)::text, 1, now())
  on conflict (key) do update set value = excluded.value, version = coalesce(s.version, 0) + 1, updated_at = now();
  perform set_config('josan.eventlog_stand_inkrementell', '', true);
  return jsonb_build_object('neu', v_neu, 'archiviert', v_archiviert, 'fenster', v_anzahl);
end;
$$;
revoke all on function public.eventlog_kv_anfuegen(jsonb) from public, anon, authenticated;
