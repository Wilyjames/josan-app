-- =============================================================================
-- K1-UMZUG-U3 (31.10.2026) — Deploy-Urteil U3 @ 7a9136ea3, BEFUND 1 (blockiert
-- EIN) : unter read_from.lohn = tables liefen Tabelle und KV auseinander.
-- =============================================================================
-- WARUM. lib/lohnsaetze.js schreibt die Sätze ZUERST je Satz in die Tabelle
-- (lohnsatz_schreiben, CAS je Satz an `alt`) und DANACH die KV-Zeile der Person
-- (kv_zeilen_setzen, CAS je Person). Zwei Felder derselben Person auf zwei
-- Geräten : beide Satz-RPCs gehen durch, die zweite KV-Zeile ist ein Konflikt
-- → die Tabelle trägt beide Änderungen, der KV nur eine (Prod : lese_abw 4).
--
-- WAS. lohnsaetze_zeile_setzen(p_liste, p_aenderungen, p_entfernen) —
-- SÄTZE UND ZEILE IN EINER TRANSAKTION, SECURITY INVOKER :
--   ① lohnsatz_schreiben(p_liste), unverändert (seine Rechte, sein CAS je Satz,
--      geaendert_von). Meldet es satz_geaendert (seit cpu_2110 PT409), wird NUR dieser
--      Schritt zurückgenommen : die Tabelle hinkt dem KV (der KV ist die
--      Wahrheit, CAS je Person unten) ; der Spiegel trg_95 (kvs_lohnsaetze)
--      zieht die geänderten Sätze im selben Statement aus dem KV nach — wie
--      lohnZuerst/tabelleNachziehen heute. Eine ECHTE gleichzeitige Änderung
--      derselben Person scheitert unten am CAS der Zeile ;
--   ② kv_zeilen_setzen('state:lohnsaetze', …) (KERN), CAS je Person ;
--   ③ ist ② nicht ok (konflikt, aus, …) : ALLES zurück, auch ①, Antwort von ②.
--      Damit gilt immer : Tabelle = KV. Die Berechnung (Sätze, Rundung) ist
--      unverändert : dieselben Funktionen, dieselben Werte.
-- Schalter : der des KERNS (read_from["schreib_zeile.lohnsaetze"] = "ein") ;
-- AUS antwortet ② « aus », ① ist zurückgenommen, der Client nimmt den
-- heutigen Weg (lohnZuerst, dann der Blob). Rechte : keine neuen ; wer hier
-- schreibt, muss beide Türen dürfen (wie heute beide Schritte). Keine Daten.
--
-- ROLLBACK :
--   drop function if exists public.lohnsaetze_zeile_setzen(jsonb, jsonb, jsonb);
-- =============================================================================

create or replace function public.lohnsaetze_zeile_setzen(p_liste jsonb, p_aenderungen jsonb, p_entfernen jsonb default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_k   jsonb;
  v_lag boolean := false;
begin
  begin
    if p_liste is not null and jsonb_typeof(p_liste) = 'array' and jsonb_array_length(p_liste) > 0 then
      begin
        perform public.lohnsatz_schreiben(p_liste);
      exception when sqlstate 'PT409' then   -- nur die Kollision (cpu_2110) ; ein echter Serialisierungsfehler geht durch
        v_lag := true;   -- ① die Tabelle hinkt dem KV : der Spiegel zieht unten im selben Statement nach
      end;
    end if;
    v_k := public.kv_zeilen_setzen('state:lohnsaetze', p_aenderungen, p_entfernen);
    if not coalesce((v_k ->> 'ok')::boolean, false) then
      raise exception 'lohnsaetze_zeile_setzen : Zeile nicht geschrieben' using errcode = 'P0U3L';
    end if;
  exception when sqlstate 'P0U3L' then
    return v_k;   -- ③ alles zurück (Sätze und Zeile), die Antwort des KERNS
  end;
  return v_k || jsonb_build_object('saetze', case when v_lag then 'nachgezogen' else 'geschrieben' end);
end;
$$;
revoke all on function public.lohnsaetze_zeile_setzen(jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.lohnsaetze_zeile_setzen(jsonb, jsonb, jsonb) to authenticated, service_role;
comment on function public.lohnsaetze_zeile_setzen(jsonb, jsonb, jsonb) is
  'K1-UMZUG-U3 Befund 1 : Stundensaetze (lohnsatz_schreiben) und Zeile von state:lohnsaetze (kv_zeilen_setzen) in EINER Transaktion ; ist die Zeile kein Erfolg, wird alles zurueckgenommen (Tabelle = KV). INVOKER.';
