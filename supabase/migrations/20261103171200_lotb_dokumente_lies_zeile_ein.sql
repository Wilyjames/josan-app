-- =============================================================================
-- LOT B 03.11.2026 « Dokumente tout en lignes » ③ — LESEN JE ZEILE für
-- state:dokumente : lies_zeile.dokumente = "ein", nur bei Parität 0.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, 03.11. ~21 h UTC, nur lesend) :
--  · read_from : schreib_zeile.dokumente = ein, lies_zeile.dokumente FEHLT
--    (kv_zeilen_lese_paritaet : form_fehlt = 1, keine Form gebaut).
--  · Lese-Probe ohne Schreiben (kv_zeilen_form_bauen + kvl_zusammensetzen gegen
--    den Wert, v6005) : 339 Fiches, 339 Zeilen mit Daten, Abdruck v2 der Zeilen =
--    Abdruck der Form (2:339:4013957483448598044:8778032112986016974),
--    Zusammensetzung = Wert (jsonb gleich) → Lese-Parität 0.
--  · 20261103120910 : die Form folgt einer Fiche in ihrer Grösse (kein Neubau von
--    2,8 Mo je Schreibung) — der Grund, warum 20261103120800 dokumente AUSliess,
--    ist weg (Bank perf-0311 : Form inkrementell ≡ neu gebaut).
--  · Der Client kennt dokumente als Lese-Domäne (src/lib/liesZeile.js,
--    LIES_ZEILE_ZUSATZ) : sGet("state:dokumente") liest dann kv_zeilen_lesen.
--
-- WAS (dieselbe Regel wie 20261103120800, für dokumente ; REJOUABLE) :
--  ① nur wenn kv_zeilen_domaenen dokumente kennt, schreib_zeile_an('dokumente')
--    gilt, « lies_zeile.dokumente » noch NICHT gesetzt ist (ein vom Betrieb
--    gesetztes « aus » bleibt) und kv_zeilen_paritaet('dokumente') = 0 ;
--  ② lies_zeile.dokumente = "ein", dann kv_zeilen_form_rueckfuellen('dokumente') ;
--  ③ kv_zeilen_lese_paritaet('dokumente') : abweichend 0, unlesbar 0, form_fehlt 0
--    — sonst wird der Schalter in DERSELBEN Transaktion wieder entfernt.
--
-- NICHT GEÄNDERT : keine Funktion, keine Policy, kein GRANT, keine Tabelle ;
--  nichts gelöscht. Die Mitarbeiter-Sitzung (Part / e16_01) liest wie heute
--  (kv_zeilen_lesen antwortet « verweigert » → ihr Weg von heute).
--  BEOBACHTEN : die Lese-Tür gibt den Wert als jsonb-Text zurück (Schlüssel-
--  reihenfolge von jsonb) ; der Inhalt ist gleich (Parität), der Text nicht
--  byte-gleich — wie bei ln/chat/fuelreq seit dem 01.11.
-- ROLLBACK (sofort, kein Deploy ; die Browser lesen binnen 5 min wieder den Blob) :
--   update public.app_config set value = value - 'lies_zeile.dokumente' where key = 'read_from';
--   (kv_zeilen_form darf liegen bleiben.)
-- =============================================================================

do $$
declare
  d   text := 'dokumente';
  p   jsonb;
  f   jsonb;
  l   jsonb;
  rf  jsonb;
begin
  if to_regprocedure('public.kv_zeilen_lesen(text[])') is null
     or to_regprocedure('public.kv_zeilen_form_rueckfuellen(text)') is null
     or to_regprocedure('public.kv_zeilen_paritaet(text)') is null then
    raise notice 'lotb_lies_zeile : Lese-Tür (20261101570000) fehlt — nichts geschaltet';
    return;
  end if;
  select c.value into rf from public.app_config c where c.key = 'read_from';
  if rf is null or jsonb_typeof(rf) <> 'object' then
    raise notice 'lotb_lies_zeile : kein read_from — nichts geschaltet';
    return;
  end if;
  if not exists (select 1 from public.kv_zeilen_domaenen x where x.domaene = d) then
    raise notice 'lotb_lies_zeile : % nicht angemeldet — bleibt', d; return;
  end if;
  if rf ? ('lies_zeile.' || d) then
    raise notice 'lotb_lies_zeile : lies_zeile.% schon gesetzt (%) — bleibt', d, rf ->> ('lies_zeile.' || d); return;
  end if;
  if not public.schreib_zeile_an(d) then
    raise notice 'lotb_lies_zeile : schreib_zeile.% AUS — bleibt', d; return;
  end if;
  p := public.kv_zeilen_paritaet(d);
  if coalesce((p ->> 'abweichend')::int, 1) <> 0 or coalesce((p ->> 'fehlen_in_zeilen')::int, 1) <> 0 then
    raise notice 'lotb_lies_zeile : Parität % nicht 0 (%) — bleibt', d, p; return;
  end if;
  update public.app_config set value = value || jsonb_build_object('lies_zeile.' || d, 'ein') where key = 'read_from';
  f := public.kv_zeilen_form_rueckfuellen(d);
  l := public.kv_zeilen_lese_paritaet(d);
  if coalesce((f ->> 'unlesbar')::int, 1) <> 0 or coalesce((l ->> 'abweichend')::int, 1) <> 0
     or coalesce((l ->> 'unlesbar')::int, 1) <> 0 or coalesce((l ->> 'form_fehlt')::int, 1) <> 0 then
    update public.app_config set value = value - ('lies_zeile.' || d) where key = 'read_from';
    raise notice 'lotb_lies_zeile : Lese-Parität % nicht 0 (%, %) — Schalter zurück', d, f, l; return;
  end if;
  raise notice 'lotb_lies_zeile : lies_zeile.% = ein (%)', d, l;
end
$$;
