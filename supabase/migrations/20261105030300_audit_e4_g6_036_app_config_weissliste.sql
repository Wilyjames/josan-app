-- =============================================================================
-- AUDIT 05.11.2026 · LOT E4 · AUD-BACK-G6-036 (Rest) — app_config FÜR
-- NICHT-DISPO-SITZUNGEN NUR NOCH DIE VIER SCHLÜSSEL, DIE DER CLIENT JEDER
-- SITZUNG LIEST.
-- =============================================================================
-- ENTSCHIEDEN : der Inhaber hat am 05.11.2026 JA gesagt (über die Koordination).
-- Vorher Vorschlag supabase/vorschlaege/20261105030300 (bleibt als Verweis). Erst Staging, dann Prod.
--
-- BEFUND (Prod lesend 05.11.2026) : Policy app_config_select = USING (true) für
--  authenticated : jede Sitzung (MA, Konto ohne Profil) liest alle 19 Zeilen,
--  darunter marge_ziel, zuschlaege, arbzg, pausenregeln, kraftstoff_*,
--  ln_eskalation_*, urlaub_uebertrag_verfall, read_from, kv_spiegel.
--
-- WER VERLIERT WAS (genau) :
--  · Sitzungen, für die c15_e22_14_zu() wahr ist — MA-Konten und Konten ohne
--    Dispo-Profil, solange der Schalter e22_14 scharf ist (Staging und Prod :
--    scharf) — verlieren SELECT auf jede app_config-Zeile ausser
--    read_from, kv_spiegel, kollision_spur, schreib_quittung.
--    Heute (Prod) : arbzg, ausfall_bezahlt_mit_zuschlaegen,
--    bewertung_delta_stellungnahme, deadline_bestaetigung_h,
--    erinnerung_stufen_intervall_h, kraftstoff_preis_eur_l,
--    kraftstoff_verbrauch_auto_l100, kraftstoff_verbrauch_bus_l100,
--    ln_eskalation_ablehnungen, ln_eskalation_rolle, marge_ziel, pausenregeln,
--    tankbeleg_erinnerung_tage, urlaub_uebertrag_verfall, zuschlaege,
--    zuverlaessigkeit_start (16) — und jeder künftige Schlüssel.
--  · Dispo-Sitzungen, service_role (Edge konfig/backfill : admin-Client),
--    SECURITY-DEFINER-Funktionen : nichts.
--
-- BEWEIS, DASS DIE APP (MA, iOS = dieselbe Web-App in Capacitor) NICHT DARAN HÄNGT :
--  · Leser von app_config in src/ (grep « from("app_config") ») :
--    src/data/backendFlag.js:62 — .in("key", [read_from, kv_spiegel,
--      kollision_spur, schreib_quittung]) : jede Sitzung, alle vier bleiben ;
--    src/data/backendFlag.js:178 (leseReadFrom, System-Health) und
--    src/data/repositories/planung.js:131 — nur read_from (bleibt) ;
--    src/modules/lohn/repository.js:103, src/modules/fuhrpark/repository.js:1591
--      — Schreiber (upsert, Policy config.write = Dispo) : unverändert.
--  · supabase/functions/konfig, backfill : admin-Client (service_role).
--  · SQL : keine Funktion OHNE security definer liest app_config (Prod
--    pg_proc lesend, 05.11.2026 : 0) — die Server-Urteile in einer
--    MA-Sitzung laufen als Eigentümer.
--
-- WAS : EINE restriktive Policy (sie kann nur nehmen, nie geben) :
--  audit_e4_app_config_weissliste FOR SELECT TO authenticated
--    USING (not public.c15_e22_14_zu() or key in (…vier…)).
-- NICHT GEÄNDERT : app_config_select / app_config_schreiben, die Daten, der Schalter.
-- ROLLBACK : drop policy if exists audit_e4_app_config_weissliste on public.app_config;
-- Bank : src/__tests__/audit-e4/e4-rechte-realtime-pglite.test.js.
-- REJOUABLE : drop policy if exists + create.
--
-- DIE ÜBRIGEN SIEBEN (nicht in dieser Migration, mit Grund) :
--  role_permissions, rechte_katalog : src/lib/rechte.js:60/63 liest sie in
--    JEDER Sitzung (Rechte der Türen) ; schreibrecht_effektiv und
--    dokumente_zeilen_setzen (SECURITY INVOKER) lesen sie in der MA-Sitzung.
--  dokument_typen : ma_gesperrte_funktionen / ma_voraussetzung_offen
--    (SECURITY INVOKER) lesen sie für die MA-Sitzung.
--  fahrzeuge : die MA-Kraftstoff-Anfrage listet die Fahrzeuge
--    (src/modules/kraftstoff/repository.js:2481, 7 Spalten) ; eine Sperre
--    braucht zuerst eine Lese-Tür (Definer, nur diese Spalten).
--  tabellen_klassen : Verzeichnis ohne Fachdaten (Tabelle → Klasse).
--  unterkunft_regeln, fahrgemeinschaft_regeln : Regeltabellen der Umzüge
--    (src/lib/umzug/zeileA.js, u8Domaenen.js) ; die Fachregeln selbst liegen
--    im KV (state:*_regeln, app_state_lesbar).
-- =============================================================================
do $do$
begin
  if to_regprocedure('public.c15_e22_14_zu()') is null then
    -- 05.11 : sans le socle c15 (bancs qui rejouent tout SAUF 20261031160700), on ne pose rien ; le manifeste dit l'absence en prod.
    raise notice 'E4 G6-036 : c15_e22_14_zu() fehlt (20261031160700) — nichts geändert'; return;
  end if;
  drop policy if exists audit_e4_app_config_weissliste on public.app_config;
  create policy audit_e4_app_config_weissliste on public.app_config
    as restrictive for select to authenticated
    using (not public.c15_e22_14_zu()
           or key in ('read_from', 'kv_spiegel', 'kollision_spur', 'schreib_quittung'));
end
$do$;
