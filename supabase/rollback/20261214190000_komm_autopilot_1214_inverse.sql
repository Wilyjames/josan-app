-- =============================================================================
-- INVERSE de 20261214190000_komm_autopilot_1214 (AUTO-KOMM, 14.12.2026) — n'efface RIEN.
--  · retire le job pg_cron « komm-autopilot-1214 » ;
--  · neutralise le tic : komm_autopilot_1214_ticken() rend {"an": false} sans rien lire ni écrire ;
--  · la lecture komm_autopilot_1214_heute() rend {"an": false} à tout compte bureau actif ;
--  · la trace public.komm_autopilot_1214_spur est GARDÉE (jamais effacée), les décisions déjà prises restent
--    (une Weitergabe acceptée reste acceptée ; une cloche retirée reste retirée).
--  · les règles (komm_autopilot_1214_regel / _regel_an, A3 à 72 Std.) restent en place, sans effet : seul le tic les lit.
--  · la boucle de la cloche « Übergabe offen » (komm_autopilot_1214_uebergabe_glocken) rend {} ; rien d'autre à rendre :
--    tagesbericht_auto_glocke_1128 n'est pas touchée par 20261214190000.
-- Le plus simple pour revenir à l'app d'hier sans ce fichier : clé autopilot:komm_1214 ≠ "an".
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'komm-autopilot-1214') then
    perform cron.unschedule('komm-autopilot-1214');
  end if;
end $$;

create or replace function public.komm_autopilot_1214_ticken()
returns jsonb language sql volatile security definer set search_path = '' as $$
  select jsonb_build_object('an', false);
$$;
revoke all on function public.komm_autopilot_1214_ticken() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_ticken() to service_role;

create or replace function public.komm_autopilot_1214_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet' using errcode = '28000'; end if;
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, true)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object('an', false);
end;
$$;
revoke all on function public.komm_autopilot_1214_heute() from public, anon;
grant execute on function public.komm_autopilot_1214_heute() to authenticated, service_role;

-- la cloche « Übergabe offen » : seul le tic l'appelait ; sa boucle rend {} sans rien lire ni écrire. Les cloches déjà posées
-- restent telles quelles (rien effacé) ; tagesbericht_auto_glocke_1128 n'a jamais été touchée par ce fichier.
create or replace function public.komm_autopilot_1214_uebergabe_glocken()
returns jsonb language sql volatile security definer set search_path = '' as $$
  select '{}'::jsonb;
$$;
revoke all on function public.komm_autopilot_1214_uebergabe_glocken() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_uebergabe_glocken() to service_role;
