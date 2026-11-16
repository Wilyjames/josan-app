-- =============================================================================
-- HOTFIX 03.11.2026 (Server-Audit, nur lesend) — state:monatsabschluss : MONATE
-- DES KV FEHLEN IN monatsabschluesse.
-- =============================================================================
-- BEFUND (nur lesend, 03.11.2026) : kvs_monatsabschluss_paritaet() —
--  Staging : kv 2, tabelle 2, fehlt 2, abweichend 0, ueberzaehlig 0 (die zwei
--  Tabellenzeilen sind andere Monate aus der Übernahme L.8, ohne `daten`) ;
--  Prod : kv 0, tabelle 0 (leer, nichts zu tun). Der Spiegel ist an
--  (kv_spiegel.monatsabschluss = an), die fehlenden Monate wurden vor dem
--  Einschalten geschrieben.
--
-- GELESEN, bevor gewählt wurde :
--  · kv_spiegel_angleichen('monatsabschluss', true) ruft die Hülle
--    kvs_monatsabschluss_voll(NULL, Wert, …) : (a) kvs_monatsabschluss mit
--    p_alt NULL LÖSCHT am Ende jede Spiegel-Zeile (daten nicht NULL), deren
--    Monat der KV nicht mehr trägt ; (b) kv4_spiegeln löscht ebenso in
--    monatsabschluss_kv_eintraege. Beides entfernt — darum NICHT diese Tür.
--  · Hier : kvs_monatsabschluss('{}', Wert, Version, Schlüssel). Mit einem
--    LEEREN alten Wert (nicht NULL) liefert kv_aenderungen jeden Monat des KV
--    als neu und KEINEN als « weg », und der Lösch-Schritt « if p_alt is null »
--    läuft nicht : die Monate werden gesetzt bzw. angeglichen (Kanal
--    baustelle, Upsert mit Versions-Wache wie im Spiegel), nichts wird entfernt.
--
-- WAS : nur wenn die Parität fehlt + abweichend > 0 meldet (sonst : nichts —
--  rejouierbar, ohne Wirkung bei Parität 0, also ohne Wirkung in Prod heute).
--  Regel des Spiegels, unverändert : eine Zeile wird nur neu geschrieben, wenn
--  ihr `daten` vom KV abweicht und ihre kv_version nicht neuer ist.
--
-- NICHT GEÄNDERT : keine Funktion, kein Recht, kein app_config,
--  monatsabschluss_kv_eintraege, monatsabschluss_verlauf, app_state. Keine
--  Zeile wird gelöscht (Übernahme-Zeilen ohne daten bleiben).
--
-- ROLLBACK : die gesetzten Monate tragen `daten` und `kv_version` (Spiegel-
--  Zeilen) ; ein Rückbau hieße, Monate zu löschen, die der KV trägt — nur von
--  Hand, nach Entscheid des Inhabers. Die NOTICE nennt vorher/nachher.
-- Bank : src/__tests__/hotfix-0311/lohn-spiegel-angleichen-pglite.test.js
-- =============================================================================

do $do$
declare
  v_vor  jsonb;
  v_nach jsonb;
  v_r    jsonb;
  z      record;
begin
  if to_regprocedure('public.kvs_monatsabschluss(text, text, bigint, text)') is null
     or to_regprocedure('public.kvs_monatsabschluss_paritaet()') is null then
    raise notice 'monatsabschluss angleichen : Spiegel fehlt in dieser Welt, nichts zu tun';
    return;
  end if;
  v_vor := public.kvs_monatsabschluss_paritaet();
  if coalesce((v_vor ->> 'fehlt')::int, 0) + coalesce((v_vor ->> 'abweichend')::int, 0) = 0 then
    raise notice 'monatsabschluss angleichen : Paritaet 0, nichts zu tun (%)', v_vor;
    return;
  end if;
  for z in select a.key, a.value, a.version from public.app_state a
            where a.key = 'state:monatsabschluss' and public.kv_lesbar(a.value, 'objekt') loop
    v_r := public.kvs_monatsabschluss('{}', z.value, z.version, z.key);
    raise notice 'monatsabschluss angleichen : % -> %', z.key, v_r;
  end loop;
  v_nach := public.kvs_monatsabschluss_paritaet();
  raise notice 'monatsabschluss angleichen : vorher % / nachher %', v_vor, v_nach;
end
$do$;
