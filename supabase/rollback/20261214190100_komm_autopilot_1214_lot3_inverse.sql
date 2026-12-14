-- =============================================================================
-- INVERSE de 20261214190100_komm_autopilot_1214_lot3 (AUTO-KOMM, 14.12.2026) — n'efface RIEN.
--  · retire le job pg_cron « komm-autopilot-1214-lot3 » ;
--  · neutralise le tic : komm_autopilot_1214_lot3_ticken() rend {"an": false} sans rien lire ni écrire ;
--  · la trace (komm_autopilot_1214_spur) est GARDÉE, et avec elle sa contrainte élargie (des lignes des trois sortes
--    du lot 3 peuvent exister : les retirer serait effacer) ;
--  · ce qui a été fait reste fait : une Aufgabe close reste close (Wiederöffnen, droit d'hier) ; un fait du Chat
--    fermé reste fermé, un fait ouvert reste ouvert et se lit comme tout fait de la file.
-- Le plus simple pour revenir à l'app d'hier sans ce fichier : clé autopilot:kommunikation_1214 ≠ "an".
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'komm-autopilot-1214-lot3') then
    perform cron.unschedule('komm-autopilot-1214-lot3');
  end if;
end $$;

create or replace function public.komm_autopilot_1214_lot3_ticken()
returns jsonb language sql volatile security definer set search_path = '' as $$
  select jsonb_build_object('an', false);
$$;
revoke all on function public.komm_autopilot_1214_lot3_ticken() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_lot3_ticken() to service_role;
