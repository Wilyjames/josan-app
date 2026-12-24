-- INVERSE de 20261223665000 : la fonction reprend le corps de la 20261223149000, au caractère. Rejouable. Aucune donnée.
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.planspiel_fassung_platz()'));
begin
  if position('SRV2 20261223665000' in coalesce(v, '')) = 0 then return; end if;
  execute $srv2alt$create or replace function public.planspiel_fassung_platz()
 returns text
 language sql
 stable security definer
 set search_path to ''
as $function$
  select substr(md5(auth.uid()::text), 1, 12) || '.' || substr(md5(coalesce(
           (select string_agg(distinct rp.permission, ',' order by rp.permission) from public.role_permissions rp
             where rp.rolle::text = any (coalesce(public.rollen_von(auth.uid()), '{}'))), '')
           || '|' || coalesce((select array_to_string(array(select unnest(public.rollen_von(auth.uid())) order by 1), ',')), '')
           || '|' || coalesce((select p.drole::text from public.profiles p where p.id = auth.uid()), '')), 1, 16)
   where auth.uid() is not null and public.planspiel_buero_aktiv_1223();
$function$$srv2alt$;
end
$srv2$;
