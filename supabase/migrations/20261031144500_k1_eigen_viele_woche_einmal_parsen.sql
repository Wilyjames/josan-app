-- =============================================================================
-- K1-FEHLER-EIGEN-VIELE (30.10.2026) — DIE PLANWOCHE WIRD EINMAL GEPARST,
-- NICHT EINMAL JE ZELLE.
-- =============================================================================
-- BEFUND (Prod, Deploy 20:05Z) : `rpc/app_state_eigen_viele_lesen` → 500
-- « canceling statement due to statement timeout » (8 s), 1–2× pro Stunde,
-- je ein Gerät beim Sammellesen der MA-App.
--
-- URSACHE (gemessen, pglite, EXPLAIN ANALYZE ; Bank
-- src/__tests__/w4/k1-eigen-viele-timeout-pglite.test.js) :
--  · app_state_ma_wochen_zellen (20261029180600, letzte Fassung) liest die
--    Wochen über eine Unterabfrage « x » (j = app_state_ma_json(s.value)) und
--    rechnet daraus « montag ». Der Planer klappt die Unterabfrage ein : der
--    Ausdruck « montag » enthält dann app_state_ma_json(s.value) und wird für
--    JEDE AUSGABEZEILE (jede belegte Zelle) neu ausgewertet — zweimal
--    (Prüfung + Wert). Jede Zelle parst also die ganze Woche (Text → jsonb)
--    zweimal : Aufwand ≈ Zellen × Wochengröße, quadratisch in der Woche.
--  · Betroffen : jede MA-Projektion mit « derselbe Block und Tag » —
--    app:stammdaten und state:antraege (alle nahen Wochen, −6 bis +8),
--    state:anwesen, state:psaq, state:ln (die Wochen ihrer Einträge).
--  · Seit EXT-27 H4 (20261030350000) laufen ALLE Parts in EINEM Aufruf und
--    damit in EINEM statement_timeout : vorher hatte jede Part ihr eigenes
--    Budget von 8 s, jetzt teilen sie sich eines. Darum erst jetzt sichtbar,
--    und nur bei vollen Wochen (Abend, Planung gefüllt) bzw. großen Teams.
--
-- DER GRIFF : dieselbe Abfrage, die Wochen in einer MATERIALIZED-CTE — je
-- Woche einmal parsen, einmal « montag » rechnen. Dieselben Zeilen (Menge
-- und Vielfachheit), dieselben Spalten, dieselbe Signatur, dieselben Rechte
-- (create or replace behält Besitzer und GRANTs ; das revoke unten ist das
-- von 20261029180600, wiederholt). Keine Projektion, keine Spec, keine
-- Policy ändert sich. Wiederholbar.
-- Baut auf der letzten Fassung auf (20261029180600 §0 ; Regel #43 §3).
-- =============================================================================
create or replace function public.app_state_ma_wochen_zellen(p_praefix text, p_tags text[], p_id text, p_name text)
returns table (tag text, montag date, bi int, d int, pi int, name text, maid text, funktion text, zweit text, eigen boolean)
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
#variable_conflict use_column
begin
  return query
  with roh as materialized (
         select t, public.app_state_ma_json(s.value) as j
           from unnest(coalesce(p_tags, '{}'::text[])) t
           join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t),
       w as materialized (
         select roh.t, roh.j,
                (case when (roh.j ->> 'monday') ~ '^\d{4}-\d{2}-\d{2}T'
                      then ((roh.j ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date end) as montag
           from roh)
  select w.t, w.montag, z.bi, z.d, z.pi, z.name, z.maid, z.funktion, z.zweit,
         ((p_id is not null and z.maid = p_id)
          or (p_name is not null and public.app_state_ma_namensschluessel(z.name) = p_name))
    from w
   cross join lateral public.app_state_ma_woche_zellen(w.j) z;
end;
$$;
comment on function public.app_state_ma_wochen_zellen(text, text[], text, text) is
  'r35 (20261029180600) : die Zellen der Wochen p_tags mit « eigen ». K1 30.10.2026 (20261031144500) : je Woche EINMAL geparst (materialized), nicht je Zelle — Ursache der statement timeouts von app_state_eigen_viele_lesen.';
revoke all on function public.app_state_ma_wochen_zellen(text, text[], text, text) from public, anon, authenticated;
