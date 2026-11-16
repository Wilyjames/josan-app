-- =============================================================================
-- KOLLISION 03.11.2026 — AUFRÄUMEN : INDEX DER FACH-FREMDSCHLÜSSEL, ZWEI
-- DOPPELTE INDEX WEG. Entscheidung des Koordinators (03.11.).
-- =============================================================================
-- BEFUND (Prod, 03.11., lesend : pg_constraint / pg_index / information_schema) :
--  ① Fremdschlüssel OHNE Index (erste Spalte) auf den Fachtabellen :
--      schicht_bestaetigungen.woche_id                      (415 Zeilen)
--      planungs_faelle.woche_id / .mitarbeiter_id / .presence_id
--      zuweisungen.fahrzeug_id
--      kraftstoff_anfragen.fahrzeug_id / .verbucht_bs_id / .datei_id
--      material_rueckgaben.baustelle_id / .bewegung_id / .mitarbeiter_id
--      kosten_positionen.mitarbeiter_id / .datei_id / .ma_dokument_id / .psa_bestellung_id
--      fahrgemeinschaften, fahrgemeinschaft_fahrten, fahrgemeinschaft_vorschlaege :
--        .baustelle_id / .fahrzeug_id
--    Jeder DELETE/UPDATE der Zieltabelle (plan_wochen, mitarbeiter, baustellen,
--    fahrzeuge, dateien …) liest sonst die ganze Tabelle. Bewusst NICHT
--    indiziert : die Audit-Spalten (created_by, erstellt_von, geloescht_von,
--    entschieden_von, bearbeiter_id, geaendert_von, whatsapp_validiert_von).
--    Schon indiziert (nicht angefasst) : u. a. kraftstoff_anfragen.schicht_id,
--    .mitarbeiter_id, material_rueckgaben.material_id, kosten_positionen.baustelle_id.
--  ② Doppelte Index (gleiche Spalten, gleiche Spaltenfolge, B-Baum, ohne
--    Prädikat/Ausdruck, gleiche Kollation und Operatorklasse) :
--      buero_konditionen_ma_idx (mitarbeiter_ref, gueltig_ab DESC)
--        = unique buero_konditionen_eindeutig (mitarbeiter_ref, gueltig_ab)
--      notation_regeln_aktuell_idx (schluessel, gueltig_ab DESC)
--        = unique notation_regel_einmal (schluessel, gueltig_ab)
--    Einziger Unterschied : gueltig_ab DESC. Ein B-Baum wird rückwärts
--    gelesen : « where erste = x order by gueltig_ab desc » bedient der
--    eindeutige Index genauso (DESC NULLS FIRST = rückwärts ASC NULLS LAST).
--    Kein Leseweg im Dépôt ordnet gemischt ohne Gleichheit auf der ersten Spalte.
--  ③ NICHT angefasst, nur notiert :
--    · Funktionen ohne Aufrufer : eventlog_kv_nachziehen,
--      stellungnahme_verursacher_bewertung — bleiben.
--    · kv_zeilen Domäne material : 79 Zeilen gegen 51 KV-Einträge (Parität) ;
--      die 28 Zeilen der Teile, die 20261031560200 aus der Spezifikation
--      genommen hat (inventar 25, bewegungen 2, baustellenQr 1), sind
--      abgeleitete Kopien. Sie bleiben (keine Löschung). « Ausser Parität »
--      markieren geht nicht : kv_zeilen hat kein solches Feld, und
--      kv_zeilen_paritaet zählt alle Zeilen der Domäne ; beides gehört dem
--      KERN (U1), nicht diesem Aufräumen. Nur Notiz.
--
-- WAS : ① create index if not exists, NUR wenn Tabelle UND Spalte existieren
--   (information_schema) ; ② drop index if exists, NUR wenn der behaltene
--   eindeutige Index noch dieselben Spalten in derselben Folge trägt.
-- Keine Daten geändert, keine Policy, kein GRANT, keine Funktion.
-- REJOUABLE : if not exists / if exists, Prüfungen vor jedem Schritt.
-- ROLLBACK :
--   drop index if exists public.<tabelle>_<spalte>_fk_idx;   (je Zeile von ①)
--   create index if not exists buero_konditionen_ma_idx on public.buero_konditionen (mitarbeiter_ref, gueltig_ab desc);
--   create index if not exists notation_regeln_aktuell_idx on public.notation_regeln (schluessel, gueltig_ab desc);
-- =============================================================================

