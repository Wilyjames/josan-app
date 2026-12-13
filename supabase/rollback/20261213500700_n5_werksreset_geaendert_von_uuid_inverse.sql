-- INVERSE de 20261213500700_n5_werksreset_geaendert_von_uuid (Z1, lot N5, 13.12.2026) : l'expression d'avant
-- (le Werksreset échoue alors de nouveau en 42804, rien n'est vidé). N'efface rien.
do $n5$
declare
  v_oid oid := to_regprocedure('public.werksreset_tabellen(text,text,boolean)');
  v_def text;
  v_neu constant text := $a$geaendert_von = auth.uid();   /* N5 20261213500700 : uuid du profil (la colonne est uuid) ; p_wer reste au protocole */$a$;
  v_alt constant text := $a$geaendert_von = coalesce(nullif(btrim(p_wer), ''), 'Werksreset');$a$;
begin
  if v_oid is null then return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position(v_neu in v_def) = 0 then
    raise notice 'N5 20261213500700 inverse : greffe absente — rien à faire';
    return;
  end if;
  execute replace(v_def, v_neu, v_alt);
end
$n5$;
