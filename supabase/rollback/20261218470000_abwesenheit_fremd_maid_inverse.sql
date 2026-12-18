-- Inverse de 20261218470000 : retire la greffe « 470000 ABW-MAID » de app_state_ma_eintrag_eigen (le corps
-- d'avant, octet pour octet) et repose les droits fermés. Rejouable : sans greffe, rien.
do $do$
declare
  v_f   constant text := 'public.app_state_ma_eintrag_eigen(jsonb,jsonb,text,text,jsonb)';
  v_oid regprocedure := to_regprocedure(v_f);
  v_def text;
  v_greffe text := $n$  -- 470000 ABW-MAID (18.12.2026) : sous read_from["fix:abwesenheit_fremd_maid_1218"] = "an", une ligne de state:antraege qui porte le maId d'une AUTRE fiche n'est pas à soi ; sinon, le chemin d'avant (le nom) — la greffe ne fait que refuser
  if v_p = 'name:name' and p_ctx ->> 'key' = 'state:antraege' and btrim(coalesce(p_e ->> 'maId', '')) <> ''
     and coalesce((select c.value ->> 'fix:abwesenheit_fremd_maid_1218' from public.app_config c where c.key = 'read_from'), '') = 'an'
     and (p_id is null or btrim(p_id) = '' or btrim(p_e ->> 'maId') <> btrim(p_id)) then
    return false;
  end if;
$n$;
  v_n int;
begin
  if v_oid is null then return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('470000 ABW-MAID' in v_def) = 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_greffe, ''))) / length(v_greffe);
  if v_n <> 1 then raise exception '470000 inverse : greffe trouvée % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_greffe, '');
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
