-- =============================================================================
-- 20261223540300 (A5, 24.12.2026) — LESEJOURNAL : clé éteinte, la tâche de nuit n'efface plus rien. ÉCRITE SEULEMENT : COORD2 pose.
-- AVANT : avec une durée réglée, v2_lesejournal_purgen effaçait et écrivait au Verlauf même avec concept:v2_lesejournal_1222 éteinte,
--   alors que la fiche dit « aus : les lignes restent » (trouvé par C4-ABNAHME-2, prets/C4-ABNAHME-2-R33-14.md).
-- APRÈS : la porte de la clé d'abord ; elle rend {"aus": true}. Clé allumée : le corps de 20261222151000, au mot près.
-- Aucune donnée ni aucun droit changé. Rejouable. INVERSE : supabase/rollback/20261223540300_lesejournal_nacht_aus_1224_inverse.sql
-- =============================================================================
create or replace function public.v2_lesejournal_purgen(p_anwenden boolean default true, p_max integer default 20000)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_monate int := public.v2_lesejournal_monate();
  v_grenze timestamptz;
  v_n bigint := 0;
begin
  if not public.v2_lesejournal_an() then return jsonb_build_object('aus', true); end if;   -- 540300 : clé éteinte, rien ne s'efface
  if v_monate is null then return jsonb_build_object('monate', null, 'zeilen', 0); end if;
  v_grenze := now() - make_interval(months => v_monate);
  if p_anwenden then
    with weg as (select j.id from public.v2_lesejournal j where j.am < v_grenze order by j.am, j.id limit greatest(1, least(coalesce(p_max, 20000), 50000))),
         d as (delete from public.v2_lesejournal j using weg where j.id = weg.id returning 1)
    select count(*) into v_n from d;
    if v_n > 0 then
      insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
      values (now(), 'sicherheit.aufbewahrung', 'system', 'v2_lesejournal_purge', 'Server (V2)', 'Lesejournal: Aufbewahrung ' || v_monate || ' Monate',
              jsonb_build_object('monate', v_monate, 'zeilen', v_n), false, 'v2_lesejournal_purge');
    end if;
  else
    select count(*) into v_n from public.v2_lesejournal j where j.am < v_grenze;
  end if;
  return jsonb_build_object('monate', v_monate, 'zeilen', v_n);
end;
$$;
revoke all on function public.v2_lesejournal_purgen(boolean, integer) from public, anon, authenticated;
