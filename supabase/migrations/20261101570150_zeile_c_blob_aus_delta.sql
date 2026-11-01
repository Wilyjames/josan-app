-- =============================================================================
-- K1-BAU-ZEILE-B · Zweig ZEILE-C, DELTA auf ROT R72 (#20 6552668516) — Blob aus ohne stillen
-- Verlust und ohne Blockade. Inhaber (wörtlich laut Auftrag) : « plus rien ds les block ».
-- =============================================================================
-- MANIFEST
--   B1 (stiller Verlust) : trg_zz_kv_blob_aus nimmt eine Schreibung an der Tür vorbei NICHT mehr
--      als vollen Stand. Sie wirkt nur als DELTA gegen den eingefrorenen alten Wert (was der
--      Schreiber gelesen hat) : gleiche Einträge bleiben unberührt (neuere Zeilen bleiben) ; ein
--      geänderter / neuer / entfernter Eintrag wird angewandt, wenn die Zeile noch dem
--      eingefrorenen Stand entspricht ; sonst sichtbare KOLLISION (40001), nichts geschrieben.
--      Ordnung aus dem geschickten Wert, Teile ausserhalb der Spezifikation ebenfalls als Delta.
--   B2 (Blockade) : kein Ausstieg mehr vor der Form — auch ein unveränderter Text mit Version + 1
--      führt die Form (Version des KV) nach.
--   Reparatur : kv_blob_aus_reparieren(d) (nur Eigentümer) baut die Form jedes Schlüssels ohne
--      gültige Form aus den vorhandenen Zeilen + der Ordnung/dem Rest des eingefrorenen Blobs neu,
--      ohne etwas zu löschen. kv_blob_aus_zurueck repariert zuerst (findet auch bei Lücke zurück).
--      kv_zeilen_wert_intern = Stand ohne Sitzungs-Prüfung (nur Eigentümer ; der Rückweg lief
--      ohne Sitzung für Lohn-/Finanz-Schlüssel nie).
--   N2 : kv_blob_aus_hindernis verlangt read_from["kvs:<d>"] weder dual noch tables (der W4-Lese-
--      weg läse den eingefrorenen Spiegel).
--   Rechte : keine Policy, kein GRANT geändert ; neue Funktionen nur Eigentümer.
-- ROLLBACK : kv_blob_aus_trg / kv_blob_aus_zurueck / kv_blob_aus_hindernis aus 20261101570100
--   erneut einspielen ; drop function if exists public.kv_blob_aus_reparieren(text),
--   public.kv_blob_aus_form_aus_zeilen(text, text, public.kv_zeilen_domaenen, jsonb),
--   public.kv_zeilen_wert_intern(text) ;
-- =============================================================================

create or replace function public.kv_zeilen_wert_intern(p_key text)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  f     public.kv_zeilen_form;
  v_ver bigint;
  v_z   jsonb;
begin
  v_dom := public.kv_zeilen_domaene(p_key);
  if v_dom.domaene is null then return null; end if;
  select s.version into v_ver from public.app_state s where s.key = p_key;
  select * into f from public.kv_zeilen_form x where x.schluessel = p_key;
  if f.schluessel is null or f.kv_version is distinct from v_ver then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
    from public.kv_zeilen z where z.schluessel = p_key and z.daten is not null;
  if public.kv_zeilen_abdruck(v_z) is distinct from (f.form ->> 'h') then return null; end if;
  return public.kvl_zusammensetzen(v_dom.spec, v_z, true, f.form)::text;
end;
$$;
revoke all on function public.kv_zeilen_wert_intern(text) from public, anon, authenticated, service_role;

-- Die Form eines Schlüssels aus seinen ZEILEN : Ordnung `o` und Rest `r` aus p_basis (eine Form ohne h/n),
-- Einträge aus kv_zeilen ; danach die vollständige Form (mit Abdruck) des so zusammengesetzten Stands.
create or replace function public.kv_blob_aus_form_aus_zeilen(p_key text, p_unused text, p_dom public.kv_zeilen_domaenen, p_basis jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_z jsonb;
  v_l text;
begin
  select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
    from public.kv_zeilen z where z.schluessel = p_key and z.daten is not null;
  v_l := public.kvl_zusammensetzen(p_dom.spec, v_z, true, (coalesce(p_basis, '{}'::jsonb) - 'h' - 'n' - 'w'))::text;
  return public.kv_zeilen_form_bauen(p_key, v_l, p_dom);
end;
$$;
revoke all on function public.kv_blob_aus_form_aus_zeilen(text, text, public.kv_zeilen_domaenen, jsonb) from public, anon, authenticated, service_role;

create or replace function public.kv_blob_aus_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom   public.kv_zeilen_domaenen;
  v_alt   text;
  e       record;
  v_cur   jsonb;
  v_fn    jsonb;
  v_fo    jsonb;
  v_fc    jsonb;
  v_r     jsonb;
  k       text;
begin
  if new.key like 'demo:%' or not exists (select 1 from public.kv_blob_aus) then return new; end if;
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or not public.kv_blob_aus_an(v_dom.domaene) then return new; end if;
  v_alt := case when tg_op = 'UPDATE' then old.value end;
  if new.value is null then
    if tg_op = 'UPDATE' then new.value := old.value; end if;
    return new;
  end if;
  if coalesce(current_setting('josan.kv_zeilen_tuer_aktiv', true), '') = txid_current()::text then
    -- die Tür : der geschickte Wert IST der Stand (aus den Zeilen gebaut) ; sie bucht ihre Zeilen selbst
    insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (new.key, v_dom.domaene, new.version, public.kv_zeilen_form_bauen(new.key, new.value, v_dom), now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
  else
    -- B1 : an der Tür vorbei — nur das DELTA gegen den eingefrorenen Wert, den der Schreiber gelesen hat
    for e in
      select coalesce(n.teil, o.teil) as teil, coalesce(n.eintrag_id, o.eintrag_id) as eid,
             nullif(n.daten, 'null'::jsonb) as nd, nullif(o.daten, 'null'::jsonb) as od
        from public.kv_zeilen_eintraege(new.value, v_dom.spec) n
        full join public.kv_zeilen_eintraege(v_alt, v_dom.spec) o on o.teil = n.teil and o.eintrag_id = n.eintrag_id
    loop
      if e.nd is not distinct from e.od then continue; end if;   -- unverändert gegen das Gelesene : die Zeile bleibt (auch wenn neuer)
      select z.daten into v_cur from public.kv_zeilen z where z.schluessel = new.key and z.teil = e.teil and z.eintrag_id = e.eid;
      if not found then v_cur := null; end if;
      if v_cur is not distinct from e.nd then continue; end if;   -- steht schon so da
      if v_cur is distinct from e.od then
        raise exception 'Kollision (Blob aus) : % — Eintrag % wurde seit dem Einfrieren geaendert, nichts wurde ueberschrieben', new.key, e.eid
          using errcode = '40001';
      end if;
      insert into public.kv_zeilen as kz (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
      values (new.key, e.teil, e.eid, v_dom.domaene, e.nd, 1, now(), auth.uid(), null)
      on conflict (schluessel, teil, eintrag_id) do update
        set daten = excluded.daten, version = kz.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null,
            domaene = excluded.domaene;
    end loop;
    -- Form : Ordnung aus dem geschickten Wert ; Rest (ausserhalb der Spezifikation) als Delta auf den bisherigen
    v_fn := public.kv_zeilen_form_bauen(new.key, new.value, v_dom);
    v_fo := case when v_alt is null then '{}'::jsonb else public.kv_zeilen_form_bauen(new.key, v_alt, v_dom) end;
    select x.form into v_fc from public.kv_zeilen_form x where x.schluessel = new.key;
    v_r := coalesce(v_fc -> 'r', '{}'::jsonb);
    for k in select distinct t.k from (select jsonb_object_keys(coalesce(v_fn -> 'r', '{}'::jsonb)) k
                                        union select jsonb_object_keys(coalesce(v_fo -> 'r', '{}'::jsonb))) t loop
      if (v_fn -> 'r' -> k) is distinct from (v_fo -> 'r' -> k) then
        v_r := case when v_fn -> 'r' ? k then v_r || jsonb_build_object(k, v_fn -> 'r' -> k) else v_r - k end;
      end if;
    end loop;
    insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (new.key, v_dom.domaene, new.version,
            public.kv_blob_aus_form_aus_zeilen(new.key, null, v_dom, jsonb_build_object('o', coalesce(v_fn -> 'o', '{}'::jsonb), 'r', v_r)), now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
  end if;
  -- der Blob bleibt die eingefrorene Sicherung
  if tg_op = 'UPDATE' then
    new.value := old.value;
  else
    new.value := case when (v_dom.spec -> 0 ->> 'form') = 'liste' and jsonb_array_length(coalesce(v_dom.spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then '[]' else '{}' end;
  end if;
  return new;
end;
$$;
revoke all on function public.kv_blob_aus_trg() from public, anon, authenticated;

create or replace function public.kv_blob_aus_reparieren(p_domaene text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  z     record;
  v_fc  jsonb;
  v_n   int := 0;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found then return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'nicht_angemeldet'); end if;
  for z in select a.key, a.value, a.version from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    if public.kv_zeilen_wert_intern(z.key) is not null then continue; end if;
    select x.form into v_fc from public.kv_zeilen_form x where x.schluessel = z.key;
    -- Ordnung/Rest : die bisherige Form, sonst der eingefrorene Blob ; Einträge : die vorhandenen Zeilen. Nichts gelöscht.
    if v_fc is null then v_fc := public.kv_zeilen_form_bauen(z.key, z.value, v_dom); end if;
    insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (z.key, v_dom.domaene, z.version, public.kv_blob_aus_form_aus_zeilen(z.key, null, v_dom, v_fc), now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'domaene', p_domaene, 'repariert', v_n);
end;
$$;
revoke all on function public.kv_blob_aus_reparieren(text) from public, anon, authenticated, service_role;

create or replace function public.kv_blob_aus_zurueck(p_domaene text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  z     record;
  v_w   text;
  v_n   int := 0;
  v_l   int := 0;
  v_rep jsonb;
  v_werte jsonb := '{}'::jsonb;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found or not public.kv_blob_aus_an(p_domaene) then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'keine_marke');
  end if;
  v_rep := public.kv_blob_aus_reparieren(p_domaene);   -- findet auch bei Lücke zurück (Form aus den vorhandenen Zeilen)
  for z in select a.key from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    v_w := public.kv_zeilen_wert_intern(z.key);
    if v_w is null then v_l := v_l + 1; else v_werte := v_werte || jsonb_build_object(z.key, v_w); end if;
  end loop;
  if v_l > 0 then return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'luecke', 'schluessel_mit_luecke', v_l); end if;
  delete from public.kv_blob_aus where domaene = p_domaene;
  for z in select e.key, e.value from jsonb_each_text(v_werte) e loop
    update public.app_state set value = z.value, version = version + 1, updated_at = now() where key = z.key;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'domaene', p_domaene, 'zurueck', v_n, 'repariert', v_rep -> 'repariert');
end;
$$;
revoke all on function public.kv_blob_aus_zurueck(text) from public, anon, authenticated, service_role;

-- N2 ---------------------------------------------------------------------------
create or replace function public.kv_blob_aus_hindernis(p_domaene text)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  v_k   text;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found then return 'nicht angemeldet'; end if;
  if v_dom.tuer is not null then return 'eigene Tuer ' || v_dom.tuer || ' (schreibt den Blob selbst)'; end if;
  if coalesce((select c.value ->> ('kvs:' || p_domaene) from public.app_config c where c.key = 'read_from'), 'kv') in ('dual', 'tables') then
    return 'W4-Lesung read_from[kvs:' || p_domaene || '] = dual/tables liest den eingefrorenen Spiegel — erst auf kv stellen';   -- R72 N2
  end if;
  case p_domaene
    when 'fuelreq' then return 'Write-Skew-Teile nur im Blob (20261031190300) ; MA-Part wird serverseitig in den Blob gemischt ; Doppelbeleg-Sperre (20261027120000) liest den Blob';
    when 'tankbelegzuordnung' then return 'W4-Schreibwachen vergleichen OLD/NEW.value je Eintrag (20261027035900, 20261027050000)';
    when 'ln' then return 'MA-Projektion aus dem Blob (r32 Feldprojektion, r35) ; Listen-Wache (ext19) vergleicht alt/neu im Blob';
    when 'chat' then return 'chat_faden_bilanz (ext32) liest chat:konv:* serverseitig ; MA-Projektion (c1b) ; Praefix-Lesung des Clients aus app_state';
    else null;
  end case;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%' and public.app_state_hat_eigen(a.key) limit 1;
  if v_k is not null then return 'Teilsicht : ' || v_k || ' hat eine Projektion des Mitarbeiters aus dem Blob (app_state_eigen_lesen)'; end if;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%' and public.kv_eintrag_spec(a.key) is not null limit 1;
  if v_k is not null then return 'CAS je Eintrag : kv_eintraege_setzen mischt ' || v_k || ' im Blob'; end if;
  return null;
end;
$$;
revoke all on function public.kv_blob_aus_hindernis(text) from public, anon, authenticated;