-- ① Index der Fach-Fremdschlüssel.
do $$
declare
  r record;
  v_name text;
begin
  for r in
    select * from (values
      ('schicht_bestaetigungen', 'woche_id'),
      ('planungs_faelle', 'woche_id'),
      ('planungs_faelle', 'mitarbeiter_id'),
      ('planungs_faelle', 'presence_id'),
      ('zuweisungen', 'fahrzeug_id'),
      ('kraftstoff_anfragen', 'fahrzeug_id'),
      ('kraftstoff_anfragen', 'verbucht_bs_id'),
      ('kraftstoff_anfragen', 'datei_id'),
      ('material_rueckgaben', 'baustelle_id'),
      ('material_rueckgaben', 'bewegung_id'),
      ('material_rueckgaben', 'mitarbeiter_id'),
      ('kosten_positionen', 'mitarbeiter_id'),
      ('kosten_positionen', 'datei_id'),
      ('kosten_positionen', 'ma_dokument_id'),
      ('kosten_positionen', 'psa_bestellung_id'),
      ('fahrgemeinschaften', 'baustelle_id'),
      ('fahrgemeinschaften', 'fahrzeug_id'),
      ('fahrgemeinschaft_fahrten', 'baustelle_id'),
      ('fahrgemeinschaft_fahrten', 'fahrzeug_id'),
      ('fahrgemeinschaft_vorschlaege', 'baustelle_id'),
      ('fahrgemeinschaft_vorschlaege', 'fahrzeug_id')
    ) as t(tab, col)
  loop
    if not exists (select 1 from information_schema.columns c
                    where c.table_schema = 'public' and c.table_name = r.tab and c.column_name = r.col) then
      raise notice 'aufraeumen_indizes : public.%.% fehlt — kein Index', r.tab, r.col;
      continue;
    end if;
    -- schon ein Index mit dieser Spalte an erster Stelle : nichts zu tun
    if exists (select 1 from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
                where i.indrelid = format('public.%I', r.tab)::regclass and a.attname = r.col) then
      continue;
    end if;
    v_name := r.tab || '_' || r.col || '_fk_idx';
    execute format('create index if not exists %I on public.%I (%I)', v_name, r.tab, r.col);
  end loop;
end $$;

-- ② Doppelte Index, nur wenn der eindeutige Zwilling dieselben Spalten in derselben Folge hat.
do $$
declare
  r record;
  v_bleibt text[];
  v_weg    text[];
begin
  for r in
    select * from (values
      ('buero_konditionen', 'buero_konditionen_ma_idx', 'buero_konditionen_eindeutig'),
      ('notation_regeln', 'notation_regeln_aktuell_idx', 'notation_regel_einmal')
    ) as t(tab, weg, bleibt)
  loop
    if to_regclass(format('public.%I', r.weg)) is null then continue; end if;   -- schon weg
    if to_regclass(format('public.%I', r.bleibt)) is null then
      raise notice 'aufraeumen_indizes : % fehlt — % bleibt', r.bleibt, r.weg;
      continue;
    end if;
    select array_agg(a.attname order by k.o) into v_bleibt
      from pg_index i, unnest(i.indkey::int2[]) with ordinality k(n, o)
      join pg_attribute a on a.attnum = k.n
     where i.indexrelid = format('public.%I', r.bleibt)::regclass and a.attrelid = i.indrelid
       and i.indisunique and i.indpred is null and i.indexprs is null;
    select array_agg(a.attname order by k.o) into v_weg
      from pg_index i, unnest(i.indkey::int2[]) with ordinality k(n, o)
      join pg_attribute a on a.attnum = k.n
     where i.indexrelid = format('public.%I', r.weg)::regclass and a.attrelid = i.indrelid
       and i.indpred is null and i.indexprs is null;
    if v_bleibt is null or v_weg is null or v_bleibt is distinct from v_weg then
      raise notice 'aufraeumen_indizes : % ≠ % (Spalten %, %) — bleibt', r.weg, r.bleibt, v_weg, v_bleibt;
      continue;
    end if;
    execute format('drop index if exists public.%I', r.weg);
  end loop;
end $$;
