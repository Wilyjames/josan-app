-- INVERSE de 20261223626000 : chaque fonction redevient « language sql » avec son corps d'avant, au caractère (md5 vérifié). Rejouable. Aucune donnée.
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
    ('public.abwesenheit_stempel_1222()', '206c01090bd1feaf4f0711013449dfbb'),
    ('public.autopilot_bereich(text)', '6b55611df90e8854e76db800f8af2018'),
    ('public.autopilot_stufe(text)', '113edc35fc46d3c949eef5d38152ac36'),
    ('public.perf_netz_wort_memo_1221_an()', '1fc31083b203326b5c765c984cd6d97d'),
    ('public.zwilling_autopilot_projekte(text)', 'a2d85ba71eed136c24651864effe607c'),
    ('public.zwilling_selbst_wert(text)', '8f6a01c26776ed368d9234e472a22d29')) w(name, md5)
      join pg_catalog.pg_proc p on p.oid = to_regprocedure(w.name)
     where position('SRV2 20261223626000' in p.prosrc) > 0
  loop
    v_kern := split_part(split_part(f.prosrc, 'mot pour mot */', 2), E'\n/* SRV2 ende */', 1);
    v_src := null;
    foreach v_ende in array array[E';\n', ';', '', E'\n'] loop
      if md5(v_kern || v_ende) = f.md5 then v_src := v_kern || v_ende; end if;
    end loop;
    if v_src is null then raise exception 'SRV2 20261223626000 inverse : le corps de % ne se retrouve pas', f.name; end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    execute replace(left(v_def, position(E'\nAS $function$' in v_def) - 1), E'\n LANGUAGE plpgsql\n', E'\n LANGUAGE sql\n') || E'\nAS ' || quote_literal(v_src);
  end loop;
end
$srv2$;
