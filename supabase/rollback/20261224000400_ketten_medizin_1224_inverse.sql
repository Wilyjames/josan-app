-- Umkehr von 20261224000400 : die Wache und ihre Helfer weg. Zweimal spielbar.
-- ACHTUNG : danach legt eine alte App den Namen einer Untersuchung wieder in state:ketten ab. Schon ersetzte Namen kommen erst mit
--   select public.ketten_medizin_zuruecksetzen(true);   nach dieser Datei zurück. Hat die Kopie Zeilen, bleiben Kopie, Zurücksetzen und Löschlauf stehen (30 Tage) ;
--   danach diese Datei noch einmal spielen : sie nimmt den Rest weg.
drop trigger if exists trg_12_ketten_medizin on public.app_state;
-- Die Probe (dokumente_wache_probe) folgt den BEFORE-UPDATE-Auslösern von app_state, wie nach 20261113432980.
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
do $do$
begin
  if to_regclass('public.planung_kv_eintraege') is not null then drop trigger if exists trg_12_ketten_medizin on public.planung_kv_eintraege; end if;
end
$do$;
drop function if exists public.ketten_medizin_bereinigen(boolean);
drop function if exists public.ketten_medizin_wache();
drop function if exists public.kette_ohne_medizin(jsonb, jsonb);
drop function if exists public.ketten_medizin_typen(jsonb);
drop function if exists public.ketten_kurz_hash(text);
drop function if exists public.ketten_medizin_geheim(text);
do $do$
declare n bigint := 0;
begin
  if to_regclass('public.ketten_medizin_kopie_1224') is not null then execute 'select count(*) from public.ketten_medizin_kopie_1224' into n; end if;
  if n > 0 then raise notice '20261224000400 : die Kopie hat % Zeilen und bleibt', n; return; end if;
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(bigint)') is not null then execute $c$ select cron.unschedule(jobid) from cron.job where jobname = 'ketten-medizin-kopie-weg' $c$; end if;
  drop function if exists public.ketten_medizin_zuruecksetzen(boolean);
  drop function if exists public.ketten_medizin_kopie_weg(timestamptz);
  drop table if exists public.ketten_medizin_kopie_1224;
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'ketten_medizin_kopie_1224'; end if;
end
$do$;
