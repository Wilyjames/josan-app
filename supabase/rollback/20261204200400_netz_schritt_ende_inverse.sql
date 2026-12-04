-- =============================================================================
-- INVERSE de 20261204200400_netz_schritt_ende.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main), APRÈS les inverses de
-- 20261204200420 puis 20261204200410 (qui rendent les corps qui appellent ces fonctions).
-- REFUSE (55000) tant que read_from["netz:schritt_ende_1204"] vaut « an », ou si un corps en vigueur appelle encore une
-- fonction du lot. Retire les fonctions NEUVES du lot (drop function). Aucune table, aucune donnée touchée, 0 DELETE ;
-- les gestes « erledigt:vorgang:… » déjà nés restent au journal du moteur.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:schritt_ende_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204200400 refusé : netz:schritt_ende_1204 est an' using errcode = '55000';
  end if;
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
              where n.nspname = 'public' and p.proname in ('netz_motor_ticken', 'netz_motor_fakt_da', 'tagesbericht_netz_lage')
                and p.prosrc like '%netz_schritt_ende_%') then
    raise exception 'Inverse 20261204200400 refusé : jouer d''abord les inverses de 20261204200420 et 20261204200410' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_schritt_erledigt(uuid);
drop function if exists public.netz_schritt_ende_lesen();
drop function if exists public.netz_schritt_ende_fertig_da(text, text);
drop function if exists public.netz_schritt_ende_fertig(text);
drop function if exists public.netz_schritt_ende_bedingung(text, text, jsonb);
drop function if exists public.netz_schritt_ende_ketten();
drop function if exists public.netz_schritt_ende_katalog();
drop function if exists public.netz_schritt_ende_an();
