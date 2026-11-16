-- =============================================================================
-- HOTFIX 03.11.2026 (Server-Audit, nur lesend) — state:lohnsaetze : DREI SÄTZE
-- DES KV FEHLEN IN lohn_stundensaetze.
-- =============================================================================
-- BEFUND (Prod, nur lesend, 03.11.2026) : kvs_lohnsaetze_paritaet() = kv 398,
--  tabelle 395, fehlt 3, abweichend 0, ueberzaehlig 0, kv_spiegel_fehler leer.
--  Die drei : art = funktionssatz, EINE Person (250 BAE, 300 SAS, 275 MO LF),
--  KV-Stand vom 30.10. read_from.lohn = tables : die Lohn-Ansicht liest
--  lohn_stundensaetze — die drei Sätze sind dort UNSICHTBAR.
--
-- GELESEN, bevor gewählt wurde :
--  · kv_spiegel_angleichen('lohnsaetze', true) ruft die Hülle der Registry,
--    kvs_lohnsaetze_voll(NULL, Wert, …) : (a) kvs_lohnsaetze — mit p_alt NULL
--    entfernt sie NIE einen Satz (Abschnitt ② nur « if v_alt is not null ») ;
--    (b) kv4_spiegeln('lohnsaetze', 'lohnsatz_kv_eintraege', …) — mit p_alt
--    NULL LÖSCHT sie in lohnsatz_kv_eintraege jede Zeile, die der KV nicht
--    mehr trägt (« aligner toute la clé », 20261027010000).
--  · Darum NICHT die Hülle : hier läuft NUR kvs_lohnsaetze(NULL, Wert, Version,
--    Schlüssel) — sie setzt, was fehlt oder abweicht (KV gewinnt, wie
--    lohnAbgleichen), und entfernt nichts. Ohne Sitzung (Migration :
--    auth.uid() NULL) bleibt geaendert_von wie es ist (coalesce, 20261031560100).
--
-- WAS : nur wenn die Parität fehlt + abweichend > 0 meldet (sonst : nichts,
--  kein Satz wird angefasst — rejouierbar, ohne Wirkung bei Parität 0).
--
-- NICHT GEÄNDERT : keine Funktion, kein Recht, kein app_config (read_from,
--  kv_spiegel), lohnsatz_kv_eintraege, app_state. Kein Satz wird gelöscht
--  (ueberzaehlig bleibt, was es war).
--
-- ROLLBACK : die gesetzten Sätze tragen source_key 'state:lohnsaetze|loehne|…'
--  und gueltig_ab 1970-01-01 wie jeder Spiegel-Satz ; die NOTICE dieser
--  Migration nennt die Parität vorher/nachher. Ein Rückbau hieße, Sätze zu
--  löschen, die der KV trägt — nur von Hand, nach Entscheid des Inhabers.
-- Bank : src/__tests__/hotfix-0311/lohn-spiegel-angleichen-pglite.test.js
-- =============================================================================

do $do$
declare
  v_vor  jsonb;
  v_nach jsonb;
  v_r    jsonb;
  z      record;
begin
  if to_regprocedure('public.kvs_lohnsaetze(text, text, bigint, text)') is null
     or to_regprocedure('public.kvs_lohnsaetze_paritaet()') is null then
    raise notice 'lohnsaetze angleichen : Spiegel fehlt in dieser Welt, nichts zu tun';
    return;
  end if;
  v_vor := public.kvs_lohnsaetze_paritaet();
  if coalesce((v_vor ->> 'fehlt')::int, 0) + coalesce((v_vor ->> 'abweichend')::int, 0)
     + coalesce((v_vor ->> 'zusaetze_fehlt')::int, 0) + coalesce((v_vor ->> 'zusaetze_abweichend')::int, 0) = 0 then
    raise notice 'lohnsaetze angleichen : Paritaet 0, nichts zu tun (%)', v_vor;
    return;
  end if;
  for z in select a.key, a.value, a.version from public.app_state a
            where a.key = 'state:lohnsaetze' and public.kv_lesbar(a.value, 'objekt') loop
    v_r := public.kvs_lohnsaetze(null, z.value, z.version, z.key);
    raise notice 'lohnsaetze angleichen : % -> %', z.key, v_r;
  end loop;
  v_nach := public.kvs_lohnsaetze_paritaet();
  raise notice 'lohnsaetze angleichen : vorher % / nachher %', v_vor, v_nach;
end
$do$;
