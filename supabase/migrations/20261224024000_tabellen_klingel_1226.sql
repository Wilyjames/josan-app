-- =============================================================================
-- 20261224024000 · TEMPS RÉEL POUR TOUS LES PROFILS (Z4, 26.12.2026) — EINE TABELLE HAT SICH GEÄNDERT : WER SIE GERADE ZEIGT, ERFÄHRT ES SOFORT.
--   Bisher : seit dem 05.11.2026 klingelt nur app_state (app_state_signal). Was eine Tür direkt in eine Tabelle schreibt (Glocken, Gruppen, Umfragen, Tausch, Tagesbericht,
--   Aufträge des Zwillings, Auszahlungen, Papierkorb …), sah der andere Schirm erst nach 30 Sekunden bis 5 Minuten oder nach dem Neuladen.
--   ① Thema « tabellen » (Broadcast, privat) : das Büro (Profil mit drole) ; Thema « tabellen_alle » : jedes angemeldete Konto, nur für Tabellen, die auch die Mitarbeiter-App zeigt.
--      Die Nachricht trägt NUR den Namen der Tabelle : keine Nummer, keine Person, kein Wert. Gelesen wird danach durch dieselben Türen, mit den Rechten der Person.
--      Gespräch-Termine melden sich als « team_anforderung » : dass es um ein Gespräch geht, soll niemand ablesen.
--   ② Glocken : das Thema « user:<Konto> » (Policy ext04_kanal_lesen, seit 30.10. da, aber nie gesendet) bekommt ein leeres Signal, nur für den Empfänger.
--   ③ höchstens ein Signal je Tabelle und Transaktion ; eine Änderung, die nur einen Zeitstempel trifft, klingelt nicht.
--   Schlüssel echtzeit:tabellen_1226, AUS : kein Signal. Kein Recht auf Daten, keine Zeile, keine Funktion von gestern wird geändert. Ein Fehler beim Senden hält das Schreiben nie auf.
--   Noch einmal ausführbar. Inverse : supabase/rollback/20261224024000_tabellen_klingel_1226_inverse.sql.
--   Bank : src/data/__tests__/tabellen-klingel-1226-pglite.test.js
-- =============================================================================
create or replace function public.tabellen_klingel_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'echtzeit:tabellen_1226' from public.app_config where key = 'read_from'), '') = 'an'
$$;
revoke all on function public.tabellen_klingel_an() from public, anon, authenticated;

create or replace function public.tabellen_klingel_buero()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.aktiv and (nullif(p.drole, '') is not null or coalesce(cardinality(p.droles), 0) > 0))
$$;
revoke all on function public.tabellen_klingel_buero() from public, anon;
grant execute on function public.tabellen_klingel_buero() to authenticated;

do $$
begin
  if to_regclass('realtime.messages') is null then return; end if;
  execute 'drop policy if exists tabellen_klingel_lesen on realtime.messages';
  execute $p$create policy tabellen_klingel_lesen on realtime.messages for select to authenticated
    using (extension = 'broadcast' and (((select realtime.topic()) = 'tabellen_alle' and (select auth.uid()) is not null)
      or ((select realtime.topic()) = 'tabellen' and (select public.tabellen_klingel_buero()))))$p$;
end $$;

