-- =============================================================================
-- 20261111104000 · LOT D · FELD-MERGE — zwei Personen, DIESELBE Zeile, im selben Moment.
-- Inhaber-Entscheid 11.11.2026 : verschiedene Felder → BEIDE Änderungen bleiben ; dasselbe
-- gewöhnliche Feld (Text, Bemerkung, Ort, Kontakt) → die letzte Schreibung gilt, die andere
-- Person bekommt einen leisen Hinweis ; dasselbe SENSIBLE Feld (Stunden, Lohn, Geld, Mengen,
-- Freigabe-Status) → die zweite Schreibung wird ABGELEHNT, benannt, nie still überschrieben.
-- =============================================================================
-- WEG. Die Tür je Zeile (kv_zeilen_setzen, KERN v2i 20261101565000 + B1 20261106120000) bleibt
-- Zeichen für Zeichen, wie sie ist. Daneben eine NEUE Funktion kv_zeilen_setzen_felder mit
-- derselben Signatur : sie sperrt die KV-Kopie (dieselbe Sperre wie die Tür), führt je Eintrag
-- die drei Stände zusammen (alt = gelesen, neu = gewollt, gespeichert), schreibt `alt`/`neu` der
-- Änderung um und ruft DANN die Tür. Alle Regeln der Tür (CAS je Zeile, Prüfzeilen, *blob,
-- *waechter, Listen-Wache, Rechte des Aufrufers, Auslöser) gelten unverändert.
--
-- MANIFEST
--   Tabelle   kv_feld_merge_regeln (domaene, teil → gewoehnlich[], sensibel[], stempel[], atome, rest)
--             kv_feld_merge_hinweise (wer wurde wo überschrieben ; OHNE Werte)
--             beide : RLS an, keine Policy, kein Grant an anon/authenticated.
--             Klassen in tabellen_klassen HIER gesetzt : regeln = referenz, hinweise = betrieb.
--   Funktion  feld_merge_an(domaene)                       STABLE DEFINER  Schalter
--             kv_feld_merge_regel(domaene, teil)           STABLE DEFINER  Regel lesen
--             kv_feld_merge_drei(alt, neu, ist, regel)     IMMUTABLE       reine Drei-Wege-Zusammenführung
--             kv_feld_merge_letzter(key, teil, id)         STABLE DEFINER  nur INNERHALB der neuen Tür
--             kv_feld_merge_hinweis_buchen(...)            DEFINER         nur INNERHALB der neuen Tür
--             kv_feld_merge_hinweise_lesen(seit)           STABLE DEFINER  nur die EIGENEN Hinweise
--             kv_feld_merge_hinweise_gesehen(bis)          DEFINER         nur die EIGENEN Hinweise
--             kv_zeilen_setzen_felder(key, aenderungen, entfernen)  INVOKER (wie die Tür)
--   Schalter  app_config.read_from["feld_merge.<domaene>"] = "ein" ; Standard AUS. Zusätzlich muss
--             schreib_zeile.<domaene> = "ein" sein und eine Regel für den Teil bestehen.
--             AUS : kv_zeilen_setzen_felder gibt WÖRTLICH die Antwort von kv_zeilen_setzen zurück
--             (ein einziger Aufruf mit unveränderten Argumenten).
--   Rechte    unverändert : keine Policy auf bestehenden Tabellen, kein role_permissions ; die neue
--             Tür ist INVOKER, die KV-Kopie schreibt der Aufrufer mit seinen Rechten wie heute.
--   Daten     keine bestehende Zeile geändert, nichts gelöscht.
--   Sperre    nur CREATE (zwei neue Tabellen, Funktionen) : keine Sperre auf bestehenden Tabellen.
-- ROLLBACK : Schalter feld_merge.* entfernen (sofort der heutige Weg) ; bei Bedarf
--   drop function public.kv_zeilen_setzen_felder(text, jsonb, jsonb) — der Client fällt bei
--   PGRST202/42883 von selbst auf kv_zeilen_setzen zurück. Die Tabellen bleiben (Spur).
-- =============================================================================

