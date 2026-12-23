-- =============================================================================
-- 20261223629000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2 ; signalé par Z5-SERVER) — LES RÔLES D'UN COMPTE LUS UNE FOIS PAR QUESTION.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE : mêmes tables, mêmes comparaisons, même réponse.
--
-- CONSTAT (PostgreSQL 17.6, monde inventé) : planspiel_fassung_platz et hat_recht_fuer appellent rollen_von pour CHAQUE ligne de role_permissions.
--   planspiel_fassung_platz (politique de lecture de planspiel_fassung) lit les 1 900 lignes : environ 330 ms par appel.
-- CORRECTIF : « any (f(x)) » devient « any ((select f(x))) » : Postgres calcule la liste une fois. Rien d'autre ne bouge ; le texte haché de
--   planspiel_fassung_platz est le même au caractère : les lectures déjà rangées restent lisibles.
-- CE QUI NE CHANGE PAS : signature, type, STABLE, SECURITY DEFINER, search_path, droits, aucune donnée.
-- GARDE : un corps inattendu (md5) est laissé tel quel, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261223629000_rollen_einmal_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/rollen-einmal-pglite.test.js
-- =============================================================================
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.planspiel_fassung_platz()'));
begin
  if position('SRV2 20261223629000' in coalesce(v, '')) > 0 then return; end if;   -- déjà posée
  if md5(coalesce(v, '')) <> '050a3a838bceee5e2fbf194642eb3e67' then
    raise warning 'SRV2 20261223629000 : planspiel_fassung_platz n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $srv2neu$CREATE OR REPLACE FUNCTION public.planspiel_fassung_platz()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select substr(md5(auth.uid()::text), 1, 12) || '.' || substr(md5(coalesce(
           (select string_agg(distinct rp.permission, ',' order by rp.permission) from public.role_permissions rp
             where rp.rolle::text = any ((select coalesce(public.rollen_von(auth.uid()), '{}'))::text[])   /* SRV2 20261223629000 : les rôles lus une fois (hier : à chaque ligne) */
           ), '')
           || '|' || coalesce((select array_to_string(array(select unnest(public.rollen_von(auth.uid())) order by 1), ',')), '')
           || '|' || coalesce((select p.drole::text from public.profiles p where p.id = auth.uid()), '')), 1, 16)
   where auth.uid() is not null;
$function$$srv2neu$;
end
$srv2$;
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.hat_recht_fuer(uuid,text)'));
begin
  if position('SRV2 20261223629000' in coalesce(v, '')) > 0 then return; end if;   -- déjà posée
  if md5(coalesce(v, '')) <> '0cf2700d08363d6070c6d953dbe3abce' then
    raise warning 'SRV2 20261223629000 : hat_recht_fuer n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $srv2neu$CREATE OR REPLACE FUNCTION public.hat_recht_fuer(p_uid uuid, p_recht text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select exists (
    select 1 from public.role_permissions rp
     where rp.permission = p_recht
       and rp.rolle::text = any ((select coalesce(public.rollen_von(p_uid), '{}'))::text[])   /* SRV2 20261223629000 : les rôles lus une fois (hier : à chaque ligne) */
   )
    or /* 420700 je_konto */ (p_recht = 'baustellen.adresse_bearbeiten' and public.rechte_je_konto_gilt_fuer(p_uid, p_recht));
$function$$srv2neu$;
end
$srv2$;
