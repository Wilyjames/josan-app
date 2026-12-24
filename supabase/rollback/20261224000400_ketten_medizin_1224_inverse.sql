-- Umkehr von 20261224000400 : die Wache und ihre Helfer weg. Zweimal spielbar.
-- ACHTUNG : danach legt eine alte App den Namen einer Untersuchung wieder in state:ketten ab. Schon ersetzte Namen und Kennungen kommen NICHT zurück ;
-- der echte Name steht unverändert im Dossier der Person, die App findet die Kette über die Kennung.
drop trigger if exists trg_12_ketten_medizin on public.app_state;
do $do$
begin
  if to_regclass('public.planung_kv_eintraege') is not null then drop trigger if exists trg_12_ketten_medizin on public.planung_kv_eintraege; end if;
end
$do$;
drop function if exists public.ketten_medizin_bereinigen(boolean);
drop function if exists public.ketten_medizin_wache();
drop function if exists public.kette_ohne_medizin(jsonb);
drop function if exists public.ketten_kurz_hash(text);
drop function if exists public.ketten_medizin_geheim(text);
