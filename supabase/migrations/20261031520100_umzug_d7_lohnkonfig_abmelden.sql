-- =============================================================================
-- K1-UMZUG-D7 (31.10.2026, Los U7 = D7, Block 20261031520000–529999) — UMZUG
-- Folge-Migration zu 20261031520000 : state:lohnkonfig wird beim KERN
-- ABGEMELDET (ZEILE → BLOB). Schalter AUS, Verhalten wie heute.
-- =============================================================================
-- WARUM EINE NEUE MIGRATION. 20261031520000 ist mit r363.6 (ext/train-r363.6)
-- ausgeliefert und kann eingespielt sein ; eine eingespielte Migration wird nie
-- geändert (Review R42 A1). 20261031520000 bleibt darum byte-gleich und meldet
-- lohnkonfig weiter an ; diese Migration nimmt die Anmeldung danach zurück.
-- Endzustand = der von 20261031520000 ohne lohnkonfig (Fassung der Linie
-- wip/umzug-u7-kern-faa @ 51268d8556).
--
-- WARUM BLOB. lohnkonfig hat keine Regel über Felder, aber die Werte sind
-- Zahlen/Texte ohne Objekt-Knoten : die Erzeugungsbasis des KERNS v2d (WeakMap
-- der gelesenen Knoten) erkennt sie nie, die Geste ginge ohnehin immer den
-- heutigen Weg → ehrlich als BLOB (CAS des Schlüssels, wie heute). Der Client
-- meldet lohnkonfig seit 51268d8556 nicht mehr an (src/lib/umzug/d7Zeilen.js,
-- D7_BLOB) ; ohne diese Migration hielte ein Server mit 20261031520000 die
-- Domäne noch (Client ≠ Server).
--
-- WAS. Genau EINE Zeile in kv_zeilen_domaenen wird entfernt : domaene
-- 'lohnkonfig' mit los 'D7' UND genau dem Muster und der Spezifikation, die
-- 20261031520000 angemeldet hat. Eine gleichnamige Zeile eines anderen Loses
-- oder mit anderem Muster/Spec bleibt unberührt (Review R16 A4 / R17).
-- Wiederholbar : ist die Zeile schon weg, ändert sich nichts.
--
-- DATEN. kv_zeilen wird NICHT angefasst : füllt der Deploy die Zeilen erst mit
-- kv_zeilen_rueckfuellen (Runbook docs/schalter/umzug-u7.md), gibt es bei AUS
-- keine Zeile für state:lohnkonfig. Steht doch eine da, bleibt sie stehen
-- (nichts gelöscht) und wird als NOTICE gezählt ; app_state ist die Quelle.
-- SCHALTER : app_config.read_from wird nicht angefasst. Ein gesetztes
-- « schreib_zeile.lohnkonfig » wirkt nach der Abmeldung nicht mehr (die Tür
-- antwortet « nicht angemeldet », der Client schreibt wie heute).
-- RECHTE : role_permissions, Policies, Grants, Matrizen : unberührt. Kein
-- neues Objekt, darum im Manifest ein leerer Eintrag.
--
-- ROLLBACK (stellt den Stand nach 20261031520000 wieder her ; nie eine fremde Zeile) :
--   insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
--   values ('lohnkonfig', '^state:lohnkonfig$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7')
--   on conflict (domaene) do nothing;
-- =============================================================================

do $d7lk$
declare
  v_weg int;
  v_zeilen int;
begin
  if to_regclass('public.kv_zeilen_domaenen') is null then
    raise notice 'umzug D7 : kv_zeilen_domaenen fehlt (KERN nicht eingespielt) — nichts abzumelden';
    return;
  end if;

  delete from public.kv_zeilen_domaenen
   where domaene = 'lohnkonfig'
     and los = 'D7'
     and muster = '^state:lohnkonfig$'
     and spec = '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb;
  get diagnostics v_weg = row_count;

  if exists (select 1 from public.kv_zeilen_domaenen where domaene = 'lohnkonfig') then
    raise notice 'umzug D7 : Domäne lohnkonfig gehört einem anderen Los oder weicht ab — unberührt';
  end if;

  if to_regclass('public.kv_zeilen') is not null then
    select count(*) into v_zeilen from public.kv_zeilen where schluessel = 'state:lohnkonfig';
    if v_zeilen > 0 then
      raise notice 'umzug D7 : % Zeile(n) für state:lohnkonfig in kv_zeilen bleiben stehen (nichts gelöscht)', v_zeilen;
    end if;
  end if;

  raise notice 'umzug D7 : lohnkonfig abgemeldet : %', v_weg;
end;
$d7lk$;
