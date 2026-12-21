-- =============================================================================
-- M2.chef-serveur-2 · 12.11.2026 — 20261111429305 (numéro réservé par A, express 33a) :
-- LA SEULE FORME « schalter » DE app_state_ma_pruefen (partie ① de 20261111429300).
-- =============================================================================
-- POURQUOI : 20261111429310 (AUDIT-MAT A7, « Material nicht erhalten » par le MA)
-- range teile.nichtErhalten sous la forme « schalter ». Sans cette forme, 429310
-- s'arrête (P0001, rc=3 sur la prod 32q, preuve A.mig §11.41). 429300 complète
-- (C1) part au train 34 : ce fichier en avance la partie ① SEULE.
--
-- CE QUE CE FICHIER POSE : une branche « elsif v_form = 'schalter' » dans
-- app_state_ma_pruefen — { schalter: <clé read_from>, tuer: <GUC josan.*>,
-- ein: <règle>, aus: <règle> } : la règle « ein » juge si read_from[<schalter>]
-- = 'ein' ET que l'écriture ne vient pas d'une porte étroite (GUC <tuer> =
-- txid_current()) ; sinon la règle « aus ». GREFFE avant « elsif v_form = 'objekt' »
-- (motif exact, unique ; présent depuis 20261027035900). Le TEXTE greffé et sa
-- MARQUE (« 20261111429300 C1 ») sont MOT POUR MOT ceux de 429300 ① : 429310 la
-- reconnaît, et 429300 (train 34) saute ① déjà posée.
--
-- INERTE : aucune règle de la base ne porte la forme « schalter » tant que 429310
-- ou 429300 ③ ne l'ont pas posée. Aucun droit changé, aucune donnée touchée,
-- aucune table, aucun trigger. Rejouable (marque → saut). Fonction absente :
-- NOTICE, rien.
-- ROLLBACK : inutile (inerte) ; pour défaire, rejouer la définition de
-- app_state_ma_pruefen d'avant (pg_get_functiondef sans le bloc marqué).
-- BANCS : src/__tests__/audit-1111/material-ma-nicht-erhalten-pglite.test.js,
-- src/__tests__/audit-1111/material-429305-schalter-form-pglite.test.js.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'  elsif v_form = ''objekt'' then\n';
  v_neu text := E'  /* 20261111429300 C1 : forme « schalter » — read_from[schalter] = ''ein'' et pas de porte étroite : « ein », sinon « aus » (mot pour mot l''ancienne règle) */\n'
             || E'  elsif v_form = ''schalter'' then\n'
             || E'    if coalesce((select c.value ->> (p_regel ->> ''schalter'') = ''ein'' from public.app_config c where c.key = ''read_from''), false)\n'
             || E'       and not (p_regel ? ''tuer'' and left(p_regel ->> ''tuer'', 6) = ''josan.''\n'
             || E'                and coalesce(current_setting(p_regel ->> ''tuer'', true), '''') = txid_current()::text) then\n'
             || E'      return public.app_state_ma_pruefen(coalesce(p_regel -> ''ein'', ''{"form":"gleich"}''::jsonb), p_alt, p_neu, p_id, p_name, p_ctx);\n'
             || E'    end if;\n'
             || E'    return public.app_state_ma_pruefen(coalesce(p_regel -> ''aus'', ''{"form":"gleich"}''::jsonb), p_alt, p_neu, p_id, p_name, p_ctx);\n'
             || v_alt;
begin
  if v_oid is null then
    raise notice '429305 : app_state_ma_pruefen absente dans cette base — rien';
    return;
  end if;
  if position('20261111429300 C1' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '429305 : app_state_ma_pruefen — le motif « objekt » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