-- ① Schalter -------------------------------------------------------------------
create or replace function public.feld_merge_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> ('feld_merge.' || p_domaene) = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.feld_merge_an(text) is
  'LOT D (11.11.2026) : Schalter je Domaene, app_config.read_from["feld_merge.<domaene>"] = "ein". Absent = AUS.';
revoke all on function public.feld_merge_an(text) from public, anon;
grant execute on function public.feld_merge_an(text) to authenticated, service_role;

-- ② Regeln je Domäne × Teil ------------------------------------------------------
create table if not exists public.kv_feld_merge_regeln (
  domaene     text not null,
  teil        text not null default '',
  gewoehnlich text[] not null default '{}',     -- letzte Schreibung gilt, Hinweis an die andere Person
  sensibel    text[] not null default '{}',     -- zweite Schreibung abgelehnt
  stempel     text[] not null default '{}',     -- technische Stempel (updatedAt …) : meine gilt, ohne Hinweis
  atome       jsonb  not null default '[]'::jsonb check (jsonb_typeof(atome) = 'array'),   -- [["von","bis","pause"], …] : zusammen oder gar nicht
  rest        text   not null default 'sensibel' check (rest in ('sensibel', 'gewoehnlich')),   -- nicht genannte Felder
  notiz       text,
  primary key (domaene, teil)
);
comment on table public.kv_feld_merge_regeln is
  'LOT D : Feld-Regeln der Drei-Wege-Zusammenfuehrung je Domaene und Teil (gewoehnlich / sensibel / stempel / atome ; rest = Klasse der nicht genannten Felder, Standard sensibel). Ohne Zeile : kein Feld-Merge fuer den Teil.';