-- Welche Tabelle, welches Thema, unter welchem Namen. Nur Tabellen, die ein Schirm zeigt ; keine Zähler, Merker, Protokolle, und keine, in die eine Lesung selbst schreibt.
create or replace function public.tabellen_klingel_liste()
returns table (tabelle text, thema text, name text) language sql immutable set search_path = '' as $$
  select t, 'tabellen_alle', t from unnest(array[
    'alle_kanal_profil', 'team_alle_nachrichten', 'team_gruppen', 'team_gruppen_mitglieder', 'team_gruppen_nachrichten', 'team_gruppen_anhaenge', 'team_gruppen_bestaetigungen',
    'team_reaktionen', 'team_anforderung', 'team_anforderung_empfaenger', 'team_tausch', 'team_schulungen', 'team_anzeigename',
    'ma_chat_termine', 'ma_chat_termin_zusagen', 'ma_chat_umfragen', 'ma_chat_umfrage_stimmen', 'ma_chat_sprachnachrichten', 'ma_chat_status', 'psa_ausgaben', 'nachrichten']) t
  union all select 'gespraech_termine', 'tabellen_alle', 'team_anforderung'
  union all select t, 'tabellen', t from unnest(array[
    -- Dispo-Team
    'dispo_gruppe_nachrichten', 'dispo_gruppe_profil', 'dispo_gruppe_reaktionen', 'dispo_gruppe_vermerke', 'dispo_gruppe_erledigt', 'dispo_chat_angeheftet', 'team_alle_gelesen', 'team_alle_erledigt',
    'team_gruppen_gelesen', 'team_checkin_korrekturen', 'team_checkin_pruefungen', 'team_eingaenge', 'smart_relais', 'ma_checkin_status', 'ma_plan_geoeffnet',
    -- Tagesbericht und Netz
    'tagesbericht_ablaeufe', 'tagesbericht_absagen', 'tagesbericht_anhaenge', 'tagesbericht_auftraege', 'tagesbericht_auftrag_empfang', 'tagesbericht_draht_entscheidungen', 'tagesbericht_einstellungen',
    'tagesbericht_eintraege', 'tagesbericht_erinnerungen', 'tagesbericht_fenster', 'tagesbericht_frist_erledigt', 'tagesbericht_fristen', 'tagesbericht_funktion_abteilungen', 'tagesbericht_funktionen',
    'tagesbericht_gf_punkte', 'tagesbericht_hinweis_angaben', 'tagesbericht_lernentscheide', 'tagesbericht_netz_vorschlaege', 'tagesbericht_personen', 'tagesbericht_rueckgaben', 'tagesbericht_rueckmeldungen',
    'tagesbericht_signale', 'tagesbericht_tage', 'tagesbericht_themen', 'tagesbericht_uebergabe_quittungen', 'tagesbericht_uebergaben', 'tagesbericht_weitergaben', 'tagesbericht_ziel_messpunkte',
    'tagesbericht_ziel_schritte', 'tagesbericht_ziele', 'tagesbericht_zielgespraech_ziele', 'tagesbericht_zielgespraeche', 'tagesbericht_zuordnungen',
    'netz_echt_alles', 'netz_echt_entscheidung', 'netz_eskalation_ketten', 'netz_eskalation_verantwortung', 'netz_funktion_last', 'netz_motor_aktionen', 'netz_motor_einstellungen', 'netz_motor_stufen',
    'netz_motor_vorgaenge', 'netz_pause_fragt', 'netz_profil_verteilung_versionen', 'netz_schritt_steuerung_versionen', 'netz_schritt_teile_erledigt', 'netz_schutz_klassen', 'netz_signal_kanaele',
    'netz_signal_regler', 'netz_signal_schwellen', 'netz_steuerung_versionen', 'netz_verteilung_versionen',
    -- Zwilling (seine Fakten klingeln schon auf « zwilling » und werden beim Lesen geschrieben : nicht hier)
    'zwilling_auftraege', 'zwilling_ablauf_stufe', 'zwilling_autonomie', 'zwilling_bereich_stopp', 'zwilling_frist', 'zwilling_katalog', 'zwilling_kette_woche', 'zwilling_profil_traeger', 'zwilling_profilziel_soll',
    'zwilling_regler_soll', 'zwilling_schutz_regler', 'zwilling_schwelle_zahl', 'zwilling_selbststaendigkeit', 'zwilling_soll', 'zwilling_stufe5', 'zwilling_szenario', 'zwilling_vertretung',
    'zwilling_geprueft', 'zwilling_gespraeche', 'zwilling_entscheidungen', 'zwilling_entscheidung_zweite',
    -- Geld, Kraftstoff, Material
    'kraftstoff_lexoffice_belege', 'geld_lexoffice_einspruch', 'geld_autopilot_vormerkung', 'kraftstoff_anfragen', 'kraftstoff_transaktionen', 'tankbelege', 'kraftstoff_beleg_ablehnung',
    'kraftstoff_beleg_stellvertretend', 'lohn_auszahlungen', 'lohn_freigaben', 'lohn_klaerungsfaelle', 'lohn_abrechnungsstand', 'lohn_stundensaetze', 'lohn_funktionszusaetze', 'material_lohnabzuege',
    'kosten_zuordnungen', 'standardwerte', 'betriebswerte_verlauf',
    -- Projekte, Personal, LN, Verwaltung, System
    'bautagebuch_eintraege', 'projekt_dokumentation', 'arbeitsunfaelle', 'arbzg_ausnahmen', 'vertrag_kontingent_freigaben', 'leistungsnachweise', 'ln_mail_eingang', 'ln_mail_versand', 'ln_mail_einstellungen', 'ln_mail_absender', 'ln_nummer_journal', 'zuweisungen',
    'papierkorb', 'rechte_je_konto', 'v2_baustelle_sicht_1220', 'sicherungen', 'divergenz_marken', 'planungs_faelle',
    'fahrzeuge', 'fahrzeug_zuordnungen']) t
