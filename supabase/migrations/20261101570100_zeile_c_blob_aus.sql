-- =============================================================================
-- K1-BAU-ZEILE-B · Zweig ZEILE-C (01.11.2026, Auftrag Koordinator 02:30Z) — BLOB AUS je Domäne.
-- Inhaber (wörtlich laut Auftrag) : « plus rien ds les block ».
-- =============================================================================
-- MANIFEST
--   ① kv_blob_aus (domaene, gesetzt_am, paritaet) — die MARKE « Blob aus » je Domäne. Nur
--      kv_blob_aus_setzen legt sie an (Wache), nur kv_blob_aus_zurueck nimmt sie weg (stellt
--      den Blob zuerst aus den Zeilen wieder her). RLS an, keine Policy, kein Grant. Klasse system.
--      kv_blob_aus_an(d) = die Marke steht.
--   ② Wache kv_blob_aus_setzen(d) (nur Eigentümer) : read_from["<d>:blob"] = "aus",
--      schreib_zeile.<d> = "ein", lies_zeile.<d> = "ein", kein Hindernis (kv_blob_aus_hindernis :
--      eigene Tür, Teilsicht/Projektion des Mitarbeiters aus dem Blob, CAS je Eintrag, benannte
--      Server-Leser), Parität 0 (kv_zeilen_paritaet : abweichend = 0, fehlen_in_zeilen = 0 ;
--      Form rückgefüllt, kv_zeilen_lese_paritaet : abweichend = 0, form_fehlt = 0, unlesbar = 0).
--      Sonst {ok:false, grund} und KEINE Marke.
--   ③ Solange die Marke steht : schreib_zeile_an / lies_zeile_an sind für die Domäne wahr
--      (ein Zurücknehmen der Schalter allein darf nie auf den eingefrorenen Blob zurückfallen).
--   ④ trg_zz_kv_blob_aus (BEFORE INSERT/UPDATE auf app_state, als letzter BEFORE-Auslöser) :
--      der Wert, den ein Schreiber schickt, ist der neue STAND — eine Schreibung an der Tür
--      vorbei (ganzer Wert) zieht ihre Zeilen nach (wie trg_97 kv_zeilen_blob_nachziehen),
--      die Form folgt (Version des KV), und app_state.value bleibt EINGEFROREN (alter Text ;
--      eine neue Zeile bekommt den leeren Wert). Version und Uhr laufen weiter (CAS, Echtzeit).
--   ⑤ kv_zeilen_wert(key) : der Stand aus Zeilen + Form, NULL wenn Form fehlt, ihre Version
--      nicht die des KV ist oder der Abdruck der Zeilen abweicht.
--   ⑥ kv_zeilen_setzen = v2i (20261101565000, ZEILE-A) + Blob aus : v_alt = kv_zeilen_wert
--      (der CAS je Zeile vergleicht damit die Zeilen, nicht den eingefrorenen Blob) ; fehlt
--      eine Zeile → 55000, nichts geschrieben ; `basis` nie der eingefrorene Text.
--   ⑦ kv_zeilen_lesen : bei Blob aus nie der Blob — Lücke → quelle 'fehler' (der Client meldet
--      einen Lesefehler, sichtbar). kv_zeilen_form_trg : bei Blob aus still (④ führt die Form).
--   Rechte : keine Policy, kein bestehendes GRANT geändert ; Tür bleibt INVOKER.
--   Daten : nichts gelöscht ; der Blob bleibt als eingefrorene Sicherung liegen.
--   Ohne Marke : alles Zeichen für Zeichen wie 20261101570000 / v2i.
--
-- ROLLBACK : je Domäne zuerst select public.kv_blob_aus_zurueck('<d>') (stellt den Blob aus den
--   Zeilen her), dann : drop trigger if exists trg_zz_kv_blob_aus on public.app_state ;
--   kv_zeilen_setzen aus 20261101565000, kv_zeilen_lesen / kv_zeilen_form_trg / lies_zeile_an aus
--   20261101570000, schreib_zeile_an aus 20261031161100 erneut einspielen ;
--   drop function if exists public.kv_blob_aus_zurueck(text), public.kv_blob_aus_setzen(text),
--     public.kv_blob_aus_hindernis(text), public.kv_zeilen_wert(text), public.kv_blob_aus_trg(),
--     public.kv_blob_aus_an(text) ;
--   delete from public.tabellen_klassen where tabelle = 'kv_blob_aus' ; drop table if exists public.kv_blob_aus ;
-- =============================================================================

