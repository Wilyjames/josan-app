-- Retour de 20261223530000 : la condition d'hier, un profil sans compte ne suit pas sa Vertretung.
do $a4$
declare
  v_oid oid := to_regprocedure('public.zwilling_glocke_ziele(text[])');
  v_def text;
  v_alt text := $alt$      if not exists (select 1 from unnest(v_k) x(id) where not public.zwilling_konto_abwesend(x.id, v_tag)) then   -- 20261223530000 : personne au profil compte comme absent$alt$;
  v_neu text := $neu$      if cardinality(v_k) > 0
         and not exists (select 1 from unnest(v_k) x(id) where not public.zwilling_konto_abwesend(x.id, v_tag)) then$neu$;
begin
  if v_oid is null then raise warning '20261223530000 : zwilling_glocke_ziele manque, rien n''est posé'; return; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  if position(v_neu in v_def) > 0 then return; end if;   -- déjà fait
  if position(v_alt in v_def) = 0 then raise warning '20261223530000 : zwilling_glocke_ziele n''est pas le corps attendu, laissée telle quelle'; return; end if;
  execute replace(v_def, v_alt, v_neu);
end
$a4$;
