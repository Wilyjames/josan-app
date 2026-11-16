-- =============================================================================
-- AUDIT 05.11.2026 · LOT E4 · AUD-BACK-G6-020 — app_state_datei_meta : ERST DIE
-- SCHLÜSSEL ÜBER DEN INDEX, DANN DIE RLS UND DER KOPF NUR AUF DIESEN ZEILEN.
-- =============================================================================
-- BEFUND (Recensement 05.11., Prod lesend) : 1 085 / 1 007 / 1 055 ms schon für
--  EINE Pièce (Staging 2,0 s). Plan = Seq Scan auf app_state : die Policy
--  app_state_lesen (app_state_lesbar(key), nicht leakproof) läuft auf ALLEN
--  ~389 Zeilen, BEVOR `key = any(...)` filtert (9 300 Buffers) ; dieselbe
--  Lesung einer Zeile über den Primärschlüssel = 18 ms. 20261104030300 hatte
--  nur das Parsen des base64 entfernt.
--
-- WAS : plpgsql statt sql (nicht mehr inline) — dieselbe Liste wie bisher
--  (die ersten 200 übergebenen Schlüssel, davon die file:%, ohne Doppel)
--  wird VORHER gerechnet ; je Schlüssel EINE Lesung `s.key = v_k`
--  (Gleichheit auf dem Primärschlüssel = Index Scan, die Policy urteilt
--  nur über diese eine Zeile) ; der Kopf (audit_g6_datei_kopf) wie bisher.
--
-- NICHT GEÄNDERT : Signatur, Rückgabe (key, name, typ, groesse, sha256),
--  SECURITY INVOKER (die RLS von app_state entscheidet weiter, wie ein GET),
--  Rechte (authenticated, service_role ; nicht anon), Client
--  (src/supabase.js). Keine Policy, keine Tabelle, keine Daten.
--
-- ROLLBACK : die Fassung aus 20261104030300_audit_g6_datei_meta_ohne_base64.sql
--  (create or replace function public.app_state_datei_meta … language sql)
--  erneut einspielen — Signatur und Rückgabe sind gleich.
-- REJOUABLE : create or replace.
-- Bank : src/__tests__/audit-e4/e4-datei-meta-index-pglite.test.js
-- =============================================================================

create or replace function public.app_state_datei_meta(p_keys text[])
returns table (key text, name text, typ text, groesse bigint, sha256 text)
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_keys text[];
  v_k    text;
begin
  -- dieselbe Auswahl wie bisher : die ersten 200 übergebenen, davon file:%, ohne Doppel
  v_keys := array(select distinct k
                    from unnest((coalesce(p_keys, '{}'::text[]))[1:200]) k
                   where k like 'file:%');
  foreach v_k in array v_keys loop
    return query
      select s.key, j.wert ->> 'name', j.wert ->> 'type', j.laenge, j.wert ->> 'sha256'
        from public.app_state s
       cross join lateral public.audit_g6_datei_kopf(s.value) j
       where s.key = v_k
         and s.value is not null
         and jsonb_typeof(j.wert) = 'object';
  end loop;
end
$$;

comment on function public.app_state_datei_meta(text[]) is
  'EXT-32 (28.10.2026, audit P08) : métadonnées des pièces file:% (name, type, longueur, sha256) sans les octets. '
  'SECURITY INVOKER : la RLS de app_state (app_state_lesbar) décide, comme pour un GET. 200 clés au plus. '
  'AUD-BACK-G6-020 (04.11.2026) : data est découpé (octets) avant le parsing jsonb. '
  'LOT E4 (05.11.2026) : une lecture par clé sur la clé primaire — la policy ne juge que les lignes demandées.';
revoke all on function public.app_state_datei_meta(text[]) from public, anon;
grant execute on function public.app_state_datei_meta(text[]) to authenticated, service_role;