-- ① --------------------------------------------------------------------------
create table if not exists public.kv_blob_aus (
  domaene    text primary key,
  gesetzt_am timestamptz not null default now(),
  paritaet   jsonb
);
comment on table public.kv_blob_aus is
  'K1-BAU-ZEILE-B/C (01.11.2026) : Marke Blob aus je Domaene (nur ueber kv_blob_aus_setzen / kv_blob_aus_zurueck).';
alter table public.kv_blob_aus enable row level security;
revoke all on table public.kv_blob_aus from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('kv_blob_aus', 'system',
  'K1-BAU-ZEILE-B/C (01.11.2026) : Marke Blob aus je KERN-Domaene ; gesetzt nur durch die Wache kv_blob_aus_setzen, entfernt nur durch kv_blob_aus_zurueck (stellt den Blob aus den Zeilen her).',
  null)
on conflict (tabelle) do nothing;

create or replace function public.kv_blob_aus_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.kv_blob_aus b where b.domaene = p_domaene);
$$;
revoke all on function public.kv_blob_aus_an(text) from public, anon;
grant execute on function public.kv_blob_aus_an(text) to authenticated, service_role;

-- ③ --------------------------------------------------------------------------
create or replace function public.schreib_zeile_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> ('schreib_zeile.' || p_domaene) = 'ein'
                     from public.app_config c where c.key = 'read_from'), false)
      or exists (select 1 from public.kv_blob_aus b where b.domaene = p_domaene);
$$;

create or replace function public.lies_zeile_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select (coalesce((select c.value ->> ('lies_zeile.' || p_domaene) = 'ein'
                      from public.app_config c where c.key = 'read_from'), false)
          and public.schreib_zeile_an(p_domaene))
      or exists (select 1 from public.kv_blob_aus b where b.domaene = p_domaene);
$$;

-- ⑤ --------------------------------------------------------------------------
create or replace function public.kv_zeilen_wert(p_key text)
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
  if not public.app_state_lesbar(p_key) then return null; end if;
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
revoke all on function public.kv_zeilen_wert(text) from public, anon;
grant execute on function public.kv_zeilen_wert(text) to authenticated, service_role;

-- ② --------------------------------------------------------------------------
-- Was « Blob aus » für eine Domäne verbietet (NULL = nichts). Benannte Server-Leser des Blobs
-- (Prüfung K1-BAU-ZEILE-B, RENDU #20 6552284659) und die allgemeinen Regeln.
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

create or replace function public.kv_blob_aus_setzen(p_domaene text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_rf  jsonb := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  v_h   text;
  v_p   jsonb;
  v_lp  jsonb;
begin
  if public.kv_blob_aus_an(p_domaene) then return jsonb_build_object('ok', true, 'domaene', p_domaene, 'schon', true); end if;
  if coalesce(v_rf ->> (p_domaene || ':blob'), '') <> 'aus' or coalesce(v_rf ->> ('schreib_zeile.' || p_domaene), '') <> 'ein'
     or coalesce(v_rf ->> ('lies_zeile.' || p_domaene), '') <> 'ein' then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'schalter',
      'brauche', jsonb_build_array(p_domaene || ':blob=aus', 'schreib_zeile.' || p_domaene || '=ein', 'lies_zeile.' || p_domaene || '=ein'));
  end if;
  v_h := public.kv_blob_aus_hindernis(p_domaene);
  if v_h is not null then return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'hindernis', 'hindernis', v_h); end if;
  v_p := public.kv_zeilen_paritaet(p_domaene);
  if coalesce((v_p ->> 'abweichend')::int, 1) <> 0 or coalesce((v_p ->> 'fehlen_in_zeilen')::int, 1) <> 0 then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'paritaet', 'paritaet', v_p);
  end if;
  perform public.kv_zeilen_form_rueckfuellen(p_domaene);
  v_lp := public.kv_zeilen_lese_paritaet(p_domaene);
  if coalesce((v_lp ->> 'abweichend')::int, 1) <> 0 or coalesce((v_lp ->> 'form_fehlt')::int, 1) <> 0
     or coalesce((v_lp ->> 'unlesbar')::int, 1) <> 0 then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'paritaet', 'lese_paritaet', v_lp);
  end if;
  insert into public.kv_blob_aus (domaene, gesetzt_am, paritaet)
  values (p_domaene, now(), jsonb_build_object('zeilen', v_p, 'lesen', v_lp)) on conflict (domaene) do nothing;
  return jsonb_build_object('ok', true, 'domaene', p_domaene, 'paritaet', v_p, 'lese_paritaet', v_lp);
