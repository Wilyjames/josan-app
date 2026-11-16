-- =============================================================================
-- LOT S2 (03.11.2026) — AUFBEWAHRUNG : NACH SECHS MONATEN WIRD GELÖSCHT.
-- =============================================================================
-- Entscheid Inhaber 03.11 : « rétention = PURGE après 6 mois » für event_log,
-- notifications und die internen Sicherungs-Schemata.
--
-- WAS :
--  ① public.s2_aufbewahrung_purgen(p_anwenden boolean default true,
--     p_stichtag timestamptz default now()) — Grenze = p_stichtag - 6 Monate :
--     · event_log : jede Partition, deren OBERE Grenze <= Grenze liegt (alle
--       ihre Zeilen sind älter), wird abgehängt (detach) und gelöscht (drop).
--       Die Partition DEFAULT wird nie gelöscht ; ihre Zeilen mit am < Grenze
--       werden gelöscht.
--     · notifications : created_at < Grenze → delete (notification_gelesen /
--       notification_quittungen folgen per ON DELETE CASCADE).
--     · Tabellen der Schemata s0x_sicherung, sicherung, befaehigung_sicherung,
--       deren NAME ein Datum _JJJJMMTT trägt, das vor der Grenze liegt → drop.
--       Eine Tabelle ohne Datum im Namen wird NIE gelöscht (sie wird gemeldet).
--     p_anwenden = false : nichts wird geschrieben, die Rückgabe nennt, was
--     gelöscht WÜRDE. Rückgabe jsonb ; ein Lauf, der etwas löscht, schreibt
--     eine Journalzeile (nur Namen und Zahlen).
--  ② cron 's2-aufbewahrung' monatlich am 2., 03:23 UTC.
--
-- HEUTE (03.11.2026, Grenze 03.05.2026) LÖSCHT DER ERSTE LAUF NICHTS :
--  · event_log : älteste Zeile Prod 12.09.2026 (Staging 12.09.2026) ; älteste
--    Partition event_log_2026_07 (leer, obere Grenze 01.08.2026) → frühestens
--    am 01.02.2027 gelöscht ; event_log_2026_09 (370 Zeilen) am 01.04.2027.
--  · notifications : älteste Prod 02.10.2026 (Staging 12.09.2026) → ab
--    02.04.2027 (Staging 12.03.2027).
--  · Sicherungen, NAMENTLICH (Stand 03.11.2026), alle vom 26.–29.10.2026 →
--    frühestens ab 26.04.2027 :
--      Prod : sicherung.eventlog_kv_20261029,
--             s0x_sicherung._backup_mitarbeiter_ohne_fiche_20261026,
--             s0x_sicherung._backup_werte_20261026,
--             s0x_sicherung._backup_profiles_link_20261027,
--             s0x_sicherung._backup_profiles_link_20261027_nachtrag,
--             s0x_sicherung._backup_stammdaten_block_20261027,
--             s0x_sicherung._backup_dublette_rbz4cl6_20261027,
--             s0x_sicherung._backup_planbar_alex_20261027,
--             s0x_sicherung._backup_planbar_vor_madok_20261027,
--             s0x_sicherung._backup_fuelreq_sha256_20261028,
--             s0x_sicherung._journal_tankbeleg_sha256_20261028,
--             befaehigung_sicherung.lauf_20261027_161407
--      Staging : sicherung.eventlog_kv_20261029,
--             s0x_sicherung._backup_fuelreq_sha256_20261028,
--             s0x_sicherung._journal_tankbeleg_sha256_20261028,
--             s0x_sicherung._backup_planbar_vor_madok_20261027,
--             s0x_sicherung._backup_profil_prolle_ma_20261027,
--             s0x_sicherung._backup_profiles_link_20261027,
--             s0x_sicherung._backup_conf_20261027,
--             befaehigung_sicherung.lauf_20261027_142551
--  · NICHT ERFASST : public.sicherungen / public.sicherung_tabellen (die
--    Sicherungen der App, sichtbar im Datencenter — keine interne Sicherung).
--
-- eventlog_archiv_marken (5,3 Mio. Einfügungen, 5,26 Mio. Löschungen in Prod)
--  ist KEIN Aufbewahrungs-Thema : der Umschlag kam aus archiv_marken_trg, der
--  jede Tranche neu schrieb ; 20261103120500_perf_eventlog_archiv.sql macht ihn
--  inkrementell (Lot G / Perf, hier nicht berührt). Hier nur : autovacuum
--  dieser Tabelle früher auslösen, damit die toten Zeilen nicht liegen bleiben.
--
-- ROLLBACK : select cron.unschedule('s2-aufbewahrung');
--   drop function if exists public.s2_aufbewahrung_purgen(boolean, timestamptz);
--   alter table public.eventlog_archiv_marken reset (autovacuum_vacuum_scale_factor, autovacuum_vacuum_threshold);
--   (Gelöschtes kommt nicht zurück — gewollt.)
-- Bank : src/__tests__/s2/s2-aufbewahrung-pglite.test.js
-- =============================================================================

