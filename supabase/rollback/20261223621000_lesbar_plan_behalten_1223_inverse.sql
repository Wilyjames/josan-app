-- INVERSE de 20261223621000 : chaque fonction redevient « language sql » avec son corps d'avant, au caractère (md5 vérifié),
-- et les fonctions d'une ligne retrouvent leur search_path. Rejouable. Aucune donnée.
do $srv2$
declare
  f record;
  v_def text;
  v_kern text;
  v_src text;
  v_ende text;
begin
  for f in
    select w.name, w.md5, p.oid, p.prosrc
      from (values
    ('_dispo_dispomsgs_testkonto_zu', 'c151d5bbde5268e229a9ad75b15cf044'),
    ('app_state_datei_waise_an', '742998d90fdf6c6b656fa601ddc4e485'),
    ('app_state_drole', '7563d100e5592cc609c963efbed23f03'),
    ('app_state_eigen_spec_von', '306d5e80641039f36c82cf280a99c8b5'),
    ('app_state_lesbar', '7f51a67bcbc40ebdf5ae85341c5338ed'),
    ('app_state_lese_recht', 'd78df89cf488c852ddfe96ffc6dcf7b5'),
    ('app_state_lese_rest_recht', 'cbd715ab44b17a7e7029dab62cfe4e4d'),
    ('app_state_lese_urteil', '644d52d6a30dad5395cdca7d579ec114'),
    ('app_state_lohn_enger', 'a9de9d632ea0472403b532dd3c276353'),
    ('app_state_ma_lese_urteil', 'b6173f8a24f55bd88de12df5f51116b6'),
    ('c15_tuer_zu', '8c94c49cbb22c12e9a4823c26a4f6fff'),
    ('kv_blob_aus_an', 'ae48a66870862e6024a36128163df3bb'),
    ('kv_spiegel_an', '252c7525e592b7e139c0387462050d89'),
    ('kvl_domaene', 'b5a2ffc3e91ba78dcf7f4f46e4441685'),
    ('lies_zeile_an', '28fffd57f620f650caec61957c491159'),
    ('schreib_zeile_an', '07568c8fb9e3a5383992fc9f09b782bc')) w(name, md5)
      join pg_catalog.pg_proc p on p.proname = w.name and p.pronamespace = 'public'::regnamespace
     where position('SRV2 20261223621000' in p.prosrc) > 0
  loop
    v_kern := split_part(split_part(f.prosrc, 'mot pour mot */', 2), E'\n/* SRV2 ende */', 1);
    v_src := null;
    foreach v_ende in array array[E';\n', ';', '', E'\n'] loop
      if md5(v_kern || v_ende) = f.md5 then v_src := v_kern || v_ende; end if;
    end loop;
    if v_src is null then raise exception 'SRV2 20261223621000 inverse : le corps de % ne se retrouve pas', f.name; end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    execute replace(left(v_def, position(E'\nAS $function$' in v_def) - 1), E'\n LANGUAGE plpgsql\n', E'\n LANGUAGE sql\n') || E'\nAS ' || quote_literal(v_src);
  end loop;
  if to_regprocedure('public.app_state_grundschluessel(text)') is not null then alter function public.app_state_grundschluessel(text) set search_path = public, pg_temp; end if;
  if to_regprocedure('public.app_state_ist_lohn(text)') is not null then alter function public.app_state_ist_lohn(text) set search_path = public, pg_temp; end if;
  if to_regprocedure('public.app_state_ist_personal(text)') is not null then alter function public.app_state_ist_personal(text) set search_path = public, pg_temp; end if;
  if to_regprocedure('public.c15_e16_schluessel(text)') is not null then alter function public.c15_e16_schluessel(text) set search_path = public, pg_temp; end if;
end
$srv2$;
