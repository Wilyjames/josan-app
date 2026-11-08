-- =============================================================================
-- LOT S2 (03.11.2026) · M3 — steuerfall_antworten : EINE ANTWORT TRÄGT IHREN
-- AUTOR UND SEIN RECHT.
-- =============================================================================
-- BEFUND (Prod + Staging 03.11.2026) : steuerfall_antworten_insert
--  `with check (true)` (20260912220000) — jedes Konto, auch ein Mitarbeiter,
--  konnte eine Antwort UNTER FREMDEM NAMEN (wer / wer_id beliebig) anlegen.
--
-- DAS RECHT, AUS DEM CODE GELESEN : der Client legt eine Antwort NICHT in diese
--  Tabelle, er schreibt sie in den KV `state:steuerfaelle`
--  (src/modules/einsatzsteuerung/repository.js `antworten`, Knopf
--  « Antworten » im Wochenplan, src/legacy/App.jsx) ; die Schreibmatrix führt
--  diesen Schlüssel unter dem Bereich `plan` (app_state_schreibmatrix :
--  grundschluessel 'state:steuerfaelle' → bereich 'plan'), also das Recht
--  `plan.write`. Gelesen wird die Tabelle über einsatzsteuerung.select oder
--  die eigene Zeile (unverändert).
--
-- WAS : with check (wer_id = auth.uid() and authorize('plan.write')).
--  Die einmalige Übernahme aus dem KV (20260912220000, Eigentümer) ist nicht
--  betroffen (sie läuft nicht unter RLS). Heute schreibt kein Client hier :
--  nichts bricht.
--
-- ROLLBACK :
--   drop policy if exists steuerfall_antworten_insert on public.steuerfall_antworten;
--   create policy steuerfall_antworten_insert on public.steuerfall_antworten
--     for insert to authenticated with check (true);
-- Bank : src/__tests__/s2/s2-rechte-pglite.test.js
-- =============================================================================

drop policy if exists steuerfall_antworten_insert on public.steuerfall_antworten;
create policy steuerfall_antworten_insert on public.steuerfall_antworten
  for insert to authenticated
  with check (wer_id = (select auth.uid()) and (select public.authorize('plan.write')));