create or replace function public.s2_aufbewahrung_purgen(p_anwenden boolean default true,
                                                         p_stichtag timestamptz default now())
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_grenze timestamptz := p_stichtag - interval '6 months';
  r record;
  v_bis timestamptz;
  v_tag date;
  v_n bigint;
  v_partitionen jsonb := '[]';
  v_tabellen jsonb := '[]';
  v_ohne_datum jsonb := '[]';
  v_default bigint := 0;
  v_notif bigint := 0;
  v_aus jsonb;
begin
  -- event_log : ganze Partitionen
  for r in
    select c.oid, c.relname, pg_get_expr(c.relpartbound, c.oid) grenze
      from pg_inherits i join pg_class c on c.oid = i.inhrelid
     where i.inhparent = 'public.event_log'::regclass
     order by c.relname
  loop
    if r.grenze = 'DEFAULT' then
      if p_anwenden then
        execute format('delete from public.%I where am < $1', r.relname) using v_grenze;
        get diagnostics v_default = row_count;
      else
        execute format('select count(*) from public.%I where am < $1', r.relname) into v_default using v_grenze;
      end if;
      continue;
    end if;
    v_bis := (substring(r.grenze from 'TO \(''([^'']+)''\)'))::timestamptz;
    if v_bis is not null and v_bis <= v_grenze then
      execute format('select count(*) from public.%I', r.relname) into v_n;
      v_partitionen := v_partitionen || jsonb_build_object('partition', r.relname, 'bis', v_bis, 'zeilen', v_n);
      if p_anwenden then
        execute format('alter table public.event_log detach partition public.%I', r.relname);
        execute format('drop table public.%I', r.relname);
      end if;
    end if;
  end loop;

  -- notifications
  if p_anwenden then
    delete from public.notifications where created_at < v_grenze;
    get diagnostics v_notif = row_count;
  else
    select count(*) into v_notif from public.notifications where created_at < v_grenze;
  end if;

  -- interne Sicherungen : nur mit Datum im Namen
  for r in
    select n.nspname s, c.relname t, substring(c.relname from '_(20[0-9]{6})(?:_|$)') d
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname in ('s0x_sicherung', 'sicherung', 'befaehigung_sicherung')
       and c.relkind in ('r', 'p') and not c.relispartition
     order by 1, 2
  loop
    if r.d is null then
      v_ohne_datum := v_ohne_datum || to_jsonb(r.s || '.' || r.t);
      continue;
    end if;
    begin
      v_tag := to_date(r.d, 'YYYYMMDD');
    exception when others then
      v_ohne_datum := v_ohne_datum || to_jsonb(r.s || '.' || r.t);
      continue;
    end;
    if v_tag < v_grenze::date then
      v_tabellen := v_tabellen || to_jsonb(r.s || '.' || r.t);
      if p_anwenden then
        execute format('drop table %I.%I', r.s, r.t);
      end if;
    end if;
  end loop;

  v_aus := jsonb_build_object('angewendet', p_anwenden, 'grenze', v_grenze,
    'event_log_partitionen', v_partitionen, 'event_log_default_zeilen', v_default,
    'notifications', v_notif, 'sicherungen', v_tabellen, 'sicherungen_ohne_datum', v_ohne_datum);

  if p_anwenden and (jsonb_array_length(v_partitionen) > 0 or v_default > 0 or v_notif > 0
                     or jsonb_array_length(v_tabellen) > 0) then
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'sicherheit.aufbewahrung', 'system', 'aufbewahrung_purge', 'Server (S2)',
            'Aufbewahrung 6 Monate (Entscheid Inhaber 03.11.2026)', v_aus, false, 's2_aufbewahrung');
  end if;
  return v_aus;
end $$;
revoke all on function public.s2_aufbewahrung_purgen(boolean, timestamptz) from public, anon, authenticated, service_role;

-- ② monatlich ; cron.schedule ersetzt einen Auftrag desselben Namens.
select cron.schedule('s2-aufbewahrung', '23 3 2 * *', 'select public.s2_aufbewahrung_purgen()');

do $s2$
begin
  if to_regclass('public.eventlog_archiv_marken') is not null then
    alter table public.eventlog_archiv_marken
      set (autovacuum_vacuum_scale_factor = 0.02, autovacuum_vacuum_threshold = 1000);
  end if;
end $s2$;
