-- =============================================================================
-- 20261219550000 · QUELLEN (plan 1217, demande COORD 03:46Z) — KV-DROITS A10 : « {} » N'EST PAS UNE FORME INATTENDUE.
-- CONSTAT (prod, lecture seule, relevé COORD) : app_state 'state:nichtkonformitaeten' vaut exactement `{}` (longueur 2, objet
--  vide) et qm_kv_eintraege n'a aucune ligne pour cette clé — il n'y a AUCUNE Nichtkonformität. La valeur vide est rangée en
--  objet au lieu de liste ; public.app_state_ma_kvd_nk_sicht (20261113432270, greffée par 433730) lève alors ×3 en prod :
--  « WARNING: KV-DROITS A10 : state:nichtkonformitaeten de forme inattendue — part MA vide » — un FAUX signal.
-- GESTE (greffe à motif unique, gardée, rejouable — le modèle de 433730) : l'objet VIDE `{}` est lu comme la liste vide `[]`,
--  AVANT le contrôle de forme. Rien d'autre ne change : le retour est le même (`[]`, la part MA vide) ; TOUTE autre forme
--  (objet non vide, chaîne, nombre…) garde le WARNING et le retour `[]` (fail-closed inchangé). Aucune donnée lue de plus,
--  aucune écriture, aucun droit. Pas de paie.
-- INVERSE : supabase/rollback/20261219550000_kv_a10_nk_leeres_objekt_inverse.sql (retire la ligne greffée, corps d'avant à l'octet).
-- BANC : src/__tests__/kv-droits/kv-a10-nk-leer-pglite.test.js
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_kvd_nk_sicht(jsonb,text,text)');
  v_def text;
  v_alt text := $a$  if jsonb_typeof(p_wert) <> 'array' then
    raise warning 'KV-DROITS A10 : state:nichtkonformitaeten de forme inattendue$a$;
  v_neu text := $n$  if p_wert = '{}'::jsonb then p_wert := '[]'::jsonb; end if;   -- 550000 KV-A10-NK : l'objet vide = la liste vide (aucune NK), sans WARNING
  if jsonb_typeof(p_wert) <> 'array' then
    raise warning 'KV-DROITS A10 : state:nichtkonformitaeten de forme inattendue$n$;
  v_n int;
begin
  if v_oid is null then raise notice '550000 : app_state_ma_kvd_nk_sicht absente — rien'; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('550000 KV-A10-NK' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '550000 : motif d''ancrage trouvé % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
  revoke all on function public.app_state_ma_kvd_nk_sicht(jsonb, text, text) from public, anon, authenticated;
end
$do$;
