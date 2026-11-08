-- =============================================================================
-- KOLLISION 03.11.2026 — LESEN JE ZEILE für state:conf2 (bestaetigungen) :
-- lies_zeile.bestaetigungen = "ein", nur bei Parität 0. dokumente, notifv2 und
-- praesenz : bewusst NICHT (Kosten gemessen, siehe BEFUND ③).
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup + Staging sbiwnyrmfroabvnbjslj, 03.11., nur lesend) :
--  ① read_from : schreib_zeile.dokumente / .bestaetigungen / .notifv2 / .praesenz = "ein",
--    lies_zeile.* nur für ln, chat, fuelwk, fuelreq, tankbelegzuordnung.
--    kv_zeilen_paritaet : dokumente 285/285 gleich (Staging 143/143), bestaetigungen
--    125/125 (95/95), notifv2 14/14 (2309/2309), praesenz 2/2 (10/10) — abweichend 0,
--    fehlen_in_zeilen 0. Lese-Probe ohne Schreiben (kv_zeilen_form_bauen +
--    kvl_zusammensetzen gegen den Wert) : je Schlüssel Abdruck und Wert gleich.
--  ② Geschrieben wird schon je Zeile : dokumente_zeilen_setzen / kv_zeilen_setzen prüfen
--    den CAS je Fiche/Eintrag über `alt` und verlangen KEINE Version des Schlüssels.
--    Bank src/__tests__/kollision-0311/ : zwei Geräte, zwei verschiedene Fiches
--    (dokumente) bzw. Einträge (conf2), A mit veralteter Version → 0 Kollision, 0
--    Verlust — MIT UND OHNE lies_zeile. Der Lese-Schalter ändert an den Kollisionen
--    nichts ; sie entstehen dort, wo der Client die Tür NICHT nimmt (Wert ohne
--    gelesene Basis → dokument_setzen/set mit der Version des Schlüssels ; Rejeu einer
--    Warteschlange ohne Zeilen-Basis → dokumenteNachspielen) — Bank-Fall « Rest ».
--  ③ Kosten (PGlite, gemessen) : der Auslöser trg_96_kv_zeilen_form baut bei JEDER
--    Schreibung die Form neu (kvl_form setzt den ganzen Wert zusammen und vergleicht) :
--      dokumente 2,3 Mo / 280 Fiches : 560–630 ms je Schreibung (Fiche schreiben
--        195–318 ms → 664–767 ms), kv_zeilen_lesen 124–197 ms statt 10–50 ms ;
--      notifv2-Liste 300 Ko / 900 : 554 ms ; 770 Ko / 2300 (Staging-Grösse) : 1111 ms ;
--      conf2-Objekt 115 Ko / 125 Einträge : 45 ms.
--    dokumente (dokument_setzen heute schon 925 ms im Mittel) und notifv2 würden
--    langsamer, ohne eine Kollision weniger. praesenz liest schon aus seiner Tabelle
--    (kvs:praesenz = tables, plan_praesenz), flüchtige Pastille — ohne Gewinn.
--    Der Client (src/lib/liesZeile.js) kennt dokumente und bestaetigungen als
--    Lese-Domänen : dokumente ist mit EINER Zeile umlegbar, sobald die Form billig ist
--    (kvl_form / kvl_zusammensetzen für Listen — Los kv_tabellen/lese_form).
--
-- WAS (je Domäne d dieser Migration, heute nur bestaetigungen ; REJOUABLE) :
--  ① nur wenn kv_zeilen_domaenen d kennt, schreib_zeile_an(d) gilt, read_from
--    « lies_zeile.<d> » noch NICHT gesetzt ist (ein vom Betrieb gesetztes « aus »
--    bleibt) und kv_zeilen_paritaet(d) = 0 Abweichung, 0 fehlend, keine Zeile ohne
--    KV-Eintrag (zeilen = gleich) ;
--  ② lies_zeile.<d> = "ein", dann kv_zeilen_form_rueckfuellen(d) ;
--  ③ kv_zeilen_lese_paritaet(d) : abweichend = 0, unlesbar = 0, form_fehlt = 0 —
--    sonst wird der Schalter in DERSELBEN Transaktion wieder entfernt (die Form darf
--    liegen bleiben, sie schadet nicht ; die Tür liest dann den Blob).
--  Alles andere bleibt : keine Funktion, keine Policy, kein GRANT, keine Tabelle ;
--  nichts wird gelöscht. Die Garde trg_15y_conf2_vorbei urteilt weiter über jede
--  Schreibung : kv_zeilen_setzen schreibt app_state mit den Rechten des Aufrufers
--  (SECURITY INVOKER) ; der Mitarbeiter wird auf dem Weg je Zeile mit dem Wortlaut
--  « Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung. »
--  abgewiesen, keine Zeile gebucht (Bank ④).
--
-- ROLLBACK (sofort, kein Deploy ; die Browser lesen binnen 5 min wieder wie vorher,
-- state:conf2 über kv_tabellen wie heute) :
--   update public.app_config set value = value - 'lies_zeile.bestaetigungen' where key = 'read_from';
--   (kv_zeilen_form darf liegen bleiben.)
-- =============================================================================

