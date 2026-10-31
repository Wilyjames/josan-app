-- =============================================================================
-- K1-UMZUG-U1 · KERN v2g (31.10.2026) — zwei EIN-Blocker (Koordinator 13:38Z, Block B + C) :
--  (C) Idempotenz nur für DIESELBE Geste (Deploy D5 : zwei verschiedene Bestellungen setzen
--      denselben Bestand 5→4 ; die zweite galt als « schon so da » → still ein Abgang verloren).
--      Jede Änderung trägt die Kennung ihrer Geste (`geste`) ; die Zeile merkt sie (kv_zeilen.geste).
--      « schon so da » ist nur erledigt, wenn dieselbe Geste es schrieb (Antwort nach dem Commit
--      verloren) ; sonst läuft die Änderung in den CAS. Ohne Kennung : immer CAS.
--  (B) Der Blob unter EIN zieht die Zeilen nach (Deploy D9 : Rückfall auf den ganzen Wert liess
--      kv_zeilen alt, Parität driftete). Auslöser auf app_state, NUR bei Schalter EIN der Domäne,
--      nur für Domänen ohne eigene Tür (`tuer` null), nicht für die Schreibung der Tür selbst
--      (josan.kv_zeilen_tuer_aktiv) ; Formen liste/objekt/wert. Geänderte Zeilen : Version + 1 ;
--      verschwundene : daten = NULL (D7). AUS : der Auslöser tut nichts.
-- Rechte : kv_zeilen bleibt ohne Policy ; Auslöser- und Lesefunktion SECURITY DEFINER, ohne Grant
-- an anon/authenticated. Neue Migration ; 161100–161700 bleiben unverändert.
-- Rücknahme : drop trigger trg_97_u1_kv_zeilen_blob on public.app_state ;
--   drop function public.kv_zeilen_blob_nachziehen(), public.kv_zeilen_eintraege(text, jsonb) ;
--   kv_zeilen_setzen / kv_zeilen_buchen / kv_zeilen_stand aus 20261031161700 / 161500 / 161300 erneut ;
--   alter table public.kv_zeilen drop column if exists geste.
-- =============================================================================

alter table public.kv_zeilen add column if not exists geste text;

create or replace function public.kv_zeilen_stand(p_key text, p_teil text, p_id text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object('version', z.version, 'daten', z.daten, 'geste', z.geste) from public.kv_zeilen z
   where z.schluessel = p_key and z.teil = coalesce(p_teil, '') and z.eintrag_id = coalesce(p_id, '')
     and public.app_state_lesbar(p_key);
$$;
revoke all on function public.kv_zeilen_stand(text, text, text) from public, anon;
grant execute on function public.kv_zeilen_stand(text, text, text) to authenticated, service_role;

create or replace function public.kv_zeilen_buchen(p_key text, p_domaene text, p_zeilen jsonb, p_kv_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  z     jsonb;
  v_ver bigint;
  aus   jsonb := '[]'::jsonb;
begin
  if coalesce(current_setting('josan.kv_zeilen_tuer', true), '') <> txid_current()::text
     or not exists (select 1 from public.app_state a where a.key = p_key and a.version = p_kv_version
                   and a.updated_at = now()) then
    raise exception 'kv_zeilen_buchen : Schlüssel % nicht in dieser Transaktion geschrieben', p_key using errcode = '42501';
  end if;
  for z in select * from jsonb_array_elements(p_zeilen) loop
    insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
    values (p_key, coalesce(z ->> 'teil', ''), coalesce(z ->> 'id', ''), p_domaene, nullif(z -> 'daten', 'null'::jsonb), 1, now(), auth.uid(), nullif(z ->> 'geste', ''))
    on conflict (schluessel, teil, eintrag_id) do update
      set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(),
          domaene = excluded.domaene, geste = excluded.geste
    returning k.version into v_ver;
    aus := aus || jsonb_build_array(jsonb_build_object('teil', coalesce(z ->> 'teil', ''), 'id', coalesce(z ->> 'id', ''), 'version', v_ver));
  end loop;
  perform set_config('josan.kv_zeilen_tuer', '', true);
  return aus;
end;
$$;
revoke all on function public.kv_zeilen_buchen(text, text, jsonb, bigint) from public, anon;
grant execute on function public.kv_zeilen_buchen(text, text, jsonb, bigint) to authenticated, service_role;

-- (B) die Einträge eines KV-Werts nach der Spezifikation der Domäne (liste / objekt / wert)
create or replace function public.kv_zeilen_eintraege(p_value text, p_spec jsonb)
returns table (teil text, eintrag_id text, daten jsonb)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  s     jsonb;
  v     jsonb;
  v_sub jsonb;
begin
  begin v := p_value::jsonb; exception when invalid_text_representation then return; end;   -- kein JSON : keine Einträge (der Wert selbst bleibt unberührt)
  for s in select * from jsonb_array_elements(coalesce(p_spec, '[]'::jsonb)) loop
    v_sub := case when jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then v
                  when jsonb_typeof(v) = 'object' then v -> (s -> 'pfad' ->> 0) end;
    if (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then
      return query select distinct on (coalesce(public.kv_zeilen_eid(x, s), '')) coalesce(s ->> 'teil', ''), coalesce(public.kv_zeilen_eid(x, s), ''), x
                     from jsonb_array_elements(v_sub) with ordinality t(x, o)
                    where jsonb_typeof(x) = 'object' and coalesce(public.kv_zeilen_eid(x, s), '') <> ''
                    order by coalesce(public.kv_zeilen_eid(x, s), ''), o;
    elsif (s ->> 'form') = 'objekt' and jsonb_typeof(v_sub) = 'object' then
      return query select coalesce(s ->> 'teil', ''), k, w from jsonb_each(v_sub) t(k, w);
    elsif (s ->> 'form') = 'wert' and v_sub is not null then
      return query select coalesce(s ->> 'teil', ''), ''::text, v_sub;
    end if;
  end loop;
end;
$$;
revoke all on function public.kv_zeilen_eintraege(text, jsonb) from public, anon, authenticated;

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
  v_teile := array(select coalesce(s ->> 'teil', '') from jsonb_array_elements(v_dom.spec) s where (s ->> 'form') in ('liste', 'objekt', 'wert'));
  insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
  select new.key, e.teil, e.eintrag_id, v_dom.domaene, nullif(e.daten, 'null'::jsonb), 1, now(), auth.uid(), null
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
drop trigger if exists trg_97_u1_kv_zeilen_blob on public.app_state;
create trigger trg_97_u1_kv_zeilen_blob after insert or update of value on public.app_state
  for each row execute function public.kv_zeilen_blob_nachziehen();

-- (C) kv_zeilen_setzen : Idempotenz nur für dieselbe Geste ; die Tür meldet sich beim Nachzieh-Auslöser ab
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

  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_teil := coalesce(a ->> 'teil', '');
    v_id := coalesce(a ->> 'id', '');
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
  'K1-UMZUG-U1 KERN : Eintraege einer angemeldeten Domaene je Zeile setzen (CAS je Zeile : version ueber kv_zeilen_stand oder alt ; idempotent, wenn der Eintrag schon so dasteht ; pruefen:true = CAS ohne Schreiben (Write-Skew) ; idempotent nur fuer dieselbe Geste (geste) ; p_entfernen = angekuendigte Entfernungen fuer die Listen-Wache ; basis = gespeicherter Text nach Umschreibung ; v2d), KV-Kopie in derselben Transaktion mit den Rechten des Aufrufers ; Schalter schreib_zeile.<domaene>.';
