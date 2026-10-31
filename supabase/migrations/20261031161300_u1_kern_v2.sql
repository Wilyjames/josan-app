-- =============================================================================
-- K1-UMZUG-U1 · KERN v2 (31.10.2026, Deploy-Review U1 10:21Z, Befunde ⑥ ⑦ ⑨) —
-- baut auf 20261031161100 auf (die Datei bleibt unverändert).
-- =============================================================================
--  ⑥ Der version-CAS-Pfad lief unter SECURITY INVOKER ins Leere (kv_zeilen hat
--     RLS ohne Policy → v_zver null → jeder Aufruf « konflikt »). Jetzt liest
--     kv_zeilen_stand (DEFINER, nur wer den Schlüssel lesen darf) Version UND
--     Daten der Zeile ; der Pfad verlangt zusätzlich, dass die Zeile noch dem
--     KV entspricht (ein alter Client kann den Blob daneben geschrieben haben —
--     dann ist die Version nichts mehr wert → konflikt, nichts überschrieben).
--  ⑦ Entfernungen über die Tür : `p_entfernen = {ids:[…], grund}` — die von der
--     Geste angekündigten ids, für die Listen-Wache (trg_19) genau wie
--     app_state_setzen_mit_entfernen. Nicht angekündigte Entfernungen
--     verweigert die Wache wie heute (schrumpfen_verboten).
--  ⑨ kv_zeilen_buchen bucht nur noch, wenn kv_zeilen_setzen in DIESER
--     Transaktion die Tür geöffnet hat (josan.kv_zeilen_tuer = txid).
--  Signatur : kv_zeilen_setzen(p_key text, p_aenderungen jsonb, p_entfernen jsonb default null)
--     — Aufrufe mit zwei Argumenten bleiben gültig.
-- Rechte : keine Policy, kein bestehendes GRANT geändert (dieselben Grants an
-- die neue Signatur). Daten : nichts gelöscht.
--
-- ROLLBACK : 20261031161100 ⑤ (kv_zeilen_setzen(text, jsonb), kv_zeilen_buchen) wieder einspielen ;
--   drop function if exists public.kv_zeilen_setzen(text, jsonb, jsonb);
--   drop function if exists public.kv_zeilen_stand(text, text, text);
-- =============================================================================

create or replace function public.kv_zeilen_stand(p_key text, p_teil text, p_id text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object('version', z.version, 'daten', z.daten) from public.kv_zeilen z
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
    insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von)
    values (p_key, coalesce(z ->> 'teil', ''), coalesce(z ->> 'id', ''), p_domaene, z -> 'daten', 1, now(), auth.uid())
    on conflict (schluessel, teil, eintrag_id) do update
      set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(),
          domaene = excluded.domaene
    returning k.version into v_ver;
    aus := aus || jsonb_build_array(jsonb_build_object('teil', coalesce(z ->> 'teil', ''), 'id', coalesce(z ->> 'id', ''), 'version', v_ver));
  end loop;
  perform set_config('josan.kv_zeilen_tuer', '', true);
  return aus;
end;
$$;
revoke all on function public.kv_zeilen_buchen(text, text, jsonb, bigint) from public, anon;
grant execute on function public.kv_zeilen_buchen(text, text, jsonb, bigint) to authenticated, service_role;

drop function if exists public.kv_zeilen_setzen(text, jsonb);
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
       and (jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id) then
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
       where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
    else
      select w::text into v_ist from json_each(coalesce(v_sub, '{}')::json) t(k, w) where k = v_id limit 1;
    end if;
    -- CAS JE ZEILE : die Version der Zeile, wenn der Browser sie kennt ; sonst der gelesene Inhalt.
    if a ? 'version' and jsonb_typeof(a -> 'version') = 'number' then
      -- v2 (Deploy-Review ⑥) : die Version über den DEFINER-Helfer (kv_zeilen hat RLS ohne Policy) ;
      -- und die Zeile muss noch dem KV entsprechen (ein alter Client kann den Blob daneben geschrieben haben).
      v_stand := public.kv_zeilen_stand(p_key, v_teil, v_id);
      v_zver := nullif(v_stand ->> 'version', '')::bigint;
      if v_zver is distinct from (a ->> 'version')::bigint
         or (v_stand -> 'daten') is distinct from (case when v_ist is null then null else v_ist::jsonb end) then
        return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', v_teil, 'id', v_id, 'version', v_zver);
      end if;
    elsif (v_ist is null or v_ist::jsonb = 'null'::jsonb) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and a -> 'alt' is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', v_teil, 'id', v_id);
    end if;
    if (s ->> 'form') = 'wert' then
      v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_nt);
    else
      v_sub := public.kv_eintrag_text(v_sub, s ->> 'form', v_id, v_nt);
      if jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then v_neu := v_sub;
      else v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_sub);
      end if;
    end if;
    v_zeilen := v_zeilen || jsonb_build_array(jsonb_build_object('teil', v_teil, 'id', v_id, 'daten', v_nj));
  end loop;

  -- v2 (Deploy-Review ⑦) : die von der Geste ANGEKÜNDIGTEN Entfernungen für die Listen-Wache,
  -- genau wie app_state_setzen_mit_entfernen (nur für diese Schreibung, nur diese ids).
  v_ids := array(select distinct x from jsonb_array_elements_text(case when jsonb_typeof(p_entfernen -> 'ids') = 'array' then p_entfernen -> 'ids' else '[]'::jsonb end) x where x <> '');
  if coalesce(array_length(v_ids, 1), 0) > 0 then
    perform set_config('josan.eintraege_entfernen', json_build_object('schluessel', p_key, 'ids', to_json(v_ids))::text, true);
    if p_entfernen ->> 'grund' is not null then perform set_config('josan.papierkorb_grund', p_entfernen ->> 'grund', true); end if;
  end if;
  -- Die KV-Kopie, mit den Rechten des Aufrufers (RLS + Wachen wie heute).
  update public.app_state a3
     set value = v_neu, version = v_db + 1, updated_at = now()
   where a3.key = p_key and a3.version = v_db
  returning a3.version into v_ver;
  if coalesce(array_length(v_ids, 1), 0) > 0 then
    perform set_config('josan.eintraege_entfernen', '', true);
    if p_entfernen ->> 'grund' is not null then perform set_config('josan.papierkorb_grund', '', true); end if;
  end if;
  if v_ver is null then
    raise exception 'kv_zeilen_setzen : KV-Kopie von % nicht geschrieben', p_key using errcode = '42501';
  end if;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- v2 (⑨) : nur diese Tür bucht
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', v_dom.domaene,
    'zeilen', public.kv_zeilen_buchen(p_key, v_dom.domaene, v_zeilen, v_ver));
end;
$$;
revoke all on function public.kv_zeilen_setzen(text, jsonb, jsonb) from public, anon;
grant execute on function public.kv_zeilen_setzen(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.kv_zeilen_setzen(text, jsonb, jsonb) is
  'K1-UMZUG-U1 KERN : Eintraege einer angemeldeten Domaene je Zeile setzen (CAS je Zeile : version ueber kv_zeilen_stand oder alt ; p_entfernen = angekuendigte Entfernungen fuer die Listen-Wache ; v2), KV-Kopie in derselben Transaktion mit den Rechten des Aufrufers ; Schalter schreib_zeile.<domaene>.';
