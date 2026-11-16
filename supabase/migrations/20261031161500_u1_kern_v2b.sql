-- =============================================================================
-- K1-UMZUG-U1 · KERN v2b (31.10.2026, Deploy-Review U2 K6, D7, D9 a) —
-- baut auf 20261031161100 / 20261031161300 auf (beide unverändert).
-- =============================================================================
--  D7  kv_zeilen_buchen : eine gelöschte Zeile trägt SQL-NULL (nicht JSON null)
--      → kv_zeilen_paritaet zählt sie nicht mehr.
--  K6  kv_zeilen_domaenen.tuer (null = generisch) : eine Domäne mit eigener
--      Tür (dokumente, akten …) meldet sich mit tuer = '<name>' an ; kv_zeilen_setzen
--      antwortet dann {ok:false, grund:'aus'} und schreibt nichts. Rückfüllen/Parität gelten für alle.
--  D9a id-Feld je Teil : spec[i].id = "nummer" (ein Feld) oder ["a","b"]
--      (zusammengesetzt, Teile mit "|" verbunden). Ohne `id` : "id" wie bisher.
--      Gilt in kv_zeilen_setzen, kv_zeilen_rueckfuellen, kv_zeilen_paritaet.
-- Rechte : keine Policy, kein bestehendes GRANT geändert. Daten : nichts gelöscht.
--
-- ROLLBACK : 20261031161300 (kv_zeilen_setzen, kv_zeilen_buchen) und 20261031161100 ⑤ ⑥ wieder einspielen ;
--   alter table public.kv_zeilen_domaenen drop column if exists tuer;
--   drop function if exists public.kv_zeilen_liste_text(text, jsonb, text, text);
--   drop function if exists public.kv_zeilen_eid(jsonb, jsonb);
-- =============================================================================

alter table public.kv_zeilen_domaenen add column if not exists tuer text;   -- K6 : dieselbe Spalte wie U2 (20261031171400, ebenfalls if not exists) — Reihenfolge egal
comment on column public.kv_zeilen_domaenen.tuer is
  'K1-UMZUG-U1 KERN v2b (K6) : null = generisch (kv_zeilen_setzen) ; sonst der Name der eigenen Tuer — dann antwortet kv_zeilen_setzen aus und schreibt nichts.';

