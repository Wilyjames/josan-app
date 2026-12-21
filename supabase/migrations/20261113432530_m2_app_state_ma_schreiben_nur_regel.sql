-- =============================================================================
-- 20261113432530 · TRAIN 38 (13.11.2026, M2.s-maplan37, OUI M1 07:39Z, numéro A.mig …o2u7) — AUDIT ba-16 (b) :
-- DÉFENSE EN PROFONDEUR DE L'ÉCRITURE MA DANS app_state. Livré AUS.
-- =============================================================================
-- CONSTAT (banc m2-s-maplan37-torwache/ma-schreibt-buero-schluessel-pglite) :
--  torWache (src/lib/torwache.js) se tait devant drole « mitarbeiter ». Côté
--  serveur, pour une session MA, app_state_matrix_urteil, app_state_luecken_urteil
--  et app_state_dispo_schreib_urteil rendent NULL : app_state_schreibbar retombe
--  sur app_state_lesbar. La policy laisse donc le MA écrire toute clé qu'il lit.
--  Le SEUL verrou est le déclencheur trg_15 (app_state_ma_eigene_garde) :
--  clé sans ligne app_state_ma_schreibregel → 42501 tant que
--  app_state_ma_schalter.unbekannt_sperren = true (true en prod).
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée touchée ; aucune migration
-- posée réécrite) :
--  ① app_state_ma_schreib_urteil(text) : NULL si read_from
--     ["app_state.ma_schreiben_nur_regel"] ≠ « ein » ou hors session MA ;
--     sinon VRAI seulement si la clé a une ligne app_state_ma_schreibregel
--     (même recherche de motif que trg_15). REVOKE public, anon, authenticated.
--  ② app_state_schreibbar : GREFFE (pas de create or replace : 20261113432350
--     du 37 greffe déjà une ligne en tête, consigne A.mig …o2u7). Le repli final
--     « return public.app_state_lesbar(p_key); » est remplacé par le verdict ①
--     (et lesbar) s'il n'est pas NULL, puis ce même repli. Motif trouvé
--     plus d'1 fois → EXCEPTION ; 0 fois ou sans v_u → NOTICE, rien greffé
--     (monde de banc sans S1, comme 432350) ; corps avec \r → EXCEPTION ;
--     rejouable (marque /* 20261113432530 */).
--     md5(prosrc) de app_state_schreibbar AVANT (A.mig …fg05, sans CR) :
--     3bd9779b3e974f9655ffb16e113e8f09 (prod après le 36),
--     ced15f3384097690c10b5940d080a5f6 (après FILE-37 v7).
--
-- QUI PERD QUOI quand l'interrupteur passe à « ein » :
--  - le MA : l'accès par la POLICY aux clés lisibles SANS règle d'écriture MA
--    (state:abschluss, plan:index, geo:*, route:*, app:demoglobal…). Aujourd'hui
--    trg_15 les lui refuse déjà (unbekannt_sperren = true) : RIEN ne change.
--  - la Dispo, le service_role, les semis hors session : RIEN (① rend NULL).
--  La RLS ne dépend plus du seul unbekannt_sperren.
-- INTERRUPTEUR : app_config.read_from["app_state.ma_schreiben_nur_regel"] = "ein".
-- ROLLBACK : retirer la clé (AUS) suffit. Pour défaire le code : rejouer
--   app_state_schreibbar sans la greffe (replace(pg_get_functiondef(...), '<greffe>', '')),
--   puis drop function app_state_ma_schreib_urteil(text).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ma_schreib_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk text;
begin
  if coalesce((select c.value ->> 'app_state.ma_schreiben_nur_regel' from public.app_config c
                where c.key = 'read_from'), '') <> 'ein' then return null; end if;
  if not public.app_state_ma_sitzung() then return null; end if;
  v_gk := public.app_state_grundschluessel(p_key);
  return exists (select 1 from public.app_state_ma_schreibregel r
                  where r.muster = v_gk
                     or (right(r.muster, 1) = '*'
                         and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1)));
end;
$$;
revoke all on function public.app_state_ma_schreib_urteil(text) from public, anon, authenticated;
grant execute on function public.app_state_ma_schreib_urteil(text) to service_role;
comment on function public.app_state_ma_schreib_urteil(text) is
  'Train 38 (ba-16 b) : session MA, interrupteur read_from app_state.ma_schreiben_nur_regel = ein → vrai seulement pour une clé à règle app_state_ma_schreibregel ; NULL sinon.';

-- ② greffe : app_state_schreibbar (avant le repli lesbar) -----------------------
do $do$
declare
  v_def  text := pg_get_functiondef('public.app_state_schreibbar(text)'::regprocedure);
  v_alt  text := '  return public.app_state_lesbar(p_key);' || chr(10) || 'end;';
  v_neu  text := '  v_u := public.app_state_ma_schreib_urteil(p_key); /* 20261113432530 */ if v_u is not null then return v_u and public.app_state_lesbar(p_key); end if;' || chr(10)
                 || '  return public.app_state_lesbar(p_key);' || chr(10) || 'end;';
  v_n    int;
begin
  if position('/* 20261113432530 */' in v_def) > 0 then return; end if;   -- rejouable
  if position(chr(13) in v_def) > 0 then
    raise exception 'MA-NUR-REGEL : app_state_schreibbar porte des \r, greffe refusée';
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 or position('v_u  boolean;' in v_def) = 0 then
    -- comme 432350 : un monde de banc bâti sans S1 (20261103180000) porte un corps plus ancien
    raise notice 'MA-NUR-REGEL : repli final ou variable v_u absents de app_state_schreibbar dans ce monde, rien greffé';
    return;
  end if;
  if v_n <> 1 then
    raise exception 'MA-NUR-REGEL : repli final de app_state_schreibbar trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
grant execute on function public.app_state_schreibbar(text) to authenticated, service_role;
