-- =============================================================================
-- 20261101565000 · K1-BAU-ZEILE-A · KERN v2i — WÄCHTER-ZEILE JE BEREICH (Write-Skew) + Teilsicht-Sicherung.
-- Inhaber-Weisung 01.11. (~01:55 Paris, Auftrag K1-BAU-ZEILE-A) : « ils doivent basculer..je tai dit que
-- tout doit avoir leur ligne..plus rien ds les block ».
-- =============================================================================
-- BEFUND. 17 D9-Domänen (D9_BLOB_WRITE_SKEW) blieben BLOB, weil eine Regel über MEHRERE Einträge desselben
-- Schlüssels (« höchstens einer offen », Eindeutigkeit über ein Nicht-id-Feld, Nummernkreis, Summe) heute
-- nur durch das CAS des GANZEN Schlüssels gehalten wird. `pruefen` (v2e) schützt nur VORHANDENE Zeilen —
-- die verletzende Zeile ist eine NEUE. U8 legte eine Wächter-Zeile IN den Wert (Teil `waechter`) ; eine
-- Wurzel-Liste (`[...]`) hat dafür keinen Platz (U8 : planungsfaelle blieb deshalb BLOB).
--
-- MANIFEST
--   Tabelle   kv_zeilen_waechter (schluessel, bereich, version, am) — EINE Zeile je Schlüssel × Bereich,
--             `version` = die KV-Version, mit der die letzte Geste dieses Bereichs festgeschrieben wurde.
--             RLS an, KEINE Policy, kein Grant an anon/authenticated (wie kv_zeilen_fremd, 161900).
--   Funktion  kv_zeilen_waechter_version(key, bereich)  STABLE DEFINER, nur mit Leserecht des Schlüssels.
--             kv_zeilen_waechter_buchen(key, bereiche, version)  DEFINER, nur INNERHALB der Tür (Marke
--             josan.kv_zeilen_tuer = txid und app_state dieses Schlüssels in dieser Transaktion geschrieben,
--             dieselbe Prüfung wie kv_zeilen_buchen), EXECUTE nur authenticated/service_role.
--   Tür       kv_zeilen_setzen (Signatur unverändert, INVOKER) = v2h + zwei Stellen :
--             ① Änderung { teil: '*waechter', id: <bereich>, basis_v } : CAS der Wächter-Zeile gegen die
--               Basis der Geste. Version des Bereichs > basis_v, oder eine Schreibung an der Tür vorbei
--               seit basis_v (kv_zeilen_fremd, v2h), oder basis_v fehlt → konflikt {teil:'*waechter', id,
--               waechter:true}, NICHTS geschrieben. Sonst nach der KV-Schreibung : Bereich := neue Version.
--               Die Wächter-Zeile steht NICHT im KV-Wert (Byte-Gleichheit des Blobs, Parität unberührt).
--             ② Teilsicht : Domäne der Lose D9 / ZEILE-A, app_state_hat_eigen(key) und NICHT
--               app_state_lesbar(key) → {ok:false, grund:'aus', eigen:true} (der Client nimmt den heutigen
--               Eigen-Weg). Vorher lief so ein Konto in den Vergleich `alt` ↔ voller Eintrag (Runbook U9
--               « Bewusst offen », Vorschlag ②). Andere Lose (D6 zeitbefunde, D7 ln, U8 …) unverändert :
--               dort hält die zentrale Client-Wache (storage.js zeileEigen) wie bisher.
--   Ohne `*waechter` : Verhalten Zeichen für Zeichen v2h (alle 64 angemeldeten Domänen unverändert).
--   Rechte    unverändert : keine Policy auf bestehenden Tabellen, kein role_permissions, Tür INVOKER.
--   Schalter  keiner (schreib_zeile.<d> wie bisher, Standard AUS).
--   Daten     keine bestehende Zeile geändert.
-- ROLLBACK : kv_zeilen_setzen aus 20261031161900 erneut einspielen ;
--   drop function public.kv_zeilen_waechter_buchen(text, text[], bigint) ;
--   drop function public.kv_zeilen_waechter_version(text, text) ; drop table public.kv_zeilen_waechter ;
-- =============================================================================

create table if not exists public.kv_zeilen_waechter (
  schluessel text not null,
  bereich    text not null check (length(bereich) between 1 and 400),
  version    bigint not null,
  am         timestamptz not null default now(),
  primary key (schluessel, bereich)
);
comment on table public.kv_zeilen_waechter is
  'K1-BAU-ZEILE-A KERN v2i : Waechter-Zeile je Schluessel x Bereich (Regel ueber mehrere Eintraege) ; version = KV-Version der letzten Geste des Bereichs. Nur ueber kv_zeilen_setzen.';
alter table public.kv_zeilen_waechter enable row level security;
revoke all on table public.kv_zeilen_waechter from public, anon, authenticated;

create or replace function public.kv_zeilen_waechter_version(p_key text, p_bereich text)
returns bigint
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select w.version from public.kv_zeilen_waechter w
   where w.schluessel = p_key and w.bereich = p_bereich and public.app_state_lesbar(p_key);