end;
$$;
revoke all on function public.kv_blob_aus_setzen(text) from public, anon, authenticated, service_role;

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
  v_werte jsonb := '{}'::jsonb;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found or not public.kv_blob_aus_an(p_domaene) then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'keine_marke');
  end if;
  -- erst ALLE Stände aus den Zeilen ; eine Lücke → nichts zurück (die Marke bleibt)
  for z in select a.key from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    v_w := public.kv_zeilen_wert(z.key);
    if v_w is null then v_l := v_l + 1; else v_werte := v_werte || jsonb_build_object(z.key, v_w); end if;
  end loop;
  if v_l > 0 then return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'luecke', 'schluessel_mit_luecke', v_l); end if;
  delete from public.kv_blob_aus where domaene = p_domaene;
  for z in select e.key, e.value from jsonb_each_text(v_werte) e loop
    update public.app_state set value = z.value, version = version + 1, updated_at = now() where key = z.key;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'domaene', p_domaene, 'zurueck', v_n);
end;
$$;
revoke all on function public.kv_blob_aus_zurueck(text) from public, anon, authenticated, service_role;

-- ④ --------------------------------------------------------------------------
create or replace function public.kv_blob_aus_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom   public.kv_zeilen_domaenen;
  v_teile text[];
begin
  if new.key like 'demo:%' or not exists (select 1 from public.kv_blob_aus) then return new; end if;
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or not public.kv_blob_aus_an(v_dom.domaene) then return new; end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return new; end if;
  if new.value is not null and coalesce(current_setting('josan.kv_zeilen_tuer_aktiv', true), '') <> txid_current()::text then
    -- an der Tür vorbei (ganzer Wert) : die Zeilen folgen dem geschickten Stand (wie kv_zeilen_blob_nachziehen)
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
  end if;
  if new.value is not null then
    insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (new.key, v_dom.domaene, new.version, public.kv_zeilen_form_bauen(new.key, new.value, v_dom), now())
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
drop trigger if exists trg_zz_kv_blob_aus on public.app_state;
create trigger trg_zz_kv_blob_aus before insert or update on public.app_state
  for each row execute function public.kv_blob_aus_trg();

-- ⑦ --------------------------------------------------------------------------
create or replace function public.kv_zeilen_form_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
begin
  if tg_op = 'DELETE' then
    delete from public.kv_zeilen_form where schluessel = old.key;
    return null;
  end if;
  if new.key like 'demo:%' or not public.lies_zeile_irgendeins() then return null; end if;   -- AUS : nichts
  if tg_op = 'UPDATE' and new.value is not distinct from old.value and new.version is not distinct from old.version then
    return null;
  end if;
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or not public.lies_zeile_an(v_dom.domaene) then return null; end if;
  if public.kv_blob_aus_an(v_dom.domaene) then return null; end if;   -- ZEILE-C : bei Blob aus führt trg_zz_kv_blob_aus die Form (aus dem geschickten Stand)
  begin
    if new.value is null then
      delete from public.kv_zeilen_form where schluessel = new.key;
    else
      insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
      values (new.key, v_dom.domaene, new.version, public.kv_zeilen_form_bauen(new.key, new.value, v_dom), now())
      on conflict (schluessel) do update
        set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
    end if;
  exception when others then
    -- nie eine Schreibung blockieren : ohne Form liest die Tür den KV (grund 'form')
    delete from public.kv_zeilen_form where schluessel = new.key;
  end;
  return null;
