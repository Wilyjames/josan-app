-- INVERSE de 20261223680000_plansperre_haupt_je_person_1224 : les deux noms ressortent de l'empreinte, au caractère près. Aucune donnée touchée. Rejouable.
do $p1$
declare
  v_oid oid := to_regprocedure('public.waechter_ablauf_stand_je_ma_1223()');
  v_def text;
begin
  if v_oid is null then return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position('plansperre.haupt_1223' in v_def) = 0 then return; end if;
  execute replace(replace(v_def, ' c.value -> ''plansperre.haupt_1223'',', ''), ' ''plansperre_haupt_ein'',', '');
end
$p1$;
