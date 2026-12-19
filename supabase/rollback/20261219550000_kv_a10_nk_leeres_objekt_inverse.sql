-- INVERSE de 20261219550000_kv_a10_nk_leeres_objekt.sql : retire la ligne greffée ; le corps d'avant revient à l'octet.
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_kvd_nk_sicht(jsonb,text,text)');
  v_def text;
  v_zeile text := $z$  if p_wert = '{}'::jsonb then p_wert := '[]'::jsonb; end if;   -- 550000 KV-A10-NK : l'objet vide = la liste vide (aucune NK), sans WARNING
$z$;
  v_n int;
begin
  if v_oid is null then return; end if;
  v_def := pg_get_functiondef(v_oid);
  v_n := (length(v_def) - length(replace(v_def, v_zeile, ''))) / length(v_zeile);
  if v_n = 0 then return; end if;
  if v_n <> 1 then raise exception '550000⁻¹ : ligne greffée trouvée % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_zeile, '');
  revoke all on function public.app_state_ma_kvd_nk_sicht(jsonb, text, text) from public, anon, authenticated;
end
$do$;
