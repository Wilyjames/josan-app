-- =============================================================================
-- K1-UMZUG-U1 · KERN v2h (31.10.2026) — (D) « alter Client zuerst » (Deploy/D8, wip/umzug-u8-kern-faa 1e4fe85f12).
-- Ein alter Client (< r363.6) schreibt app_state an der Tür vorbei und setzt keine Wächter-Zeile ;
-- `pruefen` je Zeile schließt das nicht (die verletzende Zeile ist eine NEUE fremde). Jetzt :
--  · jede Schreibung an der Tür vorbei (unter EIN, angemeldete Domäne ohne eigene Tür) hinterlässt eine
--    Server-Marke `kv_zeilen_fremd(schluessel, version)` — gesetzt im Nachzieh-Auslöser (161800), also
--    erkannt über die Marke `josan.kv_zeilen_tuer_aktiv`, die die Tür VOR ihrem UPDATE setzt ;
--  · eine Geste mit einer Regel über mehrere Einträge schickt die Prüfzeile `{ teil: '*blob', pruefen: true }`
--    mit ; jede Änderung trägt `basis_v` (die KV-Version ihrer Erzeugungsbasis). Liegt eine fremde
--    Schreibung NACH dieser Version : konflikt (`fremd: true`), nichts geschrieben. Ohne bekannte
--    Basis-Version : konflikt (sicher). Gesten OHNE die Prüfzeile bleiben wie bisher (verschiedene Einträge
--    neben einem alten Client : keine Kollision, D6 (a)).
-- Rechte : kv_zeilen_fremd mit RLS ohne Policy, nur über den DEFINER-Helfer (Leserecht des Schlüssels).
-- Neue Migration, 161100–161800 bleiben. Rücknahme : kv_zeilen_setzen und kv_zeilen_blob_nachziehen aus
-- 20261031161800 erneut ; drop function public.kv_zeilen_fremd_version(text) ; drop table public.kv_zeilen_fremd.
-- =============================================================================

create table if not exists public.kv_zeilen_fremd (
  schluessel text primary key,
  version    bigint not null,
  am         timestamptz not null default now()
);
alter table public.kv_zeilen_fremd enable row level security;
revoke all on table public.kv_zeilen_fremd from public, anon, authenticated;

create or replace function public.kv_zeilen_fremd_version(p_key text)
returns bigint
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select f.version from public.kv_zeilen_fremd f where f.schluessel = p_key and public.app_state_lesbar(p_key);
$$;
revoke all on function public.kv_zeilen_fremd_version(text) from public, anon;
grant execute on function public.kv_zeilen_fremd_version(text) to authenticated, service_role;

create or replace function public.kv_zeilen_blob_nachziehen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom   public.kv_zeilen_domaenen;
  v_teile text[];
begin
  if coalesce(current_setting('josan.kv_zeilen_tuer_aktiv', true), '') = txid_current()::text then
    return null;   -- die Tür schreibt : sie bucht ihre Zeilen selbst
  end if;
  if new.key like 'demo:%' then return null; end if;
  if to_regprocedure('public.schreib_zeile_an(text)') is null then return null; end if;   -- KERN-Schalter fehlt (Rückbau) : wie AUS, nie eine Schreibung blockieren
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or v_dom.tuer is not null or not public.schreib_zeile_an(v_dom.domaene) then
    return null;   -- nicht angemeldet, eigene Tür, oder Schalter AUS : nichts (AUS = heute)
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return null; end if;
  -- v2h (D) : die Marke der Schreibung AN DER TÜR VORBEI (alter Client, Eigen-Weg, Rückfall) — eine Geste mit
  -- Regel über mehrere Einträge prüft sie über `pruefen: [{ teil: '*blob' }]` gegen ihre Basis-Version
  insert into public.kv_zeilen_fremd as f (schluessel, version, am) values (new.key, new.version, now())
  on conflict (schluessel) do update set version = case when tg_op = 'INSERT' then excluded.version else greatest(f.version, excluded.version) end, am = now();   -- neu angelegter Schlüssel : die Zählung beginnt neu
  v_teile := array(select coalesce(s ->> 'teil', '') from jsonb_array_elements(v_dom.spec) s where (s ->> 'form') in ('liste', 'objekt', 'wert'));
  insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
  select new.key, e.teil, e.eintrag_id, v_dom.domaene, e.daten, 1, now(), auth.uid(), null   -- v2h : ein vorhandener Eintrag behält seinen Wert (auch JSON-null eines `wert`-Teils) ; entfernt = SQL-NULL (unten)
    from public.kv_zeilen_eintraege(new.value, v_dom.spec) e
  on conflict (schluessel, teil, eintrag_id) do update
    set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null,
        domaene = excluded.domaene
    where k.daten is distinct from excluded.daten;
  update public.kv_zeilen k
     set daten = null, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null
   where k.schluessel = new.key and k.daten is not null and k.teil = any (v_teile)
     and not exists (select 1 from public.kv_zeilen_eintraege(new.value, v_dom.spec) e where e.teil = k.teil and e.eintrag_id = k.eintrag_id);
  return null;
