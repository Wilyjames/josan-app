-- Inverse de 20261224008000 (Z1, 24.12.2026) : rend le corps d'avant au caractère, seulement si le corps en place est celui de la migration.
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.verlauf_direkt_verdeckt(text,jsonb)
    ('public.verlauf_direkt_verdeckt(text,jsonb)', '182f6be18eb342e1488cca5df6af80a1', 'plpgsql', $koerper$#variable_conflict use_column
begin return ( /* SRV2 20261223624000 : le texte d'hier, mot pour mot */
  select ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload) and public.verlauf_lohnsatz_maske_an())
          or (public.verlauf_austritt_satz_zeile(p_aktion, p_payload) and public.verlauf_austritt_satz_maske_an()))
     and not public.app_state_lese_recht('lohn.betraege_lesen') or (public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt())

/* SRV2 ende */ );
end;$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224008000 inverse : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224008000 inverse : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
