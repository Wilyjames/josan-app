-- =============================================================================
-- TRAIN 38 (13.11.2026, M2.s-maplan37, OUI M1 07:39Z) — AUDIT ba-16 (b) :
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
--  ② app_state_schreibbar : le corps de 20261103180000 À L'IDENTIQUE + UNE
--     branche avant le repli lesbar : verdict ① (et lesbar) s'il n'est pas NULL.
--     Posé seulement si le corps en place est celui de 20261103180000.
--
-- QUI PERD QUOI quand l'interrupteur passe à « ein » :
--  - le MA : l'accès par la POLICY aux clés lisibles SANS règle d'écriture MA
--    (state:abschluss, plan:index, geo:*, route:*, app:demoglobal…). Aujourd'hui
--    trg_15 les lui refuse déjà (unbekannt_sperren = true) : RIEN ne change.
--  - la Dispo, le service_role, les semis hors session : RIEN (① rend NULL).
--  La RLS ne dépend plus du seul unbekannt_sperren.
-- INTERRUPTEUR : app_config.read_from["app_state.ma_schreiben_nur_regel"] = "ein".
-- ROLLBACK : retirer la clé (AUS) suffit. Pour défaire le code : rejouer
--   app_state_schreibbar de 20261103180000 ; drop function app_state_ma_schreib_urteil(text).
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

-- ② ---------------------------------------------------------------------------
do $do$
begin
  if position('v_u := public.app_state_ma_schreib_urteil(p_key);' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_schreibbar(text)')), '')) > 0 then
    raise notice '38 ba-16 b : app_state_schreibbar porte deja la branche MA';
    return;
  end if;
  if not (position('v_u := public.app_state_dispo_schreib_urteil(p_key);' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_schreibbar(text)')), '')) > 0
      and position('schreiben.lohnkosten_ablage' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_schreibbar(text)')), '')) > 0) then
    raise notice '38 ba-16 b : app_state_schreibbar unveraendert (diese Welt traegt nicht die Fassung 20261103180000)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk text := public.app_state_grundschluessel(p_key);
  v_u  boolean;
begin
  if v_gk = 'app:ui' then return public.authorize('anzeige.write'); end if;
  if v_gk = 'state:verwaltung' then return public.authorize('verwaltung.write'); end if;
  if v_gk = 'state:lohnklaerung' then
    return public.authorize('lohn.write') or public.authorize('lohnklaerung.antworten');
  end if;
  if v_gk = 'state:woerterbuch' then return public.authorize('woerterbuch.write'); end if;
  -- 27.10.2026 R3.3 Inhaber-Entscheid : l'agrégat Lohnkosten par son droit nommé.
  if v_gk = 'state:lohnkosten' then return public.authorize('schreiben.lohnkosten_ablage'); end if;
  if public.app_state_ist_lohn(p_key) then return public.authorize('lohn.write'); end if;
  v_u := public.app_state_matrix_urteil(p_key);
  if v_u is not null then return v_u or public.app_state_feld_oeffnet(p_key); end if;
  -- 27.10.2026 (rebase sur R3.1) : la branche des lacunes (20261027110000) reste.
  v_u := public.app_state_luecken_urteil(p_key);
  if v_u is not null then return v_u or public.app_state_feld_oeffnet(p_key); end if;
  -- S1 03.11 : session Dispo, clé sans ligne de matrice ni lacune — la Ergänzung
  -- (null tant que schreiben_scharf est AUS, et hors session Dispo).
  v_u := public.app_state_dispo_schreib_urteil(p_key);
  if v_u is not null then return v_u or public.app_state_feld_oeffnet(p_key); end if;
  -- 38 (13.11, audit ba-16 b) : session MA, clé sans règle d'écriture MA → refus (AUS par défaut).
  v_u := public.app_state_ma_schreib_urteil(p_key);
  if v_u is not null then return v_u and public.app_state_lesbar(p_key); end if;
  return public.app_state_lesbar(p_key);
end;
$$
$fn$;
end
$do$;
grant execute on function public.app_state_schreibbar(text) to authenticated, service_role;
