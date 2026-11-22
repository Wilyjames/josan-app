-- =============================================================================
-- INVERSE de 20261122140000_hf_antraege_ohne_maid_name_eindeutig.sql (22.11.2026).
-- Retire la greffe : app_state_ma_antraege_sicht retrouve le corps de
-- 20261111419500, mot pour mot. Idempotente. AUCUNE DONNÉE TOUCHÉE.
-- =============================================================================
do $hf$
declare
  v_def text := (select pg_get_functiondef(to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)')));
  v_alt text := $a$and a.nk = p_name and not v_strikt)$a$;
  v_neu text := $a$and a.nk = p_name and (not v_strikt /* 20261122140000 */
                                or (coalesce((select c.value ->> 'antraege:ohne_maid_name_eindeutig_1122' from public.app_config c
                                               where c.key = 'read_from'), '') = 'an'
                                    and (select public.app_state_ma_antrag_name_eindeutig(p_name)))))$a$;
begin
  if v_def is null or position('/* 20261122140000 */' in v_def) = 0 then
    raise notice 'hf 22.11 antraege inverse : greffe absente, rien n est fait';
    return;
  end if;
  if position(v_neu in v_def) = 0 then
    raise exception 'hf 22.11 antraege inverse : motif de greffe introuvable dans app_state_ma_antraege_sicht';
  end if;
  execute replace(replace(v_def, v_neu, v_alt), 'LOT-L F-L2-2 [20261122140000]', 'LOT L F-L2-2');
  revoke all on function public.app_state_ma_antraege_sicht(text, jsonb, text, text) from public, anon, authenticated;
end $hf$;
-- La fonction d'unicité n'est plus appelée par personne : elle est retirée (elle ne porte aucune donnée).
drop function if exists public.app_state_ma_antrag_name_eindeutig(text);