end;
$$;


create or replace function public.kv_zeilen_lesen(p_keys text[])
returns table (key text, value text, version bigint, am timestamptz, da boolean, quelle text, grund text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  k      text;
  v_dom  public.kv_zeilen_domaenen;
  v_ver  bigint;
  v_am   timestamptz;
  v_leer boolean;
  f      public.kv_zeilen_form;
  v_z    jsonb;
  v_aus  boolean;
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_zeilen_lesen : zu viele Schluessel (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    if k is null then continue; end if;
    key := k; value := null; version := null; am := null; da := false; quelle := 'blob'; grund := null;
    if k like 'demo:%' then grund := 'demo'; return next; continue; end if;
    v_dom := public.kv_zeilen_domaene(k);
    if v_dom.domaene is null then grund := 'nicht_angemeldet'; return next; continue; end if;
    v_aus := public.kv_blob_aus_an(v_dom.domaene);   -- ZEILE-C : bei Blob aus nie der eingefrorene Blob
    if not public.lies_zeile_an(v_dom.domaene) then grund := 'aus'; return next; continue; end if;
    -- DIESELBE Entscheidung wie die RLS des KV : verweigert → der heutige Weg (Part)
    if not public.app_state_lesbar(k) then grund := 'verweigert'; return next; continue; end if;
    select s.version, s.updated_at, s.value is null into v_ver, v_am, v_leer from public.app_state s where s.key = k;
    if not found or v_leer then grund := 'fehlt'; return next; continue; end if;
    select * into f from public.kv_zeilen_form x where x.schluessel = k;
    if f.schluessel is null or f.kv_version is distinct from v_ver then grund := 'form'; if v_aus then quelle := 'fehler'; end if; return next; continue; end if;
    select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
      from public.kv_zeilen z where z.schluessel = k and z.daten is not null;
    if public.kv_zeilen_abdruck(v_z) is distinct from (f.form ->> 'h') then grund := 'abweichung'; if v_aus then quelle := 'fehler'; end if; return next; continue; end if;
    value := public.kvl_zusammensetzen(v_dom.spec, v_z, true, f.form)::text;
    version := v_ver; am := v_am; da := true; quelle := 'zeilen'; grund := null;
    return next;
  end loop;
end;
$$;


-- ⑥ --------------------------------------------------------------------------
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
  v_aus   boolean := false;   -- ZEILE-C (Blob aus) : der Wert der Domäne lebt in den Zeilen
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
  -- ZEILE-C (Blob aus) : der eingefrorene Blob ist NICHT der Stand ; der Stand ist der Wert aus den Zeilen + Form,
  -- also läuft auch der CAS je Zeile gegen die Zeilen. Fehlt eine Zeile (Abdruck ≠ Form) : sichtbarer Fehler, nichts geschrieben.
  v_aus := public.kv_blob_aus_an(v_dom.domaene);
  if v_aus then
    v_alt := public.kv_zeilen_wert(p_key);
    if v_alt is null then
      raise exception 'kv_zeilen_setzen : Zeilen von % unvollstaendig (Blob aus) — nichts geschrieben', p_key using errcode = '55000';
    end if;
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
    'basis', case when not v_aus and v_gesp is distinct from v_neu then v_gesp end);   -- ZEILE-C : bei Blob aus ist der gespeicherte Text der eingefrorene   -- v2d (B5) : ein Auslöser hat umgeschrieben → der GESPEICHERTE Text
end;
$$;
revoke all on function public.kv_zeilen_setzen(text, jsonb, jsonb) from public, anon;
grant execute on function public.kv_zeilen_setzen(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.kv_zeilen_setzen(text, jsonb, jsonb) is
  'K1-UMZUG-U1 KERN (v2i ZEILE-A + ZEILE-C Blob aus : bei kv_blob_aus_an ist der Stand der Wert aus Zeilen + Form, CAS je Zeile dagegen, Luecke = 55000 ; sonst wie v2i).';
