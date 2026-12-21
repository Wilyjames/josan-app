-- =============================================================================
-- 20261113433650 · B7 (A.mig, 14.11.2026, train 42) — state:wa_ohne CACHÉE au Mitarbeiter par la liste
-- « verbergen », pas seulement par S1 (preuves-mae-t4 T10 mi-3). SOUS AUS.
-- =============================================================================
-- CONSTAT : state:wa_ohne (D5 432940 : la liste des Schichten envoyées SANS fiche) n'a ni ligne de
--   lesematrix ni spec MA ; la session MA ne la lit pas aujourd'hui parce que S1 (app_state_ma_leseliste)
--   n'a pas de ligne pour elle. Une seule défense : une ligne ajoutée par erreur à la leseliste l'ouvrirait.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune fonction neuve) :
--   une GREFFE de app_state_ma_verborgen(text) : en tête, si la clé de base est state:wa_ohne ET
--   read_from["ma:wa_ohne_verbergen"] = "an" ET session MA ET la ligne existe → cachée (true).
--   AUS (clé absente, aujourd'hui) : la greffe ne répond pas, la fonction continue comme avant, octet pour octet.
--   Garde : motif d'ancrage unique (« if v_gk = 'state:dokumente' then ») sinon exception ; absente → NOTICE.
-- ALLUMAGE (train 43) : read_from["ma:wa_ohne_verbergen"] = "an", staging d'abord.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'ma:wa_ohne_verbergen' where key = 'read_from';
--   complet : rejouer le corps précédent (pg_get_functiondef sauvé par la sonde AVANT).
-- Banc : src/__tests__/t42-sql/b7-wa-ohne-verborgen-pglite.test.js.
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_verborgen(text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$  if v_gk = 'state:dokumente' then$a$;
  v_neu text := $n$  -- 433650 B7 (14.11.2026) : state:wa_ohne cachée à la session MA sous read_from["ma:wa_ohne_verbergen"] = "an"
  if v_gk = 'state:wa_ohne'
     and coalesce((select c.value ->> 'ma:wa_ohne_verbergen' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return public.app_state_ma_sitzung() and exists (select 1 from public.app_state a where a.key = p_key);
  end if;
$n$;
  v_n int;
begin
  if v_def is null then raise notice '433650 : app_state_ma_verborgen absente — rien'; return; end if;
  if position('433650 B7' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '433650 : motif d''ancrage trouvé % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu || v_alt);
end
$do$;
revoke all on function public.app_state_ma_verborgen(text) from public, anon, authenticated;
