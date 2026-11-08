-- =============================================================================
-- LOT B 03.11.2026 « Dokumente tout en lignes » ④ — DER SCHALTER DES NACHZUGS :
-- read_from["dokumente:blob"] = "nachzug" und der Nachzug jede Minute (pg_cron).
-- EIGENE DATEI : der Betrieb kann sie zurückhalten (171000–171200 wirken ohne sie).
-- =============================================================================
-- BEFUND : siehe 20261103171100 (eine Fiche = 2,03 Mo WAL in Prod ; Bank lot-b :
--  vorher ≈ 700 Ko WAL je Fiche bei 2,2 Mo, nachher einige Ko ; alter Client
--  liest den Text nach dem Nachzug mit denselben Fiches).
-- WAS (REJOUABLE) :
--  ① nur wenn lies_zeile.dokumente = ein (171200 ; sonst läse der Browser den Text,
--    der hinter den Zeilen liegen darf), schreib_zeile.dokumente = ein,
--    kv_spiegel.dokumente = an, und « dokumente:blob » noch NICHT gesetzt ist
--    (ein vom Betrieb gesetztes « aus » bleibt) ; die Probe trägt die Wachen von
--    app_state (dokumente_probe_paritaet : nichts fehlt, nichts zuviel) ;
--  ② read_from["dokumente:blob"] = "nachzug" ;
--  ③ pg_cron « dokumente-blob-nachzug » jede Minute : dokumente_blob_nachziehen()
--    (tut nichts, wenn der Text frisch ist). Ohne pg_cron (PGlite) : nur ②.
-- NICHT GEÄNDERT : keine Funktion, keine Tabelle, kein Recht ; nichts gelöscht.
-- ROLLBACK (sofort) :
--   update public.app_config set value = value - 'dokumente:blob' where key = 'read_from';
--   select public.dokumente_blob_nachziehen();
--   select cron.unschedule('dokumente-blob-nachzug');   -- falls pg_cron
-- =============================================================================

do $$
declare
  rf jsonb;
  p  jsonb;
begin
  if to_regprocedure('public.dokumente_blob_nachziehen(text)') is null then
    raise notice 'lotb_nachzug : 20261103171100 fehlt — nichts geschaltet'; return;
  end if;
  select c.value into rf from public.app_config c where c.key = 'read_from';
  if rf is null or jsonb_typeof(rf) <> 'object' then
    raise notice 'lotb_nachzug : kein read_from — nichts geschaltet'; return;
  end if;
  if rf ? 'dokumente:blob' then
    raise notice 'lotb_nachzug : dokumente:blob schon gesetzt (%) — bleibt', rf ->> 'dokumente:blob'; return;
  end if;
  if not (public.lies_zeile_an('dokumente') and public.schreib_zeile_an('dokumente') and public.kv_spiegel_an('dokumente')) then
    raise notice 'lotb_nachzug : lies_zeile/schreib_zeile/kv_spiegel dokumente nicht alle an — bleibt'; return;
  end if;
  p := public.dokumente_probe_paritaet();
  if jsonb_array_length(p -> 'fehlt') <> 0 or jsonb_array_length(p -> 'zuviel') <> 0 then
    raise notice 'lotb_nachzug : die Probe trägt nicht die Wachen von app_state (%) — bleibt', p; return;
  end if;
  update public.app_config set value = value || jsonb_build_object('dokumente:blob', 'nachzug') where key = 'read_from';
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('dokumente-blob-nachzug', '* * * * *', $job$ select public.dokumente_blob_nachziehen() $job$);
  else
    raise notice 'lotb_nachzug : pg_cron fehlt — Nachzug nur über die ganzen Gesten und von Hand';
  end if;
  raise notice 'lotb_nachzug : dokumente:blob = nachzug';
end
$$;