alter table public.kv_feld_merge_regeln enable row level security;
revoke all on table public.kv_feld_merge_regeln from public, anon, authenticated;
grant select on table public.kv_feld_merge_regeln to service_role;
-- Klasse (tabellen_klassen, wache1 ①) : in DERSELBEN Migration wie die Tabelle (Entscheid des Inhabers, Lot D 12.11.2026).
insert into public.tabellen_klassen (tabelle, klasse, begruendung) values
  ('kv_feld_merge_regeln', 'referenz',
   'LOT D Feld-Merge (11.11.2026) : Feld-Regeln je Domaene und Teil (gewoehnlich / sensibel / stempel / atome / rest), gesetzt durch Migration. Was sich einstellt, bleibt.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

create or replace function public.kv_feld_merge_regel(p_domaene text, p_teil text)
returns public.kv_feld_merge_regeln
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select r.* from public.kv_feld_merge_regeln r where r.domaene = p_domaene and r.teil = coalesce(p_teil, '');
$$;
revoke all on function public.kv_feld_merge_regel(text, text) from public, anon;
grant execute on function public.kv_feld_merge_regel(text, text) to authenticated, service_role;

-- ③ Die reine Zusammenführung ----------------------------------------------------
-- alt = der Eintrag, wie die Geste ihn gelesen hat ; neu = wie sie ihn will (JSON-Text) ;
-- ist = wie er gespeichert ist (JSON-Text). Nur die ERSTE Ebene der Felder ; ein verschachteltes
-- Feld (Objekt, Liste) zählt als EIN Wert. Antwort :
--   { ok:true,  text:<zusammengeführter JSON-Text>, hinweise:[felder], meine:[felder] }
--   { ok:false, feld:<das sensible Feld, das beide verschieden gesetzt haben> }
-- Reihenfolge der Schlüssel : die des gespeicherten Eintrags, meine neuen Felder dahinter.
create or replace function public.kv_feld_merge_drei(p_alt jsonb, p_neu text, p_ist text, p_regel jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  j_neu  jsonb := p_neu::jsonb;
  j_ist  jsonb := p_ist::jsonb;
  v_gew  text[] := array(select jsonb_array_elements_text(coalesce(p_regel -> 'gewoehnlich', '[]'::jsonb)));
  v_sen  text[] := array(select jsonb_array_elements_text(coalesce(p_regel -> 'sensibel', '[]'::jsonb)));
  v_stp  text[] := array(select jsonb_array_elements_text(coalesce(p_regel -> 'stempel', '[]'::jsonb)));
  v_rest text := coalesce(p_regel ->> 'rest', 'sensibel');
  v_keys text[];
  v_done text[] := '{}'::text[];
  v_mine text[] := '{}'::text[];
  v_hin  text[] := '{}'::text[];
  v_diff text[];
  g      text[];
  k      text;
  f      text;
  atom   jsonb;
  v_ich  boolean;
  v_srv  boolean;
  v_text text;
begin
  if jsonb_typeof(p_alt) <> 'object' or jsonb_typeof(j_neu) <> 'object' or jsonb_typeof(j_ist) <> 'object' then
    return jsonb_build_object('ok', false, 'feld', '');
  end if;
  select array_agg(x order by x) into v_keys
    from (select jsonb_object_keys(p_alt) union select jsonb_object_keys(j_neu) union select jsonb_object_keys(j_ist)) t(x);
  foreach k in array coalesce(v_keys, '{}'::text[]) loop
    if k = any (v_done) then continue; end if;
    g := array[k];
    for atom in select x from jsonb_array_elements(coalesce(p_regel -> 'atome', '[]'::jsonb)) x loop
      if jsonb_typeof(atom) = 'array' and atom ? k then
        g := array(select jsonb_array_elements_text(atom));
        exit;
      end if;
    end loop;
    v_done := v_done || g;
    v_ich := false; v_srv := false; v_diff := '{}'::text[];
    foreach f in array g loop
      if (j_neu -> f) is distinct from (p_alt -> f) then v_ich := true; end if;
      if (j_ist -> f) is distinct from (p_alt -> f) then v_srv := true; end if;
      if (j_neu -> f) is distinct from (j_ist -> f) then v_diff := v_diff || f; end if;
    end loop;
    if not v_ich then continue; end if;            -- ich habe die Gruppe nicht angefasst : der gespeicherte Stand bleibt
    if v_srv and cardinality(v_diff) > 0 then      -- beide haben sie angefasst, mit verschiedenem Ergebnis
      if g <@ v_stp then
        null;                                       -- technischer Stempel : meine Schreibung, kein Hinweis
      elsif exists (select 1 from unnest(g) x
                     where x = any (v_sen) or (not (x = any (v_gew)) and not (x = any (v_stp)) and v_rest = 'sensibel')) then
        return jsonb_build_object('ok', false, 'feld', v_diff[1]);
      else
        v_hin := v_hin || array(select x from unnest(v_diff) x where not (x = any (v_stp)));
      end if;
    end if;
    v_mine := v_mine || g;
  end loop;
  select '{' || coalesce(string_agg(to_json(t.k)::text || ':' || t.w, ',' order by t.grp, t.o), '') || '}' into v_text
    from (
      select i.k, case when i.k = any (v_mine) then n.w::text else i.w::text end as w, 1 as grp, i.o
        from json_each(p_ist::json) with ordinality i(k, w, o)
        left join lateral (select n0.w from json_each(p_neu::json) n0(k, w) where n0.k = i.k limit 1) n on true
       where not (i.k = any (v_mine) and n.w is null)          -- ich habe das Feld entfernt
      union all
      select n.k, n.w::text, 2, n.o
        from json_each(p_neu::json) with ordinality n(k, w, o)
       where n.k = any (v_mine) and not (j_ist ? n.k)           -- mein neues Feld
    ) t;
  return jsonb_build_object('ok', true, 'text', v_text, 'hinweise', to_jsonb(v_hin), 'meine', to_jsonb(v_mine));
end;
$$;
comment on function public.kv_feld_merge_drei(jsonb, text, text, jsonb) is
  'LOT D : Drei-Wege-Zusammenfuehrung EINES Eintrags auf der ersten Feld-Ebene (alt gelesen, neu gewollt, ist gespeichert). Verschiedene Felder : beide bleiben ; dasselbe gewoehnliche Feld : neu gilt (hinweise) ; dasselbe sensible Feld : ok=false, feld.';
revoke all on function public.kv_feld_merge_drei(jsonb, text, text, jsonb) from public, anon;
grant execute on function public.kv_feld_merge_drei(jsonb, text, text, jsonb) to authenticated, service_role;

-- ④ Hinweise an die überschriebene Person (OHNE Werte) ----------------------------
create table if not exists public.kv_feld_merge_hinweise (
  id          bigint generated always as identity primary key,
  schluessel  text not null,
  teil        text not null default '',
  eintrag_id  text not null,
  feld        text not null,
  verlierer   uuid,                              -- wer die Zeile zuletzt geschrieben hatte (null : unbekannt, z. B. am Blob vorbei)
  gewinner    uuid,
  am          timestamptz not null default now(),
  gesehen_am  timestamptz
);
create index if not exists kv_feld_merge_hinweise_verlierer_idx
  on public.kv_feld_merge_hinweise (verlierer, id) where gesehen_am is null;
comment on table public.kv_feld_merge_hinweise is
  'LOT D : Spur « dein Feld wurde gleichzeitig von jemand anderem neu gesetzt » (gewoehnliches Feld, letzte Schreibung gilt). Keine Werte, nur Ort und Zeit. Geschrieben nur innerhalb kv_zeilen_setzen_felder.';
alter table public.kv_feld_merge_hinweise enable row level security;
revoke all on table public.kv_feld_merge_hinweise from public, anon, authenticated;
grant select on table public.kv_feld_merge_hinweise to service_role;
-- Klasse (tabellen_klassen, wache1 ①) : in DERSELBEN Migration wie die Tabelle (Entscheid des Inhabers, Lot D 12.11.2026).
insert into public.tabellen_klassen (tabelle, klasse, begruendung) values
  ('kv_feld_merge_hinweise', 'betrieb',
   'LOT D Feld-Merge (11.11.2026) : Spur « dein Feld wurde gleichzeitig neu gesetzt », ohne Werte, geschrieben nur in kv_zeilen_setzen_felder. Was im Betrieb entsteht, geht mit der Werksruecksetzung.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- Wer hat die Zeile zuletzt geschrieben ? Nur INNERHALB der neuen Tür (Marke josan.kv_feld_merge = txid).
create or replace function public.kv_feld_merge_letzter(p_key text, p_teil text, p_id text)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select z.geaendert_von from public.kv_zeilen z
   where z.schluessel = p_key and z.teil = coalesce(p_teil, '') and z.eintrag_id = p_id
     and coalesce(current_setting('josan.kv_feld_merge', true), '') = txid_current()::text
     and public.app_state_lesbar(p_key);
$$;
revoke all on function public.kv_feld_merge_letzter(text, text, text) from public, anon;
grant execute on function public.kv_feld_merge_letzter(text, text, text) to authenticated, service_role;

create or replace function public.kv_feld_merge_hinweis_buchen(p_key text, p_teil text, p_id text, p_felder text[], p_verlierer uuid)
returns void
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
begin
  -- nur innerhalb der neuen Tür, und nur wenn die KV-Kopie dieses Schlüssels in DIESER Transaktion geschrieben wurde
  if coalesce(current_setting('josan.kv_feld_merge', true), '') <> txid_current()::text
     or not exists (select 1 from public.app_state a where a.key = p_key and a.updated_at = now()) then
    raise exception 'kv_feld_merge_hinweis_buchen : nur innerhalb von kv_zeilen_setzen_felder' using errcode = '42501';
  end if;
  insert into public.kv_feld_merge_hinweise (schluessel, teil, eintrag_id, feld, verlierer, gewinner)
  select p_key, coalesce(p_teil, ''), p_id, f, p_verlierer, auth.uid()
    from unnest(p_felder) f
   where coalesce(f, '') <> '' and p_verlierer is distinct from auth.uid();
end;
$$;
revoke all on function public.kv_feld_merge_hinweis_buchen(text, text, text, text[], uuid) from public, anon;
grant execute on function public.kv_feld_merge_hinweis_buchen(text, text, text, text[], uuid) to authenticated, service_role;

-- Die EIGENEN, noch nicht gesehenen Hinweise (höchstens 50), nur für Schlüssel, die das Konto liest.
create or replace function public.kv_feld_merge_hinweise_lesen(p_seit timestamptz default null)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'schluessel', h.schluessel, 'teil', h.teil,
                                               'eintrag', h.eintrag_id, 'feld', h.feld, 'am', h.am) order by h.id), '[]'::jsonb)
    from (select x.* from public.kv_feld_merge_hinweise x
           where auth.uid() is not null and x.verlierer = auth.uid() and x.gesehen_am is null
             and (p_seit is null or x.am > p_seit)
             and public.app_state_lesbar(x.schluessel)
           order by x.id desc limit 50) h;
