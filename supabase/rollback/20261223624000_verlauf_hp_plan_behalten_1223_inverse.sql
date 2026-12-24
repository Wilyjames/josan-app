-- INVERSE de 20261223624000 : chaque fonction redevient « language sql » avec son corps d'avant, au caractère (md5 vérifié), et les
-- fonctions pures retrouvent leur search_path. Rejouable. Aucune donnée.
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
    ('public.verlauf_austritt_satz_maske_an()', '7e6b5c5b13e2ec051b3eaca31d993519'),
    ('public.verlauf_direkt_verdeckt(text,jsonb)', 'cfc163f5dd4675d2bdcb58e91bd2896d 241ed314415ff47f8ba7afe1772f5ab8'),   -- le second : avec le masque « Person » de 20261223520300
    ('public.verlauf_lohnsatz_maske_an()', '566108cb8832023b863526970a4dd544'),
    ('public.zwilling_hp_konten(text)', 'bdb43fc52721cd4f51eb82bf73a2436c'),
    ('public.zwilling_hp_konto_profile(uuid)', 'd9528964557b091a4715203475bdeda1'),
    ('public.zwilling_hp_traeger(text)', '8d65210297cc89c583eb57b69cef5186'),
    ('public.zwilling_konto_profile(uuid)', 'd9314bd164b07bfe3dc295be1570d8e4')) w(name, md5)
      join pg_catalog.pg_proc p on p.oid = to_regprocedure(w.name)
     where position('SRV2 20261223624000' in p.prosrc) > 0
  loop
    v_kern := split_part(split_part(f.prosrc, 'mot pour mot */', 2), E'\n/* SRV2 ende */', 1);
    v_src := null;
    foreach v_ende in array array[E';\n', ';', '', E'\n'] loop
      if position(md5(v_kern || v_ende) in f.md5) > 0 then v_src := v_kern || v_ende; end if;
    end loop;
    if v_src is null then raise exception 'SRV2 20261223624000 inverse : le corps de % ne se retrouve pas', f.name; end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    execute replace(left(v_def, position(E'\nAS $function$' in v_def) - 1), E'\n LANGUAGE plpgsql\n', E'\n LANGUAGE sql\n') || E'\nAS ' || quote_literal(v_src);
  end loop;
  if to_regprocedure('public.verlauf_austritt_satz_zeile(text,jsonb)') is not null then alter function public.verlauf_austritt_satz_zeile(text,jsonb) set search_path = public, pg_temp; end if;
  if to_regprocedure('public.verlauf_korrigierte_aktion(text,jsonb)') is not null then alter function public.verlauf_korrigierte_aktion(text,jsonb) set search_path = public, pg_temp; end if;
  if to_regprocedure('public.verlauf_lohnsatz_zeile(text,jsonb)') is not null then alter function public.verlauf_lohnsatz_zeile(text,jsonb) set search_path = public, pg_temp; end if;
  if to_regprocedure('public.verlauf_stundensatz_aktion(text)') is not null then alter function public.verlauf_stundensatz_aktion(text) set search_path = public, pg_temp; end if;
end
$srv2$;
