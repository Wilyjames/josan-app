-- Rückweg zu 20261224016800. ZUERST alle Dateien zurückholen :
--   node scripts/w4-storage/auslagern.mjs --ref <ref> --zurueck --ja
-- Liegt noch ein Verweis in app_state, bricht diese Datei ab und ändert nichts.
do $$
begin
  if exists (select 1 from public.kv_dateien_stand where ausgelagert_am is not null) then
    raise exception 'Es sind noch Dateien ausgelagert : zuerst scripts/w4-storage/auslagern.mjs --zurueck --ja';
  end if;
  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists kv_dateien_ausgelagert_einfuegen on storage.objects';
    execute 'drop policy if exists kv_dateien_ausgelagert_aendern on storage.objects';
  end if;
end $$;
drop function if exists public.kv_datei_auslagern(text, text);
drop function if exists public.kv_datei_zurueckholen(text, text);
drop function if exists public.kv_datei_ausgelagert(text);
-- Bleiben, ohne Verweis wirkungslos : kv_datei_ist_verweis, die Spalte ausgelagert_am und
-- die Zweige in kv_dateien_stand_folgen, audit_g6_datei_kopf, tankbeleg_doppel_sha.