$$;
revoke all on function public.tabellen_klingel_liste() from public, anon, authenticated;

-- tg_argv : 0 = Thema, 1 = Name in der Nachricht.
create or replace function public.tabellen_klingel_melden()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_ohne text[] := array['geaendert_am', 'geaendert_von', 'geprueft_am', 'gemessen_am', 'letzte_am', 'updated_at'];
  v_neu boolean := false; v_merker text := 'josan.klingel_' || tg_argv[1];
begin
  if coalesce(current_setting(v_merker, true), '') = '1' then return null; end if;   -- in dieser Transaktion schon gesagt
  if not public.tabellen_klingel_an() then return null; end if;
  if tg_op = 'INSERT' then select exists (select 1 from neu) into v_neu;
  elsif tg_op = 'DELETE' then select exists (select 1 from alt) into v_neu;
  else select exists (select to_jsonb(n) - v_ohne from neu n except select to_jsonb(o) - v_ohne from alt o) into v_neu;
  end if;
  if not v_neu then return null; end if;
  perform set_config(v_merker, '1', true);
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  begin
    execute 'select realtime.send($1, $2, $3, true)' using jsonb_build_object('t', tg_argv[1]), 'geaendert', tg_argv[0];
  exception when others then null;
  end;
  return null;
end;
$$;
revoke all on function public.tabellen_klingel_melden() from public, anon, authenticated;

create or replace function public.glocke_klingel_melden()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_konto uuid;
begin
  if not public.tabellen_klingel_an() then return null; end if;
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  for v_konto in execute case tg_op
      when 'INSERT' then 'select distinct empfaenger_id from neu where empfaenger_id is not null'
      when 'DELETE' then 'select distinct empfaenger_id from alt where empfaenger_id is not null'
      else $q$select distinct n.empfaenger_id from neu n join alt o on o.id = n.id where n.empfaenger_id is not null
              and (to_jsonb(n) - '{updated_at,push_gesendet_am,push_ergebnis,push_versuche,push_naechster_versuch,push_beansprucht_bis,push_rest}'::text[])
                  is distinct from (to_jsonb(o) - '{updated_at,push_gesendet_am,push_ergebnis,push_versuche,push_naechster_versuch,push_beansprucht_bis,push_rest}'::text[])$q$ end
  loop
    begin
      execute 'select realtime.send($1, $2, $3, true)' using '{}'::jsonb, 'geaendert', 'user:' || v_konto::text;
    exception when others then null;
    end;
  end loop;
  return null;
end;
$$;
revoke all on function public.glocke_klingel_melden() from public, anon, authenticated;

do $$
declare
  z record;
begin
  for z in select * from public.tabellen_klingel_liste() loop
    if not exists (select 1 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = z.tabelle and c.relkind in ('r', 'p')) then continue; end if;
    execute format('drop trigger if exists trg_98_klingel_ein on public.%I', z.tabelle);
    execute format('drop trigger if exists trg_98_klingel_neu on public.%I', z.tabelle);
    execute format('drop trigger if exists trg_98_klingel_weg on public.%I', z.tabelle);
    execute format('create trigger trg_98_klingel_ein after insert on public.%I referencing new table as neu for each statement execute function public.tabellen_klingel_melden(%L, %L)', z.tabelle, z.thema, z.name);
    execute format('create trigger trg_98_klingel_neu after update on public.%I referencing old table as alt new table as neu for each statement execute function public.tabellen_klingel_melden(%L, %L)', z.tabelle, z.thema, z.name);
    execute format('create trigger trg_98_klingel_weg after delete on public.%I referencing old table as alt for each statement execute function public.tabellen_klingel_melden(%L, %L)', z.tabelle, z.thema, z.name);
  end loop;
  drop trigger if exists trg_98_klingel_ein on public.notifications;
  drop trigger if exists trg_98_klingel_neu on public.notifications;
  drop trigger if exists trg_98_klingel_weg on public.notifications;
  create trigger trg_98_klingel_ein after insert on public.notifications referencing new table as neu for each statement execute function public.glocke_klingel_melden();
  create trigger trg_98_klingel_neu after update on public.notifications referencing old table as alt new table as neu for each statement execute function public.glocke_klingel_melden();
  create trigger trg_98_klingel_weg after delete on public.notifications referencing old table as alt for each statement execute function public.glocke_klingel_melden();
end $$;
