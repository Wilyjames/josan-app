-- =============================================================================
-- K1-BAU-ZEILE-B · Zweig ZEILE-D (01.11.2026, Auftrag Koordinator nach RENDU ZEILE-C) —
-- (1) BLOB AUS NUR NACH PRÜFUNG : Freigabe-Liste der Wache ; (2) state:azkeinstellungen
-- auf Spiegel + Zeilen wie die anderen Domänen. Inhaber (wörtlich laut Auftrag) : « plus rien ds les block ».
-- =============================================================================
-- MANIFEST
--   ① kv_blob_aus_hindernis (ersetzt die aus 20261101570100) : eine Domäne kommt nur noch durch
--      die Wache, wenn sie GEPRÜFT und FREIGEGEBEN ist (keine fremden Server-Leser des Blobs ;
--      Prüfung git grep über supabase/migrations nach dem Schlüssel in Funktionen der letzten
--      Fassung, Wachen-Tabellen und Spiegeln, RENDU #20). Gesperrt mit Grund : die Domänen mit
--      Leser/Wache. Sonst « nicht geprüft ». Die allgemeinen Prüfungen (eigene Tür, Teilsicht,
--      CAS je Eintrag) gelten weiter.
--   ② state:azkeinstellungen (Liste append-only, id) : W4-Spiegel wie state:azkkorrektur
--      (kvs_azkkorrektur, 20261031098000) in lohn_kv_eintraege (kvs_azkeinstellungen, Parität,
--      kv_spiegel_quellen, kv_lese_quellen ; Schalter kv_spiegel.azkeinstellungen, Standard AUS)
--      und KERN-Anmeldung (kv_zeilen_domaenen, los ZEILE-A wie die übrigen D7-Blob-Domänen,
--      Wächter je Ziel im Client src/lib/umzug/zeileA.js ; Schalter schreib_zeile.azkeinstellungen,
--      Standard AUS).
--   ③ BEFUND ZEILE-C : kv_blob_aus_zurueck nimmt kv_zeilen_wert_intern (ohne Sitzungs-Prüfung, nur Eigentümer).
--   Rechte : keine Policy, kein GRANT geändert (Lesen/Schreiben von state:azkeinstellungen wie
--     20261031099860). Daten : keine.
-- ROLLBACK :
--   kv_blob_aus_hindernis und kv_blob_aus_zurueck aus 20261101570100 erneut einspielen ; drop function if exists public.kv_zeilen_wert_intern(text) ;
--   delete from public.kv_zeilen_domaenen where domaene = 'azkeinstellungen' ;
--   delete from public.kv_lese_quellen where domaene = 'azkeinstellungen' ;
--   delete from public.kv_lese_form where domaene = 'azkeinstellungen' ;
--   delete from public.kv_spiegel_quellen where domaene = 'azkeinstellungen' ;
--   select public.kv_spiegel_ausloeser_bauen() ; select public.kv_lese_form_ausloeser_bauen() ;
--   drop function if exists public.kvs_azkeinstellungen_paritaet(), public.kvs_azkeinstellungen(text, text, bigint, text) ;
--   delete from public.lohn_kv_eintraege where quelle = 'state:azkeinstellungen' ;
-- =============================================================================

-- ② --------------------------------------------------------------------------
create or replace function public.kvs_azkeinstellungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('azkeinstellungen', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_azkeinstellungen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_azkeinstellungen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('azkeinstellungen', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:azkeinstellungen', false)
$$;
revoke all on function public.kvs_azkeinstellungen_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('azkeinstellungen', 'state:azkeinstellungen', false, 'kvs_azkeinstellungen', 'kvs_azkeinstellungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('azkeinstellungen', 'azkeinstellungen', 'state:azkeinstellungen', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'lohn_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('azkeinstellungen', '^state:azkeinstellungen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;

-- ① --------------------------------------------------------------------------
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
    -- GESPERRT : fremde Server-Leser oder Wachen, die OLD.value/NEW.value vergleichen (ein eingefrorenes OLD schwächt oder bricht sie)
    when 'fuelreq' then return 'Write-Skew-Teile nur im Blob (20261031190300) ; MA-Part wird serverseitig in den Blob gemischt ; Doppelbeleg-Sperre (20261027120000) liest den Blob';
    when 'tankbelegzuordnung' then return 'W4-Schreibwachen vergleichen OLD/NEW.value je Eintrag (20261027035900, 20261027050000)';
    when 'ln' then return 'MA-Projektion aus dem Blob (r32 Feldprojektion, r35) ; Listen-Wache (ext19) vergleicht alt/neu im Blob';
    when 'chat' then return 'chatindex_folgen (r33), app_state_ma_konv_beteiligt (r35), chat_faden_bilanz (ext32) lesen chat:konv:* ; Praefix-Lesung des Clients';
    when 'antraege' then return 'Listen-Wache, Feldprojektion, MA-Schreibregel, Eigen-Projektion, c15_e21_garde, mitarbeiter_umbenennen, app_state_ma_datei lesen/vergleichen den Blob';
    when 'sonstige_antraege' then return 'Listen-Wache, app_state_vorschuss_garde, app_state_ma_tausch_garde, mitarbeiter_umbenennen lesen/vergleichen den Blob';
    when 'dokumentregister' then return 'Listen-Wache, MA-Schreibregel, app_state_ma_register_zeiger lesen/vergleichen den Blob';
    when 'lnanfragen' then return 'Listen-Wache (ext19) vergleicht alt/neu im Blob';
    when 'buero' then return 'Eigen-Projektion des Mitarbeiters (app_state_eigen_spec) aus dem Blob';
    when 'lnklaerung' then return 'W4-Teilrecht-Wache vergleicht OLD/NEW.value je Eintrag (20261027050000)';
    when 'nichtkonformitaeten' then return 'W4-Teilrecht-Wache vergleicht OLD/NEW.value je Eintrag (20261027050000)';
    when 'statistik' then return 'W4-Teilrecht-Wache vergleicht OLD/NEW.value je Eintrag (20261027050000)';
    when 'lohnklaerung' then return 'Wache lohnklaerung_nur_die_antwort vergleicht OLD/NEW.value';
    when 'admin_reset_audit' then return 'c15_e18_garde (nur anhaengen) vergleicht OLD.value als Praefix — ein eingefrorenes OLD liesse Loeschungen seit dem Einfrieren durch';
    when 'notifstatus' then return 'MA-Eigen-Regel (20261027035900) vergleicht OLD/NEW.value im Namensraum ma:<id>';
    -- FREIGEGEBEN : nur Spiegel (kvs_*), einmalige Reprisen (uebernahme_* / reprise_*, nach Blob aus nicht mehr fahren) oder Rechte nach Schlüssel
    when 'fuelwk', 'auditmappen', 'statistik_befunde', 'statistik_entscheidungen', 'ln_postfach', 'projekte', 'nachtraege',
         'finanzen', 'baustelle_delete_audit', 'anschlaege', 'woerterbuch', 'dokumentkatalog', 'azkkorrektur', 'azkeinstellungen',
         'fahrgemeinschaft_regeln', 'lohnkonditionen', 'unterkunft_entscheidung_regeln', 'unterkunft_regeln', 'sakrakanal',
         'baustellenfotos_papierkorb', 'planungsfaelle', 'sentinelle', 'bareme', 'lohnkonfig', 'lohnexporte' then null;
    else return 'nicht geprueft : keine Freigabe nach Pruefung der Server-Leser des Blobs';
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

-- ③ BEFUND ZEILE-C (Bank ZEILE-D, Rückweg) : kv_blob_aus_zurueck (nur Eigentümer, ohne Sitzung) nahm
-- kv_zeilen_wert, das app_state_lesbar prüft — ohne Sitzung falsch für Lohn-/Finanz-/Projekt-Schlüssel →
-- « luecke », der Rückweg ging dort NIE. Jetzt : derselbe Stand ohne Sitzungs-Prüfung, nur für den Eigentümer.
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
  return jsonb_build_object('ok', true, 'domaene', p_domaene, 'zurueck', v_n);
end;
$$;
revoke all on function public.kv_blob_aus_zurueck(text) from public, anon, authenticated, service_role;
