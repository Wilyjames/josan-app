-- =============================================================================
-- 20261213620100 · N1 (13.12.2026) — LA CLÉ zwilling:regler_1213 LUE UNE FOIS PAR INSTRUCTION DANS zwilling_eine_hand_netz.
-- =============================================================================
-- CE QUI COÛTAIT (mesuré, PGlite, décor de taille prod : 13 Abläufe, 57 éléments × 4 actions, une instruction) :
--  sous zwilling:alle_sinne_1213 = an, netz_motor_stufe appelle zwilling_eine_hand_netz pour chaque élément au-dessus du
--  niveau 1 ; elle appelait zwilling_regler_an() TROIS fois (zwilling_eine_hand_stufe, puis zwilling_autonomie_darf deux
--  fois), et chaque appel relit app_config. 192 éléments « hand » = 576 lectures de read_from de plus, et cela croît
--  avec le nombre d'éléments.
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table, aucune donnée, aucun droit nouveau pour les rôles du client) :
--  ① public.zwilling_regler_tx() — même réponse que zwilling_regler_an(), gardée en cache local pour l'instruction
--     (tampon : statement_timestamp + écritures d'app_config dans la transaction, comme netz_schutz_cache) ; une clé
--     basculée dans la transaction est vue tout de suite. Exécutable par service_role seulement.
--  ② public.zwilling_eine_hand_netz(text) — même résultat, calculé avec UNE lecture de la clé (zwilling_regler_tx) et
--     UN calcul de zwilling_autonomie_stufe :
--       stufe = zwilling_eine_hand_stufe(k)        = si Regler AN : coalesce(zwilling_autonomie_stufe(k), 1), sinon 1
--       darf  = zwilling_autonomie_darf(k, 4)      = Regler AN et coalesce(zwilling_autonomie_stufe(k), 0) >= 4
--     Aucune ligne d'ancre « modell » : null, comme hier. Mêmes droits (service_role seulement).
-- AUS (clé zwilling:alle_sinne_1213 absente) : netz_motor_stufe n'appelle pas cette fonction ; rien ne change.
-- Paie : rien lu, rien changé. Aucun DELETE, aucun DROP.
-- INVERSE : supabase/rollback/20261213620100_n1_eine_hand_regler_einmal_inverse.sql (rend le corps SQL de 20261213120000 ;
--  n'efface rien).
-- =============================================================================

create or replace function public.zwilling_regler_tx()
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.zwilling_regler', true), '');
  v_stempel text;
  v_an boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  v_an := coalesce(public.zwilling_regler_an(), false);   -- la lecture d'hier, une fois par instruction
  perform set_config('josan.zwilling_regler_lesungen', (coalesce(nullif(current_setting('josan.zwilling_regler_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.zwilling_regler', v_stempel || '#' || case when v_an then 't' else 'f' end, true);
  return v_an;
end;
$$;
revoke all on function public.zwilling_regler_tx() from public, anon, authenticated;
grant execute on function public.zwilling_regler_tx() to service_role;

create or replace function public.zwilling_eine_hand_netz(p_ablauf text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_kat text;
  v_regler boolean;
  v_auto int;
  v_darf boolean;
begin
  select a.katalog_id into v_kat from public.zwilling_anker a where a.art = 'modell' and a.element = p_ablauf;
  if not found then
    return null;   -- aucune ligne rattachée → l'échelle du Netz seule, comme hier
  end if;
  v_regler := public.zwilling_regler_tx();
  if v_regler then
    v_auto := public.zwilling_autonomie_stufe(v_kat);
  end if;
  v_darf := v_regler and coalesce(v_auto, 0) >= 4;
  return jsonb_build_object('hand', jsonb_build_object('katalog_id', v_kat, 'stufe', case when v_regler then coalesce(v_auto, 1) else 1 end, 'noetig', 4,
           'darf', v_darf,
           'grund', case when v_darf then null else 'Wartet auf Ja: selbstständig erst ab Stufe 4 der Katalogzeile.' end));
end;
$$;
revoke all on function public.zwilling_eine_hand_netz(text) from public, anon, authenticated;
grant execute on function public.zwilling_eine_hand_netz(text) to service_role;
