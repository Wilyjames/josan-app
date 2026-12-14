-- =============================================================================
-- 20261214110000 · Z1 (14.12.2026) — LA CLÉ zwilling:stufe5_1213 LUE UNE FOIS PAR INSTRUCTION (suite de 20261213775000, A5).
-- =============================================================================
-- CE QUI COÛTAIT (PORTE, en prod sur 311fd3d800, 775000 posée ; banc n1 reseau-n1-eine-hand-einmal ③) :
--  zwilling_eine_hand_netz → zwilling_autonomie_stufe → zwilling_autonomie_grenze, pour CHAQUE élément. 775000 a redéfini
--  zwilling_autonomie_grenze avec zwilling_stufe5_an(), qui relit app_config deux fois (zwilling_regler_an() puis la clé
--  stufe5) : 457 lectures pour 228 éléments, alors que N1 (20261213620100) avait ramené ce chemin à un coût fixe (≤ 9).
-- CE QUE POSE CETTE MIGRATION (775000 est posée : elle ne se réécrit pas ; aucune table, aucune donnée, aucun droit
-- nouveau pour les rôles du client) :
--  ① public.zwilling_stufe5_tx() — même réponse que zwilling_stufe5_an(), gardée en cache local pour l'instruction, comme
--     zwilling_regler_tx() de N1 (tampon : statement_timestamp + écritures d'app_config dans la transaction ; une clé
--     basculée dans la transaction est vue tout de suite). Exécutable par service_role seulement.
--  ② public.zwilling_autonomie_grenze(text) — DERNIER corps (775000), à l'identique, sauf zwilling_stufe5_an() remplacé par
--     zwilling_stufe5_tx() : mêmes sorties, mêmes droits (service_role seulement), search_path ''.
--  zwilling_stufe5_an() reste telle quelle pour les gestes (setzen, rückgängig, lesen…), qui ne la lisent qu'une fois.
-- Paie : rien lu, rien changé. Aucun DELETE.
-- INVERSE : supabase/rollback/20261214110000_stufe5_cle_une_fois_inverse.sql (corps de 775000 à l'octet ; retire ①).
-- =============================================================================

create or replace function public.zwilling_stufe5_tx()
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.zwilling_stufe5', true), '');
  v_stempel text;
  v_an boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  v_an := coalesce(public.zwilling_stufe5_an(), false);   -- la lecture de 775000, une fois par instruction
  perform set_config('josan.zwilling_stufe5', v_stempel || '#' || case when v_an then 't' else 'f' end, true);
  return v_an;
end;
$$;
revoke all on function public.zwilling_stufe5_tx() from public, anon, authenticated;
grant execute on function public.zwilling_stufe5_tx() to service_role;

-- ③ le plafond : 5 pour une ligne à seuil quand la clé est allumée ; sinon celui d'hier, à l'identique --------------------
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case
    when k.modul = 'lohn' then 1
    when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                  and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
    when k.domaene = 'geld' then 3
    when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
    else 4 end
    from public.zwilling_katalog k where k.id = p_id;
$$;
revoke all on function public.zwilling_autonomie_grenze(text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_grenze(text) to service_role;
