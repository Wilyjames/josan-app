-- =============================================================================
-- 20261223665000 · SRV2-SCHNELL (24.12.2026, compte 4) — LA PLACE DE LA LECTURE GARDÉE : LES RÔLES LUS UNE FOIS, DE NOUVEAU.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE : mêmes tables, mêmes comparaisons, même réponse.
--
-- CONSTAT : 20261223629000 avait corrigé planspiel_fassung_platz (production, 23.12. : 1 208 -> 6 ms). 20261223149000 (les 13 autres profils du
--   bureau) réécrit la même fonction à partir du texte d'avant : rollen_von est de nouveau appelée pour CHAQUE ligne de role_permissions.
--   La fonction sert à chaque lecture (politique planspiel_fassung_lesen) et à chaque rangement (planspiel_fassung_ablegen), pour tout le bureau.
--   Dans une base montée dans l'ordre des numéros, la 629000 s'efface aussi elle-même (corps inattendu, avertissement).
-- CORRECTIF : « any (f(x)) » devient « any ((select f(x))) » dans le corps de la 149000. La garde « compte actif du bureau » reste. Le texte haché
--   est le même au caractère : les lectures déjà rangées restent lisibles.
-- CE QUI NE CHANGE PAS : signature, type, STABLE, SECURITY DEFINER, search_path, droits, aucune donnée.
-- GARDE : un corps inattendu (md5) est laissé tel quel, avec un avertissement. Si la 629000 est encore en place, il n'y a rien à faire.
-- ROLLBACK : supabase/rollback/20261223665000_fassung_platz_rollen_einmal_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/fassung-platz-einmal.test.js
-- =============================================================================
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.planspiel_fassung_platz()'));
begin
  if position('SRV2 20261223665000' in coalesce(v, '')) > 0 or position('SRV2 20261223629000' in coalesce(v, '')) > 0 then return; end if;   -- déjà rapide
  if md5(coalesce(v, '')) <> '2cd34f48319b043edf5bdf15659cf4ed' then
    raise warning 'SRV2 20261223665000 : planspiel_fassung_platz n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $srv2neu$create or replace function public.planspiel_fassung_platz()
 returns text
 language sql
 stable security definer
 set search_path to ''
as $function$
  select substr(md5(auth.uid()::text), 1, 12) || '.' || substr(md5(coalesce(
           (select string_agg(distinct rp.permission, ',' order by rp.permission) from public.role_permissions rp
             where rp.rolle::text = any ((select coalesce(public.rollen_von(auth.uid()), '{}'))::text[])   /* SRV2 20261223665000 : les rôles lus une fois (hier : à chaque ligne) */
           ), '')
           || '|' || coalesce((select array_to_string(array(select unnest(public.rollen_von(auth.uid())) order by 1), ',')), '')
           || '|' || coalesce((select p.drole::text from public.profiles p where p.id = auth.uid()), '')), 1, 16)
   where auth.uid() is not null and public.planspiel_buero_aktiv_1223();
$function$$srv2neu$;
end
$srv2$;