-- D9a : die id eines Listen-Eintrags nach der Spezifikation des Teils
create or replace function public.kv_zeilen_eid(e jsonb, s jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when jsonb_typeof(e) <> 'object' then null
    when jsonb_typeof(s -> 'id') = 'array' then
      (select case when bool_and(e ? f) then string_agg(e ->> f, '|' order by o) end
         from jsonb_array_elements_text(s -> 'id') with ordinality t(f, o))
    else e ->> coalesce(s ->> 'id', 'id')
  end;
$$;
revoke all on function public.kv_zeilen_eid(jsonb, jsonb) from public, anon;
grant execute on function public.kv_zeilen_eid(jsonb, jsonb) to authenticated, service_role;

-- D9a : wie kv_eintrag_text (Form liste), aber mit dem id-Feld der Spezifikation
create or replace function public.kv_zeilen_liste_text(p_text text, p_s jsonb, p_id text, p_neu text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_pos bigint;
  v     text;
begin
  select min(o) into v_pos from json_array_elements(coalesce(p_text, '[]')::json) with ordinality t(e, o)
   where json_typeof(e) = 'object' and public.kv_zeilen_eid(e::jsonb, p_s) = p_id;
  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v
    from (select case when o = v_pos then p_neu else e::text end as t, o
            from json_array_elements(coalesce(p_text, '[]')::json) with ordinality t(e, o)
           where not (o = v_pos and p_neu is null)
          union all
          select p_neu, 9223372036854775807 where v_pos is null and p_neu is not null) x;
  return v;
end;
$$;
revoke all on function public.kv_zeilen_liste_text(text, jsonb, text, text) from public, anon;
grant execute on function public.kv_zeilen_liste_text(text, jsonb, text, text) to authenticated, service_role;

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
    values (p_key, coalesce(z ->> 'teil', ''), coalesce(z ->> 'id', ''), p_domaene, nullif(z -> 'daten', 'null'::jsonb), 1, now(), auth.uid())   -- v2b (D7) : gelöscht = SQL-NULL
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
      v_sub := case when (s ->> 'form') = 'liste' and s ? 'id' then public.kv_zeilen_liste_text(v_sub, s, v_id, v_nt)
                    else public.kv_eintrag_text(v_sub, s ->> 'form', v_id, v_nt) end;   -- v2b (a) : eigenes id-Feld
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

create or replace function public.kv_zeilen_rueckfuellen(p_domaene text, p_anwenden boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  public.kv_zeilen_domaenen;
  z      record;
  s      jsonb;
  v_sub  jsonb;
  e      record;
  v_gel  int := 0;
  v_neu  int := 0;
  v_da   int := 0;
  v_unl  int := 0;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if v_dom.domaene is null then
    raise exception 'kv_zeilen_rueckfuellen : Domäne % nicht angemeldet', p_domaene using errcode = '22023';
  end if;
  for z in select a.key, a.value from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    for s in select * from jsonb_array_elements(v_dom.spec) loop
      begin
        v_sub := case when jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then z.value::jsonb
                      else z.value::jsonb -> (s -> 'pfad' ->> 0) end;
      exception when others then v_unl := v_unl + 1; continue;
      end;
      for e in
        select coalesce(public.kv_zeilen_eid(x, s), '') as id, x as daten from jsonb_array_elements(case when (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then v_sub else '[]'::jsonb end) x
        union all
        select k, w from jsonb_each(case when (s ->> 'form') = 'objekt' and jsonb_typeof(v_sub) = 'object' then v_sub else '{}'::jsonb end) t(k, w)
        union all
        select '', v_sub where (s ->> 'form') = 'wert' and v_sub is not null
      loop
        v_gel := v_gel + 1;
        if exists (select 1 from public.kv_zeilen k where k.schluessel = z.key and k.teil = coalesce(s ->> 'teil', '') and k.eintrag_id = e.id) then
          v_da := v_da + 1; continue;
        end if;
        v_neu := v_neu + 1;
        if p_anwenden then
          insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten)
          values (z.key, coalesce(s ->> 'teil', ''), e.id, v_dom.domaene, e.daten)
          on conflict do nothing;
        end if;
      end loop;
    end loop;
  end loop;
  return jsonb_build_object('domaene', p_domaene, 'angewendet', p_anwenden, 'gelesen', v_gel, 'neu', v_neu,
    'bereits', v_da, 'unlesbar', v_unl);
end;
$$;
revoke all on function public.kv_zeilen_rueckfuellen(text, boolean) from public, anon, authenticated, service_role;

create or replace function public.kv_zeilen_paritaet(p_domaene text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  public.kv_zeilen_domaenen;
  z      record;
  s      jsonb;
  v_sub  jsonb;
  e      record;
  v_kv   int := 0;
  v_gl   int := 0;
  v_abw  int := 0;
  v_fehlt int := 0;
  v_zeilen int;
  v_bsp  text[] := '{}';
  v_d    jsonb;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if v_dom.domaene is null then
    raise exception 'kv_zeilen_paritaet : Domäne % nicht angemeldet', p_domaene using errcode = '22023';
  end if;
  for z in select a.key, a.value from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    for s in select * from jsonb_array_elements(v_dom.spec) loop
      begin
        v_sub := case when jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then z.value::jsonb
                      else z.value::jsonb -> (s -> 'pfad' ->> 0) end;
      exception when others then continue;
      end;
      for e in
        select coalesce(public.kv_zeilen_eid(x, s), '') as id, x as daten from jsonb_array_elements(case when (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then v_sub else '[]'::jsonb end) x
        union all
        select k, w from jsonb_each(case when (s ->> 'form') = 'objekt' and jsonb_typeof(v_sub) = 'object' then v_sub else '{}'::jsonb end) t(k, w)
        union all
        select '', v_sub where (s ->> 'form') = 'wert' and v_sub is not null
      loop
        v_kv := v_kv + 1;
        select k.daten into v_d from public.kv_zeilen k where k.schluessel = z.key and k.teil = coalesce(s ->> 'teil', '') and k.eintrag_id = e.id;
        if not found then v_fehlt := v_fehlt + 1;
        elsif v_d is not distinct from e.daten then v_gl := v_gl + 1;
        else v_abw := v_abw + 1; if array_length(v_bsp, 1) is null or array_length(v_bsp, 1) < 5 then v_bsp := v_bsp || (z.key || '/' || e.id); end if;
        end if;
      end loop;
    end loop;
  end loop;
  select count(*)::int into v_zeilen from public.kv_zeilen k where k.domaene = p_domaene and k.daten is not null;
  return jsonb_build_object('domaene', p_domaene, 'kv_eintraege', v_kv, 'gleich', v_gl, 'abweichend', v_abw,
    'fehlen_in_zeilen', v_fehlt, 'zeilen', v_zeilen, 'beispiele', to_jsonb(v_bsp),
    'schalter', public.schreib_zeile_an(p_domaene));
end;
$$;
revoke all on function public.kv_zeilen_paritaet(text) from public, anon, authenticated;
grant execute on function public.kv_zeilen_paritaet(text) to service_role;