$$;
revoke all on function public.kv_zeilen_waechter_version(text, text) from public, anon;
grant execute on function public.kv_zeilen_waechter_version(text, text) to authenticated, service_role;

create or replace function public.kv_zeilen_waechter_buchen(p_key text, p_bereiche text[], p_kv_version bigint)
returns void
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('josan.kv_zeilen_tuer', true), '') <> txid_current()::text
     or not exists (select 1 from public.app_state a where a.key = p_key and a.version = p_kv_version
                   and a.updated_at = now()) then
    raise exception 'kv_zeilen_waechter_buchen : Schlüssel % nicht in dieser Transaktion geschrieben', p_key using errcode = '42501';
  end if;
  insert into public.kv_zeilen_waechter as w (schluessel, bereich, version, am)
  select p_key, b, p_kv_version, now() from unnest(p_bereiche) b where coalesce(b, '') <> ''
  on conflict (schluessel, bereich) do update set version = greatest(w.version, excluded.version), am = now();
end;
$$;
revoke all on function public.kv_zeilen_waechter_buchen(text, text[], bigint) from public, anon;
grant execute on function public.kv_zeilen_waechter_buchen(text, text[], bigint) to authenticated, service_role;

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
  v_wb    text[] := '{}'::text[];   -- v2i (ZEILE-A) : die Wächter-Bereiche dieser Geste
  v_wv    bigint;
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
  -- v2i (ZEILE-A, Eigen-Schlüssel) : ein Konto, das den Schlüssel nur zum TEIL liest (app_state_eigen_spec,
  -- ohne volles Leserecht), vergliche `alt` mit einem Teilstand gegen den vollen Eintrag. Es nimmt die Tür
  -- nie (Client-Wache zeileEigen) ; hier die zweite Sicherung : der heutige Eigen-Weg (Client : ZEILE_BLOB).
  if v_dom.los in ('D9', 'ZEILE-A') and public.app_state_hat_eigen(p_key) and not public.app_state_lesbar(p_key) then   -- nur die Lose dieses Auftrags ; D6/D7/U8 unverändert (eigene Client-Wache)
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', v_dom.domaene, 'eigen', true);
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
    if v_teil = '*waechter' then   -- v2i (ZEILE-A) : WÄCHTER-ZEILE des Bereichs `id` (Regel über mehrere Einträge)
      if a ? 'neu' or v_id = '' then
        raise exception 'kv_zeilen_setzen : *waechter braucht einen Bereich (id) und schreibt keinen Eintrag' using errcode = '22023';
      end if;
      -- CAS der Wächter-Zeile gegen die Basis der Geste : hat eine andere Geste denselben Bereich NACH meiner
      -- Basis geschrieben (oder ein Schreiber an der Tür vorbei, v2h), ist meine Regel-Prüfung veraltet.
      v_wv := public.kv_zeilen_waechter_version(p_key, v_id);
      if v_bv is null or coalesce(v_wv, 0) > v_bv or coalesce(public.kv_zeilen_fremd_version(p_key), 0) > v_bv then
        return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '*waechter', 'id', v_id, 'waechter', true, 'version', v_wv);
      end if;
      if not (v_id = any (v_wb)) then v_wb := v_wb || v_id; end if;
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
  if coalesce(array_length(v_wb, 1), 0) > 0 then   -- v2i : die Wächter-Zeilen tragen jetzt die neue KV-Version (vor kv_zeilen_buchen, das die Marke löscht)
    perform public.kv_zeilen_waechter_buchen(p_key, v_wb, v_ver);
  end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', v_dom.domaene,
    'zeilen', public.kv_zeilen_buchen(p_key, v_dom.domaene, v_zeilen, v_ver),
    'basis', case when v_gesp is distinct from v_neu then v_gesp end);   -- v2d (B5) : ein Auslöser hat umgeschrieben → der GESPEICHERTE Text
end;
$$;
revoke all on function public.kv_zeilen_setzen(text, jsonb, jsonb) from public, anon;
grant execute on function public.kv_zeilen_setzen(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.kv_zeilen_setzen(text, jsonb, jsonb) is
  'K1-UMZUG-U1 KERN (v2i ZEILE-A : *waechter = Waechter-Zeile je Bereich, CAS gegen basis_v ; Teilsicht-Konto = aus) : Eintraege einer angemeldeten Domaene je Zeile setzen (CAS je Zeile : version ueber kv_zeilen_stand oder alt ; idempotent, wenn der Eintrag schon so dasteht ; pruefen:true = CAS ohne Schreiben (Write-Skew) ; idempotent nur fuer dieselbe Geste (geste) ; Pruefzeile *blob = keine Schreibung an der Tuer vorbei seit basis_v ; p_entfernen = angekuendigte Entfernungen fuer die Listen-Wache ; basis = gespeicherter Text nach Umschreibung ; v2d), KV-Kopie in derselben Transaktion mit den Rechten des Aufrufers ; Schalter schreib_zeile.<domaene>.';
