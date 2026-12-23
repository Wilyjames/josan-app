-- Inverse de 20261223206000_zwilling_stopp_netz.sql : la ligne ajoutée part, le reste du corps ne bouge pas.
do $z5$
declare
  v_oid oid := to_regprocedure('public.netz_motor_stufe(text,text,integer,text,boolean)');
begin
  if v_oid is not null then
    execute regexp_replace(pg_catalog.pg_get_functiondef(v_oid), E'\\n[^\\n]*-- Z5 1223 : Stopp(?=\\n)', '');
  end if;
end
$z5$;
drop function if exists public.zwilling_netz_stopp(text);
