-- =============================================================================
-- INVERSE de 20261202000300_netz_perf_indizes.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant qu'une clé netz:* de read_from est "an" : éteindre D'ABORD. Retire les huit index de 000300 (drop index
-- if exists : des index, aucune donnée ; les requêtes rendent la même chose, plus lentement). Jouer APRÈS les inverses de
-- 20261202000400 et 20261202000310.
-- =============================================================================
do $inv$
begin
  if exists (select 1 from public.app_config c, jsonb_each_text(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) k
              where c.key = 'read_from' and k.key like 'netz:%' and k.value = 'an') then
    raise exception 'Inverse 20261202000300 refusé : une clé netz:* est an' using errcode = '55000';
  end if;
end
$inv$;

drop index if exists public.netz_motor_aktionen_weiter_offen;
drop index if exists public.netz_motor_aktionen_erstellt;
drop index if exists public.netz_motor_aktionen_erledigt;
drop index if exists public.netz_motor_aktionen_offen;
drop index if exists public.netz_motor_vorgaenge_eroeffnet;
drop index if exists public.netz_motor_vorgaenge_geschlossen;
drop index if exists public.netz_motor_aktionen_leitung_offen;
drop index if exists public.netz_motor_aktionen_leitung_entschieden;
