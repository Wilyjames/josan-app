-- =============================================================================
-- r363.7.1 (K1-BAU-U3L, 31.10.2026) — Deploy LOW (3) aus dem U3-Review
-- (#43 6543585902, bestätigt R26 #43 6543799098) : EINE Sperrfolge für
-- lohnsaetze_zeile_setzen und die Blob-Schreiber (Deadlock 40P01).
-- =============================================================================
-- WARUM. 20261031173310 sperrte ① die Satz-Zeilen (lohnsatz_schreiben … for
-- update) und ② DANACH die KV-Zeile (kv_zeilen_setzen : app_state … for update).
-- Ein Blob-Schreiber sperrt umgekehrt : erst app_state (update), dann über den
-- Spiegel trg_95 (kvs_lohnsaetze) die Satz-Zeilen. Zwei Sitzungen können sich so
-- gegenseitig warten lassen → 40P01, Postgres bricht eine Seite ab. Erreichbar
-- auch im Rücksprung-Fenster (Server AUS, Client noch bis 5 min EIN) : ① sperrte,
-- bevor ② « aus » sagte.
--
-- WAS. lohnsaetze_zeile_setzen wie 20261031173310, mit ZWEI Schritten davor :
--   ⓪a der Schalter des KERNS (schreib_zeile.lohnsaetze) VOR jeder Sperre : AUS
--       → dieselbe Antwort wie kv_zeilen_setzen (ok false, grund aus), nichts
--       gesperrt, nichts geschrieben — der Client nimmt den Weg von heute ;
--   ⓪b die KV-Zeile state:lohnsaetze `for update` (mit den Rechten des Aufrufers,
--       genau die Sperre, die kv_zeilen_setzen ohnehin nimmt) VOR ① .
-- Damit gilt überall : ERST app_state, DANN die Satz-Zeilen (wie der Blob-
-- Schreiber über trg_95). Alles andere unverändert : ①②③, PT409, Rollback-Regel,
-- SECURITY INVOKER, EXECUTE (authenticated, service_role), keine neuen Rechte,
-- keine Daten. 20261031173310 bleibt unverändert.
--
-- ROLLBACK : den Körper aus 20261031173310 erneut einspielen.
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
  -- ⓪a der Schalter VOR jeder Sperre (Rücksprung-Fenster : Server AUS, Client noch EIN)
  if to_regprocedure('public.schreib_zeile_an(text)') is null or not public.schreib_zeile_an('lohnsaetze') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'lohnsaetze');
  end if;
  -- ⓪b EINE Sperrfolge : erst die KV-Zeile (wie jeder Blob-Schreiber), dann die Sätze
  perform 1 from public.app_state a where a.key = 'state:lohnsaetze' for update;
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
  'K1-UMZUG-U3 Befund 1 : Stundensaetze (lohnsatz_schreiben) und Zeile von state:lohnsaetze (kv_zeilen_setzen) in EINER Transaktion ; ist die Zeile kein Erfolg, wird alles zurueckgenommen (Tabelle = KV). INVOKER. r363.7.1 : Schalter vor jeder Sperre, Sperrfolge app_state vor Saetzen (wie trg_95).';
