-- Inverse de 20261224006000 (Z1, 24.12.2026) : rend le corps de 20261223663000 au caractère, seulement si le corps en place est celui de la migration.
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.verlauf_seite_brut(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)
    ('public.verlauf_seite_brut(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)', '3f7f59b06f971525cbc4324a127a9386', 'plpgsql', $koerper$
#variable_conflict use_column
begin
  -- 20261223663000 : domaene_brut par la clé primaire (id, am), ligne par ligne, au lieu d'une jointure sur tout le journal.
  return query
  select s.server_id, s.id, s.ts, s.domaene, s.aktion, s.akteur, s.rolle, s.ref,
         s.vorher, s.nachher, s.grund, s.details, s.dateien, s.demo,
         (select l.domaene from public.event_log l where l.id = s.server_id and l.am = s.ts)
    from public.verlauf_seite(p_domaene, p_von, p_bis, p_ref, p_vor_am, p_vor_id, p_limit) s
   order by s.ts desc, s.server_id desc;
end
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224006000 inverse : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224006000 inverse : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
