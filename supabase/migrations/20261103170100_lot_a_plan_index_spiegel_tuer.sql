-- =============================================================================
-- LOT A « Planung tout en lignes » (03.11.2026) — plan:index : DER SPIEGEL
-- WIRD NACHGEZOGEN, DANN SCHREIBT DER BROWSER DURCH DIE TÜR plan_index_setzen.
-- =============================================================================
-- BEFUND (nur lesend, 03.11. abends) : kvs_plan_index_paritaet() —
--  Prod : kv 11, tabelle 0, fehlt 11, ueberzaehlig 0, fehler_24h 0 ;
--  Staging : kv 12, tabelle 0, fehlt 12. Der Spiegel plan_index ist
--  registriert (kv_spiegel_quellen, 20261031510000) aber AUS
--  (app_config.kv_spiegel["plan_index"] fehlt) ; die Tür plan_index_setzen
--  (CAS je Wochen-Tag, chronologisch, idempotent) ist eingespielt ;
--  read_from["schreib_zeile.plan_index"] fehlt : jeder Browser schreibt die
--  GANZE Liste plan:index mit dem CAS des Schlüssels.
--
-- GELESEN, bevor gewählt wurde :
--  · kv_spiegel_angleichen / kvs_plan_index(alt, neu, …) LÖSCHT Zeilen, die
--    der KV nicht mehr trägt — darum hier NICHT diese Funktion für den
--    Nachzug, sondern ein reines INSERT … ON CONFLICT DO NOTHING.
--  · Der Client (src/lib/umzug/d6Anmelden.js, an der Zeilen-Tür des KERNS)
--    nimmt die Tür bei schreib_zeile.plan_index = ein, wenn er eine Basis
--    gelesen hat ; Tür aus / fehlt : der heutige Weg (Blob).
--
-- WAS :
--  ① Nachzug : je Wochen-Tag von plan:index eine Zeile plan_kv_index
--    (quelle 'plan:index', teil '', eintrag_id = Tag, kv_version = Version
--    des Schlüssels). Vorhandene Zeilen bleiben unberührt ; nichts gelöscht.
--  ② Spiegel an : kv_spiegel["plan_index"] = "an" (trg_95 zieht ab jetzt
--    jede Schreibung nach — Regel des Spiegels, unverändert).
--  ③ Schalter : read_from["schreib_zeile.plan_index"] = "ein".
--  NOTICE : Parität vorher / nachher.
--
-- NICHT GEÄNDERT : plan_index_setzen, kvs_plan_index, Rechte, Policies,
--  app_state (der Wert plan:index bleibt Byte für Byte). Keine Zeile gelöscht.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.plan_index' where key = 'read_from';
--   update public.app_config set value = value - 'plan_index' where key = 'kv_spiegel';
--   (die nachgezogenen Zeilen plan_kv_index bleiben : sie sind der Spiegel
--    des KV, ein Rückbau hieße löschen — nur von Hand)
-- Rejouierbar : ON CONFLICT DO NOTHING, Schalter per `||`.
-- Bank : src/__tests__/lot-a-planung/zwei-planer-pglite.test.js
-- =============================================================================

do $do$
declare
  v_vor  jsonb;
  v_nach jsonb;
  v_n    int := 0;
begin
  v_vor := public.kvs_plan_index_paritaet();
  insert into public.plan_kv_index (quelle, teil, eintrag_id, daten, kv_version, updated_at)
  select 'plan:index', '', s.tag, to_jsonb(s.tag), s.version, now()
    from (select distinct e #>> '{}' as tag, a.version
            from public.app_state a,
                 jsonb_array_elements(case when public.kv_lesbar(a.value, 'liste') then a.value::jsonb else '[]'::jsonb end) e
           where a.key = 'plan:index' and jsonb_typeof(e) = 'string' and (e #>> '{}') <> '') s
  on conflict (quelle, teil, eintrag_id) do nothing;
  get diagnostics v_n = row_count;
  v_nach := public.kvs_plan_index_paritaet();
  raise notice 'LOT A plan:index : vorher %, nachgezogen %, nachher %', v_vor, v_n, v_nach;
end
$do$;

update public.app_config set value = value || '{"plan_index": "an"}' where key = 'kv_spiegel';
update public.app_config set value = value || '{"schreib_zeile.plan_index": "ein"}' where key = 'read_from';
