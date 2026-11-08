-- =============================================================================
-- supabase/nur-staging/20261104030800_be_schluss_photo_aufbewahrung.sql
-- AUDIT 04.11.2026 · AUD-BACK-G6-031 — DIE PHOTO A DER TABELLEN LIEGT OHNE
-- AUFBEWAHRUNGSFRIST AUF DEM STAGING. NUR STAGING (wie 20260924150000).
-- =============================================================================
-- BEFUND (Staging, nur lesend) : be_schluss_photo_kopie trägt 205 Tabellen
--  (3 MB, Photo A vom 24.09, Kopien echter Personendaten), be_schluss_photo 5
--  Objekte. s2_aufbewahrung_purgen (LOT S2, 6 Monate) nennt nur s0x_sicherung,
--  sicherung, befaehigung_sicherung : dieses Schema fällt nie.
--
-- WAS : be_schluss_photo.aufbewahrung_purgen() — liegt die JÜNGSTE Photo
--  (be_schluss_photo.kopf.genommen_am) länger als 6 Monate zurück (dieselbe
--  Frist wie S2), wird be_schluss_photo_kopie geleert (drop schema … cascade,
--  dann leer neu angelegt, damit photo_nehmen weiter läuft) und das Register
--  (kopf, tabellen) geleert ; Journalzeile 'sicherheit.photo_abgelaufen' (nur
--  Zahlen). cron 'g6-photo-aufbewahrung' monatlich (3., 03:41 UTC). Photo A vom
--  24.09.2026 fällt damit am 03.04.2027. Jetzt wird nichts gelöscht.
--  Sofort löschen (Entscheid Inhaber nötig, nach Sicherung) :
--    drop schema be_schluss_photo_kopie cascade; create schema be_schluss_photo_kopie;
--
-- NICHT GEÄNDERT : photo_nehmen / photo_pruefen / photo_zurueck ; Produktion
--  (die Datei liegt in nur-staging/, db push spielt sie nicht).
--
-- ROLLBACK : select cron.unschedule('g6-photo-aufbewahrung');
--   drop function if exists be_schluss_photo.aufbewahrung_purgen(interval);
-- =============================================================================

create or replace function be_schluss_photo.aufbewahrung_purgen(p_frist interval default interval '6 months')
returns jsonb
language plpgsql
security definer
set search_path = be_schluss_photo, public, pg_temp
as $$
declare
  v_juengste timestamptz;
  v_tabellen int;
begin
  select max(genommen_am) into v_juengste from be_schluss_photo.kopf;
  select count(*) into v_tabellen from pg_tables where schemaname = 'be_schluss_photo_kopie';
  if v_juengste is null or v_juengste > now() - p_frist or v_tabellen = 0 then
    return jsonb_build_object('geloescht', 0, 'tabellen', v_tabellen, 'juengste', v_juengste);
  end if;
  drop schema be_schluss_photo_kopie cascade;
  create schema be_schluss_photo_kopie;
  revoke all on schema be_schluss_photo_kopie from public, anon, authenticated;
  -- keine Kopie mehr → kein Kopf mehr (status kennt nur genommen/zurueckgegeben ;
  -- photo_nehmen legt den nächsten Kopf an).
  delete from be_schluss_photo.tabellen;
  delete from be_schluss_photo.kopf;
  perform public.log_event('sicherheit.photo_abgelaufen', null, null,
    jsonb_build_object('tabellen', v_tabellen, 'juengste', v_juengste));
  return jsonb_build_object('geloescht', v_tabellen, 'tabellen', 0, 'juengste', v_juengste);
end $$;
revoke all on function be_schluss_photo.aufbewahrung_purgen(interval) from public, anon, authenticated;

select cron.schedule('g6-photo-aufbewahrung', '41 3 3 * *', 'select be_schluss_photo.aufbewahrung_purgen()');
