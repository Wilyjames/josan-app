-- =============================================================================
-- AUDIT-DROITS A3 (mineur, droits) — UN COMPTE SUPPRIMÉ NE GARDE PLUS SES
-- DROITS PAR LE CLAIM DU JETON.
-- =============================================================================
-- BEFUND : aktuelle_rollen() lit rollen_von(auth.uid()). Quand la ligne
--  profiles n'existe plus (admin-accounts `delete`), rollen_von rend NULL et
--  aktuelle_rollen retombait sur le claim JWT `user_role` (jwt_rolle()). Le
--  jeton déjà émis restait valable jusqu'à son `exp` : la GF supprimée gardait
--  sonder.vollzugriff. Le compte DÉSACTIVÉ, lui, était déjà coupé ('{}').
--
-- WAS : le repli sur le claim ne joue plus que SANS session utilisateur
--  (auth.uid() null). Avec un auth.uid() posé et aucun profil : '{}'
--  (fail-closed, comme le compte désactivé). Un profil existant n'est pas
--  touché : rollen_von décide, comme avant.
--
-- COMMENT : greffe sur le corps EN PLACE (pg_get_functiondef + replace),
--  comme droits-fuites : le corps de prod (20261103120000, mémo josan.rollen)
--  et celui de 20261028030000 portent la même expression de repli ; seule
--  elle est remplacée, le reste (mémo, signature, search_path) reste mot pour
--  mot. Si l'expression n'est pas trouvée, NOTICE et rien ne change (même
--  règle que 20261103120000). create or replace garde l'ACL.
--  Objets droits-fuites : aucun (aktuelle_rollen n'est pas redéfinie par
--  20261106120000–120510).
--
-- ROLLBACK : la même greffe à l'envers (remplacer l'expression « case when
--  auth.uid() is null then … else '{}'::text[] end » par celle d'avant), ou
--  rejouer ② de 20261103120000_perf_rls_app_state.sql.
-- Bank : src/__tests__/audit-droits/a3-geloeschtes-konto-behaelt-rechte-pglite.test.js
-- =============================================================================
do $a3$
declare
  v_alt constant text := 'coalesce(array_remove(array[public.jwt_rolle()], null), ''{}'')';
  v_neu constant text := 'case when auth.uid() is null then coalesce(array_remove(array[public.jwt_rolle()], null), ''{}'') else ''{}''::text[] end';
  v_def text;
begin
  if to_regprocedure('public.aktuelle_rollen()') is null then
    raise notice 'A3 : aktuelle_rollen() absente, rien à faire';
    return;
  end if;
  v_def := pg_get_functiondef(to_regprocedure('public.aktuelle_rollen()'));
  if position(v_neu in v_def) > 0 then
    raise notice 'A3 : déjà posé';
    return;
  end if;
  if position(v_alt in v_def) = 0 then
    raise notice 'A3 : repli jwt_rolle introuvable, aktuelle_rollen inchangée';
    return;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$a3$;