$$;
revoke all on function public.kv_feld_merge_hinweise_lesen(timestamptz) from public, anon;
grant execute on function public.kv_feld_merge_hinweise_lesen(timestamptz) to authenticated, service_role;

create or replace function public.kv_feld_merge_hinweise_gesehen(p_bis bigint)
returns integer
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  n integer;
begin
  update public.kv_feld_merge_hinweise h set gesehen_am = now()
   where auth.uid() is not null and h.verlierer = auth.uid() and h.gesehen_am is null and h.id <= p_bis;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.kv_feld_merge_hinweise_gesehen(bigint) from public, anon;
grant execute on function public.kv_feld_merge_hinweise_gesehen(bigint) to authenticated, service_role;

-- ⑤ Die neue Tür -----------------------------------------------------------------
create or replace function public.kv_zeilen_setzen_felder(p_key text, p_aenderungen jsonb, p_entfernen jsonb default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_dom    public.kv_zeilen_domaenen;
  v_regel  public.kv_feld_merge_regeln;
  v_alt    text;
  a        jsonb;
  s        jsonb;
  v_teil   text;
  v_id     text;
  v_sub    text;
  v_ist    text;
  v_m      jsonb;
  v_neu    jsonb := '[]'::jsonb;
  v_fusion jsonb := '[]'::jsonb;
  v_hin    jsonb := '[]'::jsonb;
  v_res    jsonb;
  h        jsonb;
begin
  v_dom := public.kv_zeilen_domaene(p_key);
  -- Schalter AUS, Domäne ohne Regel, eigene Tür, demo:, Teilsicht, Form der Tür überlassen : die Tür, WÖRTLICH.
  if v_dom.domaene is null or v_dom.tuer is not null or p_key like 'demo:%'
     or not public.feld_merge_an(v_dom.domaene) or not public.schreib_zeile_an(v_dom.domaene)
     or p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array'
     or jsonb_array_length(p_aenderungen) = 0 or jsonb_array_length(p_aenderungen) > 200
     or (public.app_state_hat_eigen(p_key) and not public.app_state_lesbar(p_key)) then
    return public.kv_zeilen_setzen(p_key, p_aenderungen, p_entfernen);
  end if;
  -- dieselbe Sperre wie die Tür : ab hier ändert niemand mehr den gespeicherten Stand dieses Schlüssels
  select a2.value into v_alt from public.app_state a2 where a2.key = p_key for update;
  if not found or v_alt is null then
    return public.kv_zeilen_setzen(p_key, p_aenderungen, p_entfernen);
  end if;
  perform set_config('josan.kv_feld_merge', txid_current()::text, true);

  for a in select x from jsonb_array_elements(p_aenderungen) x loop
    v_teil := coalesce(a ->> 'teil', '');
    v_id := coalesce(a ->> 'id', '');
    v_m := null;
    -- nur eine echte Schreibung eines Objekt-Eintrags mit gelesenem Stand `alt` (kein pruefen, kein *blob/*waechter, kein CAS über version)
    if v_teil not in ('*blob', '*waechter') and v_id <> ''
       and not coalesce(jsonb_typeof(a -> 'pruefen') = 'boolean' and (a ->> 'pruefen')::boolean, false)
       and jsonb_typeof(a -> 'neu') = 'string' and jsonb_typeof(a -> 'alt') = 'object'
       and not (a ? 'version' and jsonb_typeof(a -> 'version') = 'number') then
      s := null;
      select x into s from jsonb_array_elements(v_dom.spec) x where coalesce(x ->> 'teil', '') = v_teil;
      v_regel := public.kv_feld_merge_regel(v_dom.domaene, v_teil);
      if s is not null and v_regel.domaene is not null and (s ->> 'form') in ('liste', 'objekt')
         and jsonb_typeof((a ->> 'neu')::jsonb) = 'object' then
        -- der gespeicherte Eintrag, gelesen wie in der Tür (v2i)
        if jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then
          v_sub := v_alt;
        else
          v_sub := null;
          select w::text into v_sub from json_each(v_alt::json) t(k, w) where k = s -> 'pfad' ->> 0 limit 1;
        end if;
        v_ist := null;
        if (s ->> 'form') = 'liste' then
          select e::text into v_ist from json_array_elements(coalesce(v_sub, '[]')::json) with ordinality t(e, o)
           where json_typeof(e) = 'object' and public.kv_zeilen_eid(e::jsonb, s) = v_id order by o limit 1;
        else
          select w::text into v_ist from json_each(coalesce(v_sub, '{}')::json) t(k, w) where k = v_id limit 1;
        end if;
        if v_ist is not null and jsonb_typeof(v_ist::jsonb) = 'object' and v_ist::jsonb is distinct from (a -> 'alt') then
          v_m := public.kv_feld_merge_drei(a -> 'alt', a ->> 'neu', v_ist, to_jsonb(v_regel));
          if coalesce((v_m ->> 'ok')::boolean, false) is not true then
            perform set_config('josan.kv_feld_merge', '', true);
            -- dasselbe SENSIBLE Feld : abgelehnt, benannt, nichts geschrieben ; `aktuell` = der gespeicherte Eintrag
            return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', v_teil, 'id', v_id,
                                      'feld', v_m ->> 'feld', 'sensibel', true, 'aktuell', v_ist);
          end if;
        end if;
      end if;
    end if;
    if v_m is null then
      v_neu := v_neu || jsonb_build_array(a);
    else
      v_neu := v_neu || jsonb_build_array(a || jsonb_build_object('alt', v_ist::jsonb, 'neu', v_m ->> 'text'));
      v_fusion := v_fusion || jsonb_build_array(jsonb_build_object('teil', v_teil, 'id', v_id,
                    'hinweise', v_m -> 'hinweise', 'daten', v_m ->> 'text'));
      if jsonb_array_length(v_m -> 'hinweise') > 0 then
        v_hin := v_hin || jsonb_build_array(jsonb_build_object('teil', v_teil, 'id', v_id, 'felder', v_m -> 'hinweise',
                    'verlierer', public.kv_feld_merge_letzter(p_key, v_teil, v_id)));
      end if;
    end if;
  end loop;

  if jsonb_array_length(v_fusion) = 0 then          -- nichts zusammenzuführen : die Tür, mit den unveränderten Argumenten
    perform set_config('josan.kv_feld_merge', '', true);
    return public.kv_zeilen_setzen(p_key, p_aenderungen, p_entfernen);
  end if;
  v_res := public.kv_zeilen_setzen(p_key, v_neu, p_entfernen);
  if coalesce((v_res ->> 'ok')::boolean, false) and not coalesce((v_res ->> 'schon')::boolean, false) then
    for h in select x from jsonb_array_elements(v_hin) x loop
      perform public.kv_feld_merge_hinweis_buchen(p_key, h ->> 'teil', h ->> 'id',
                array(select jsonb_array_elements_text(h -> 'felder')), nullif(h ->> 'verlierer', '')::uuid);
    end loop;
  end if;
  perform set_config('josan.kv_feld_merge', '', true);
  if coalesce((v_res ->> 'ok')::boolean, false) then
    return v_res || jsonb_build_object('fusion', v_fusion);
  end if;
  return v_res;
end;
$$;
revoke all on function public.kv_zeilen_setzen_felder(text, jsonb, jsonb) from public, anon;
grant execute on function public.kv_zeilen_setzen_felder(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.kv_zeilen_setzen_felder(text, jsonb, jsonb) is
  'LOT D (11.11.2026) : wie kv_zeilen_setzen, davor je Eintrag die Drei-Wege-Zusammenfuehrung der Felder (kv_feld_merge_regeln) ; verschiedene Felder : beide bleiben ; dasselbe gewoehnliche Feld : die letzte Schreibung gilt (Hinweis) ; dasselbe sensible Feld : konflikt {feld, sensibel, aktuell}. Schalter feld_merge.<domaene> (Standard AUS : woertlich kv_zeilen_setzen).';