do $$
declare
  d   text;
  p   jsonb;
  f   jsonb;
  l   jsonb;
  rf  jsonb;
begin
  if to_regprocedure('public.kv_zeilen_lesen(text[])') is null
     or to_regprocedure('public.kv_zeilen_form_rueckfuellen(text)') is null
     or to_regprocedure('public.kv_zeilen_paritaet(text)') is null then
    raise notice 'kollision_lies_zeile : Lese-Tür (20261101570000) fehlt — nichts geschaltet';
    return;
  end if;
  select c.value into rf from public.app_config c where c.key = 'read_from';
  if rf is null or jsonb_typeof(rf) <> 'object' then
    raise notice 'kollision_lies_zeile : kein read_from — nichts geschaltet';
    return;
  end if;
  foreach d in array array['bestaetigungen'] loop
    if not exists (select 1 from public.kv_zeilen_domaenen x where x.domaene = d) then
      raise notice 'kollision_lies_zeile : % nicht angemeldet — bleibt', d; continue;
    end if;
    select c.value into rf from public.app_config c where c.key = 'read_from';
    if rf ? ('lies_zeile.' || d) then
      raise notice 'kollision_lies_zeile : lies_zeile.% schon gesetzt (%) — bleibt', d, rf ->> ('lies_zeile.' || d); continue;
    end if;
    if not public.schreib_zeile_an(d) then
      raise notice 'kollision_lies_zeile : schreib_zeile.% AUS — bleibt', d; continue;
    end if;
    p := public.kv_zeilen_paritaet(d);
    if coalesce((p ->> 'abweichend')::int, 1) <> 0 or coalesce((p ->> 'fehlen_in_zeilen')::int, 1) <> 0
       or (p ->> 'zeilen')::int is distinct from (p ->> 'gleich')::int then
      raise notice 'kollision_lies_zeile : Parität % nicht 0 (%) — bleibt', d, p; continue;
    end if;
    update public.app_config set value = value || jsonb_build_object('lies_zeile.' || d, 'ein') where key = 'read_from';
    f := public.kv_zeilen_form_rueckfuellen(d);
    l := public.kv_zeilen_lese_paritaet(d);
    if coalesce((f ->> 'unlesbar')::int, 1) <> 0 or coalesce((l ->> 'abweichend')::int, 1) <> 0
       or coalesce((l ->> 'unlesbar')::int, 1) <> 0 or coalesce((l ->> 'form_fehlt')::int, 1) <> 0 then
      update public.app_config set value = value - ('lies_zeile.' || d) where key = 'read_from';
      raise notice 'kollision_lies_zeile : Lese-Parität % nicht 0 (%, %) — Schalter zurück', d, f, l; continue;
    end if;
    raise notice 'kollision_lies_zeile : lies_zeile.% = ein (%)', d, l;
  end loop;
end
$$;
