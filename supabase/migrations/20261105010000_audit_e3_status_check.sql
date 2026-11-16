-- =============================================================================
-- AUDIT 05.11.2026 · LOT E3 · AUD-BACK-G6-013 — STATUS-/TYP-LISTEN ALS CHECK,
-- NUR WO EIN BANK BEWEIST, DASS DIE APP NUR LISTENWERTE SCHREIBT.
-- =============================================================================
-- ENTSCHEID DES INHABERS (05.11.2026) : « CHECK statuts : OUI, NOT VALID,
--  seulement là où un banc prouve que l'app n'écrit que des valeurs de la
--  liste ; staging puis prod. »
--
-- GEPRÜFT (05.11.2026) : die 29 Spalten aus g6 dq-kandidaten.json, je Spalte
--  der Schreiber (Migrationen, supabase/functions, src) und die Werte heute
--  (nur lesend, Staging und Prod). Zwei Spalten haben NUR Server-Schreiber mit
--  festen Werten :
--   · schichten.ln_status — geschrieben nur von ln_schichten_haken(p, 'X'|'')
--     (20260717350000/360000) und ln_pruefen (20260717300001 : 'X') ; die
--     Spaltenwache (trg_00_spalten_check) lässt keine App-Rolle an die Spalte
--     (« ln_status n'appartient à aucun rôle applicatif »). Werte heute :
--     Staging 2009 × NULL, Prod 546 × NULL → 0 Fehlzeilen.
--   · geo_cache.art — kein Schreiber setzt sie (kvs_geo_cache schreibt key,
--     value, kv_version ; Vorgabe 'geo', 20260912240000) ; der COMMENT nennt
--     geo/route, die drei Spiegel-Domänen heißen geo/geoadr/route. Werte heute :
--     Staging 124 × geo, Prod 57 × geo → 0 Fehlzeilen.
--  Die 27 anderen sind KOPIEN eines Client-Werts ohne geschlossene Liste
--  (generierte Spalten daten->>'status' der *_kv_eintraege, Spiegel und
--  Übernahmen mit coalesce(..., '?')) oder freie Texte (schichten.typ =
--  Baustellenname, mitarbeiter.migration_status, bericht_anlagen.typ = MIME) :
--  ein CHECK ließe dort den Spiegel einer neuen Client-Zeile in
--  kv_spiegel_fehler laufen — eine Zeile, die in der Tabelle fehlt. NICHT
--  hier ; Bericht des Lots E3.
--
-- WAS : zwei CHECK … NOT VALID (bestehende Zeilen ungeprüft, jede neue/
--  geänderte Zeile geprüft). Rejouierbar (Name geprüft).
-- NICHT GEÄNDERT : keine Zeile, kein Schreiber, kein Recht.
-- OPTIONAL danach (0 Fehlzeilen gemessen) :
--   alter table public.schichten validate constraint schichten_ln_status_liste;
--   alter table public.geo_cache validate constraint geo_cache_art_liste;
-- ROLLBACK :
--   alter table public.schichten drop constraint if exists schichten_ln_status_liste;
--   alter table public.geo_cache drop constraint if exists geo_cache_art_liste;
-- Bank : src/__tests__/audit-e3/e3-status-check-pglite.test.js
-- =============================================================================
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'schichten_ln_status_liste'
                   and conrelid = 'public.schichten'::regclass) then
    alter table public.schichten add constraint schichten_ln_status_liste
      check (ln_status is null or ln_status = 'X') not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'geo_cache_art_liste'
                   and conrelid = 'public.geo_cache'::regclass) then
    alter table public.geo_cache add constraint geo_cache_art_liste
      check (art in ('geo', 'geoadr', 'route')) not valid;
  end if;
end $$;
comment on constraint schichten_ln_status_liste on public.schichten is
  'AUD-BACK-G6-013 (05.11.2026) : LN-Haken — NULL (kein LN) oder X (akzeptiert), gesetzt nur von ln_schichten_haken/ln_pruefen.';
comment on constraint geo_cache_art_liste on public.geo_cache is
  'AUD-BACK-G6-013 (05.11.2026) : Art des Rechenergebnisses — geo, geoadr, route (die drei Spiegel-Domänen).';
