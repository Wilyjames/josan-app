-- INVERSE de 20261223629000 : les deux fonctions reprennent leur corps d'avant, au caractère. Rejouable. Aucune donnée.
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.planspiel_fassung_platz()'));
begin
  if position('SRV2 20261223629000' in coalesce(v, '')) = 0 then return; end if;
  execute $srv2alt$CREATE OR REPLACE FUNCTION public.planspiel_fassung_platz()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select substr(md5(auth.uid()::text), 1, 12) || '.' || substr(md5(coalesce(
           (select string_agg(distinct rp.permission, ',' order by rp.permission) from public.role_permissions rp
             where rp.rolle::text = any (coalesce(public.rollen_von(auth.uid()), '{}'))), '')
           || '|' || coalesce((select array_to_string(array(select unnest(public.rollen_von(auth.uid())) order by 1), ',')), '')
           || '|' || coalesce((select p.drole::text from public.profiles p where p.id = auth.uid()), '')), 1, 16)
   where auth.uid() is not null;
$function$$srv2alt$;
end
$srv2$;
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.hat_recht_fuer(uuid,text)'));
begin
  if position('SRV2 20261223629000' in coalesce(v, '')) = 0 then return; end if;
  execute $srv2alt$CREATE OR REPLACE FUNCTION public.hat_recht_fuer(p_uid uuid, p_recht text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select exists (
    select 1 from public.role_permissions rp
     where rp.permission = p_recht
       and rp.rolle::text = any (coalesce(public.rollen_von(p_uid), '{}')))
    or /* 420700 je_konto */ (p_recht = 'baustellen.adresse_bearbeiten' and public.rechte_je_konto_gilt_fuer(p_uid, p_recht));
$function$$srv2alt$;
end
$srv2$;