end;
$$;
revoke all on function public.kv_zeilen_blob_nachziehen() from public, anon, authenticated;

create or replace function public.kv_zeilen_setzen(p_key text, p_aenderungen jsonb, p_entfernen jsonb default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_dom   public.kv_zeilen_domaenen;
  v_spec  jsonb;
  v_alt   text;
  v_db    bigint;
  v_neu   text;
  v_ver   bigint;
  a       jsonb;
  s       jsonb;
  v_teil  text;
  v_id    text;
  v_sub   text;
  v_ist   text;
  v_istj  jsonb;
  v_gesp  text;
  v_pruef boolean;
  v_geste text;
  v_bv    bigint;
  v_nt    text;
  v_nj    jsonb;
  v_zver  bigint;
  v_zeilen jsonb := '[]'::jsonb;
  v_stand jsonb;
  v_ids   text[];
begin
  v_dom := public.kv_zeilen_domaene(p_key);
  if v_dom.domaene is null then
    raise exception 'kv_zeilen_setzen : Schlüssel nicht angemeldet (%)', p_key using errcode = '22023';
  end if;
  if v_dom.tuer is not null then   -- v2b (K6, Bedingung Deploy) : eine Domäne mit eigener Tür ist hier nicht schreibbar
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', v_dom.domaene, 'tuer', v_dom.tuer);
  end if;
  if p_key like 'demo:%' or not public.schreib_zeile_an(v_dom.domaene) then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', v_dom.domaene);
  end if;
  v_spec := v_dom.spec;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'kv_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- Sperre auf die KV-Kopie (mit den Rechten des Aufrufers) : die Geräte reihen sich am Server.
  select a2.value, a2.version into v_alt, v_db from public.app_state a2 where a2.key = p_key for update;
  if not found then
    insert into public.app_state (key, value, version, updated_at)
    values (p_key, case when (v_spec -> 0 ->> 'form') = 'liste' and jsonb_array_length(coalesce(v_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then '[]' else '{}' end, 0, now())
    on conflict (key) do nothing;
    select a2.value, a2.version into v_alt, v_db from public.app_state a2 where a2.key = p_key for update;
  end if;
  v_neu := coalesce(v_alt, case when (v_spec -> 0 ->> 'form') = 'liste' and jsonb_array_length(coalesce(v_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then '[]' else '{}' end);

  -- v2h (D) : die KV-Version, aus der die Geste ihren Wert gebaut hat (vom Client je Änderung als basis_v)
  select max((x ->> 'basis_v')::bigint) into v_bv from jsonb_array_elements(p_aenderungen) x where jsonb_typeof(x -> 'basis_v') = 'number';
  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_teil := coalesce(a ->> 'teil', '');
    v_id := coalesce(a ->> 'id', '');
    if v_teil = '*blob' then   -- v2h (D) : Prüfzeile « keine Schreibung an der Tür vorbei seit meiner Basis »
      if coalesce((a ->> 'pruefen')::boolean, false) is not true or a ? 'neu' then
        raise exception 'kv_zeilen_setzen : *blob ist nur eine Prüfzeile' using errcode = '22023';
      end if;
      if v_bv is null or coalesce(public.kv_zeilen_fremd_version(p_key), 0) > v_bv then
        return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '*blob', 'id', '', 'pruefen', true, 'fremd', true,
                                  'version', public.kv_zeilen_fremd_version(p_key));
      end if;
      continue;
    end if;
    s := null;
    select x into s from jsonb_array_elements(v_spec) x where coalesce(x ->> 'teil', '') = v_teil;
    if s is null then
      raise exception 'kv_zeilen_setzen : Teil % unbekannt', v_teil using errcode = '22023';
    end if;
    if (s ->> 'form') <> 'wert' and v_id = '' then
      raise exception 'kv_zeilen_setzen : Eintrag ohne id' using errcode = '22023';
    end if;
    if a ? 'neu' and jsonb_typeof(a -> 'neu') not in ('string', 'null') then
      raise exception 'kv_zeilen_setzen : neu ist JSON-Text oder null' using errcode = '22023';
    end if;
    v_nt := case when jsonb_typeof(a -> 'neu') = 'string' then a ->> 'neu' end;
    v_nj := v_nt::jsonb;   -- genau EIN JSON-Wert (22P02 sonst)
    if (s ->> 'form') = 'liste' and v_nj is not null
       and (jsonb_typeof(v_nj) <> 'object' or coalesce(public.kv_zeilen_eid(v_nj, s), '') <> v_id) then   -- v2b (a) : id-Feld der Domäne
      raise exception 'kv_zeilen_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    if jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then
      v_sub := v_neu;
    else
      select w::text into v_sub from json_each(v_neu::json) t(k, w) where k = s -> 'pfad' ->> 0 limit 1;
    end if;
    v_ist := null;
    if (s ->> 'form') = 'wert' then
      v_ist := v_sub;
    elsif (s ->> 'form') = 'liste' then
      select e::text into v_ist from json_array_elements(coalesce(v_sub, '[]')::json) with ordinality t(e, o)
       where json_typeof(e) = 'object' and public.kv_zeilen_eid(e::jsonb, s) = v_id order by o limit 1;
    else
      select w::text into v_ist from json_each(coalesce(v_sub, '{}')::json) t(k, w) where k = v_id limit 1;
    end if;
    v_istj := case when v_ist is null then null else nullif(v_ist::jsonb, 'null'::jsonb) end;
    v_pruef := coalesce(jsonb_typeof(a -> 'pruefen') = 'boolean' and (a ->> 'pruefen')::boolean, false);   -- v2e (Write-Skew) : nur prüfen, nicht schreiben
    if v_pruef and a ? 'neu' then
      raise exception 'kv_zeilen_setzen : eine Prüfzeile schreibt nicht (kein neu)' using errcode = '22023';
    end if;
    -- v2d (Review ③, Idempotenz) : steht der Eintrag SCHON so da (die Antwort ging nach dem Commit verloren,
    -- oder ein anderes Gerät schrieb dasselbe), ist nichts zu tun — ok, keine falsche Kollision, keine Zeile.
    v_geste := nullif(a ->> 'geste', '');
    -- v2g (Deploy D5, Zähler/Bestände) : « schon so da » ist nur dann erledigt, wenn es DIESELBE Geste war
    -- (ihre Kennung steht an der Zeile) — zwei verschiedene Gesten mit gleichem Ergebnis (Bestand 5→4 zweimal)
    -- sind zwei Schreibungen : die zweite läuft in den CAS und kollidiert.
    if not v_pruef and v_istj is not distinct from v_nj and v_geste is not null
       and (public.kv_zeilen_stand(p_key, v_teil, v_id) ->> 'geste') is not distinct from v_geste then
      continue;
    end if;
    -- CAS JE ZEILE : die Version der Zeile, wenn der Browser sie kennt ; sonst der gelesene Inhalt.
    if a ? 'version' and jsonb_typeof(a -> 'version') = 'number' then
      -- v2 (Deploy-Review ⑥) : die Version über den DEFINER-Helfer (kv_zeilen hat RLS ohne Policy) ;
      -- und die Zeile muss noch dem KV entsprechen (ein alter Client kann den Blob daneben geschrieben haben).
      v_stand := public.kv_zeilen_stand(p_key, v_teil, v_id);
      v_zver := nullif(v_stand ->> 'version', '')::bigint;
      if v_zver is distinct from (a ->> 'version')::bigint
         or nullif(v_stand -> 'daten', 'null'::jsonb) is distinct from v_istj then   -- v2d (Review ⑤) : gelöschte Zeile (SQL-NULL) = fehlender Eintrag
        return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', v_teil, 'id', v_id, 'version', v_zver)
               || case when v_pruef then jsonb_build_object('pruefen', true) else '{}'::jsonb end;
      end if;
    elsif (v_ist is null or v_ist::jsonb = 'null'::jsonb) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and a -> 'alt' is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', v_teil, 'id', v_id)
             || case when v_pruef then jsonb_build_object('pruefen', true) else '{}'::jsonb end;
    end if;
    if v_pruef then
      continue;   -- v2e : die Zeile steht noch so, wie die Geste sie gelesen hat — nichts zu schreiben
    end if;
    if (s ->> 'form') = 'wert' then
      v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_nt);
    else
      v_sub := case when (s ->> 'form') = 'liste' and s ? 'id' then public.kv_zeilen_liste_text(v_sub, s, v_id, v_nt)
                    else public.kv_eintrag_text(v_sub, s ->> 'form', v_id, v_nt) end;   -- v2b (a) : eigenes id-Feld
      if jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then v_neu := v_sub;
      else v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_sub);
      end if;
    end if;
    v_zeilen := v_zeilen || jsonb_build_array(jsonb_build_object('teil', v_teil, 'id', v_id, 'daten', v_nj, 'geste', v_geste));
  end loop;

  if jsonb_array_length(v_zeilen) = 0 then   -- v2d : alles stand schon so da — nichts geschrieben, die Version bleibt
    return jsonb_build_object('ok', true, 'version', v_db, 'domaene', v_dom.domaene, 'zeilen', '[]'::jsonb, 'schon', true);
  end if;
  -- v2 (Deploy-Review ⑦) : die von der Geste ANGEKÜNDIGTEN Entfernungen für die Listen-Wache,
  -- genau wie app_state_setzen_mit_entfernen (nur für diese Schreibung, nur diese ids).
  v_ids := array(select distinct x from jsonb_array_elements_text(case when jsonb_typeof(p_entfernen -> 'ids') = 'array' then p_entfernen -> 'ids' else '[]'::jsonb end) x where x <> '');
  if coalesce(array_length(v_ids, 1), 0) > 0 then
    perform set_config('josan.eintraege_entfernen', json_build_object('schluessel', p_key, 'ids', to_json(v_ids))::text, true);
    if p_entfernen ->> 'grund' is not null then perform set_config('josan.papierkorb_grund', p_entfernen ->> 'grund', true); end if;
  end if;
  perform set_config('josan.kv_zeilen_tuer_aktiv', txid_current()::text, true);   -- v2g : der Nachzieh-Auslöser des Blobs bleibt still (die Tür bucht selbst)
  -- Die KV-Kopie, mit den Rechten des Aufrufers (RLS + Wachen wie heute).
  update public.app_state a3
     set value = v_neu, version = v_db + 1, updated_at = now()
   where a3.key = p_key and a3.version = v_db
  returning a3.version, a3.value into v_ver, v_gesp;
  if coalesce(array_length(v_ids, 1), 0) > 0 then
    perform set_config('josan.eintraege_entfernen', '', true);
    if p_entfernen ->> 'grund' is not null then perform set_config('josan.papierkorb_grund', '', true); end if;
  end if;
  if v_ver is null then
    raise exception 'kv_zeilen_setzen : KV-Kopie von % nicht geschrieben', p_key using errcode = '42501';
  end if;
  perform set_config('josan.kv_zeilen_tuer_aktiv', '', true);
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- v2 (⑨) : nur diese Tür bucht
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', v_dom.domaene,
    'zeilen', public.kv_zeilen_buchen(p_key, v_dom.domaene, v_zeilen, v_ver),
    'basis', case when v_gesp is distinct from v_neu then v_gesp end);   -- v2d (B5) : ein Auslöser hat umgeschrieben → der GESPEICHERTE Text
end;
$$;
revoke all on function public.kv_zeilen_setzen(text, jsonb, jsonb) from public, anon;
grant execute on function public.kv_zeilen_setzen(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.kv_zeilen_setzen(text, jsonb, jsonb) is
  'K1-UMZUG-U1 KERN : Eintraege einer angemeldeten Domaene je Zeile setzen (CAS je Zeile : version ueber kv_zeilen_stand oder alt ; idempotent, wenn der Eintrag schon so dasteht ; pruefen:true = CAS ohne Schreiben (Write-Skew) ; idempotent nur fuer dieselbe Geste (geste) ; Pruefzeile *blob = keine Schreibung an der Tuer vorbei seit basis_v ; p_entfernen = angekuendigte Entfernungen fuer die Listen-Wache ; basis = gespeicherter Text nach Umschreibung ; v2d), KV-Kopie in derselben Transaktion mit den Rechten des Aufrufers ; Schalter schreib_zeile.<domaene>.';
