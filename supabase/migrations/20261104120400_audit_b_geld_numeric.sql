-- =============================================================================
-- AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-014 — BETRÄGE ALS numeric OHNE
-- PRÄZISION.
-- =============================================================================
-- BEFUND (g6) : kosten_positionen.betrag, kraftstoff_wochen.preis_eur_l,
--  material_inventar.preis, material_katalog.preis, schulungen.kosten,
--  sonstige_antraege.betrag sind `numeric` ohne (p,s).
-- GEMESSEN vor der Wahl (04.11.2026, Prod und Staging nur lesend) :
--  · keine Sicht hängt an einer dieser Spalten (pg_depend/pg_rewrite : 0) —
--    ALTER TYPE bricht nichts ;
--  · KEIN Wert ändert sich : Zeilen mit mehr Stellen als das Ziel = 0
--    (Prod : kosten_positionen 0 Zeilen, kraftstoff_wochen 1, material_inventar
--    25, material_katalog 1, schulungen 0, sonstige_antraege 0 ; Staging : 0/1/36/1/0/0),
--    also sind die Rundungen identisch ; negative Werte : 0.
--
-- WAS : numeric(12,2) für die Beträge, numeric(8,3) für den Literpreis — je
--  Spalte NUR, wenn sie noch `numeric` ohne Präzision ist UND kein Wert sich
--  durch die Rundung ändern würde (sonst NOTICE, Spalte bleibt) : rejouierbar,
--  und eine Welt mit feineren Werten verliert keinen Cent.
--
-- NICHT GEÄNDERT : kein CHECK (>= 0) — sonstige_antraege.betrag
--  (Abzüge/Erstattungen) und kosten_positionen.betrag (Gutschriften) können
--  fachlich negativ sein, und ein CHECK liesse die Spiegel aus dem KV
--  scheitern ; VORSCHLAG im Bericht. Keine Funktion, kein Recht, keine Policy.
--
-- ROLLBACK : je Spalte  alter table public.<t> alter column <c> type numeric;
-- Bank : src/__tests__/audit-b/b-geld-numeric-pglite.test.js
-- =============================================================================
do $do$
declare
  r      record;
  v_typ  text;
  v_mehr boolean;
begin
  for r in select * from (values
      ('kosten_positionen', 'betrag', 12, 2),
      ('kraftstoff_wochen', 'preis_eur_l', 8, 3),
      ('material_inventar', 'preis', 12, 2),
      ('material_katalog', 'preis', 12, 2),
      ('schulungen', 'kosten', 12, 2),
      ('sonstige_antraege', 'betrag', 12, 2)) v(t, c, p, s)
  loop
    if to_regclass('public.' || r.t) is null then
      raise notice 'AUD-BACK-G6-014 : Tabelle % fehlt', r.t; continue;
    end if;
    select format_type(a.atttypid, a.atttypmod) into v_typ
      from pg_attribute a where a.attrelid = ('public.' || r.t)::regclass and a.attname = r.c and not a.attisdropped;
    if v_typ is distinct from 'numeric' then
      raise notice 'AUD-BACK-G6-014 : %.% ist % — bleibt', r.t, r.c, coalesce(v_typ, 'fehlt'); continue;
    end if;
    execute format('select exists (select 1 from public.%I where %I is not null and (%I <> round(%I, %s) or abs(%I) >= 10 ^ (%s - %s)))',
                   r.t, r.c, r.c, r.c, r.s, r.c, r.p, r.s) into v_mehr;
    if v_mehr then
      raise notice 'AUD-BACK-G6-014 : %.% trägt Werte, die numeric(%,%) ändern würde — bleibt numeric', r.t, r.c, r.p, r.s; continue;
    end if;
    execute format('alter table public.%I alter column %I type numeric(%s,%s)', r.t, r.c, r.p, r.s);
  end loop;
end
$do$;
