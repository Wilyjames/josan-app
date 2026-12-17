-- =============================================================================
-- 20261217420000 · C19 (17.12.2026) · LE VERROU « COMPTE VALIDE » SUIT TOUTE TABLE NOUVELLE, SANS REJEU À LA MAIN.
-- Clé NEUVE read_from["sicherheit:sperre_folgt_1217"] = "an" (AUS par défaut). Fiche : docs/schalter/sicherheit-sperre-folgt-1217.md.
-- ÉCRITE SEULEMENT : la coordination l'applique.
--
-- CONSTAT (C17) : la policy restrictive konto_gueltig_sperre (porte e42_40, 20261111424000) n'est posée sur une table neuve
--   que si quelqu'un rappelle konto_gueltig_sperre_nachziehen() (20261213210000) après la migration qui la crée. Personne ne
--   l'a fait depuis Q7 : 6 tables exposées à authenticated sont restées sans verrou en prod jusqu'au rejeu à la main du 17.12.
-- LA VOIE CHOISIE : un EVENT TRIGGER (ddl_command_end) plutôt qu'une convention « appeler nachziehen en fin de migration ».
--   · Une convention s'oublie : c'est exactement ce qui s'est passé. Le trigger ne dépend ni de l'auteur ni de l'outil.
--   · Il couvre aussi les tables nées hors migration (fonction, cron, console) que la convention ne voit jamais.
--   · Il suit les trois ordres d'écriture d'une table : CREATE TABLE (privilèges par défaut de la plateforme), puis
--     ALTER TABLE … ENABLE ROW LEVEL SECURITY, puis GRANT. Il réagit à chacun ; la policy naît dès que la table est à
--     la fois sous RLS et atteignable par authenticated (les critères de nachziehen, inchangés).
--   · Il ne bloque JAMAIS un DDL : toute erreur est rattrapée et rendue en WARNING. Le banc (et la sonde
--     konto_gueltig_sperre_luecken()) rendent visible une table restée sans verrou ; aucune mise à jour de la plateforme
--     (rôles réservés, storage) ne peut échouer à cause de lui.
--   · SECURITY DEFINER, search_path '' : le verrou suit aussi quand le DDL vient d'un autre rôle que le propriétaire ; le
--     corps est fixe et ne fait qu'AJOUTER une policy restrictive (aucune élévation de droits possible).
--   · Il ne réagit pas à CREATE POLICY (la policy qu'il pose ne le redéclenche pas).
-- DOUBLE CONDITION : clé AN **et** porte e42_40 scharf (nachziehen la vérifie lui-même). Clé AUS : le trigger rend la
--   main tout de suite, aucune policy, aucune ligne de q7_sperre_nachzug : la base se comporte comme hier.
-- SI LA PLATEFORME REFUSE L'EVENT TRIGGER (privilège manquant) : la migration passe quand même, avec un WARNING. Le reste
--   (sonde, fonctions) est posé. La coordination vérifie après pose :
--     select count(*) from pg_event_trigger where evtname = 'c19_konto_gueltig_sperre_folgt';   -- attendu : 1
-- ADDITIF : trois fonctions neuves, un event trigger. Aucune table, aucune donnée, aucun DELETE, aucune paie (le trigger ne
--   lit aucune donnée de paie ; il pose la même policy que nachziehen sur toute table atteignable, comme depuis Q7).
-- INVERSE : supabase/rollback/20261217420000_c19_sperre_folgt_inverse.sql (trigger et fonctions retirés ; les policies
--   posées restent, notées dans q7_sperre_nachzug : l'inverse de Q7 les retire).
-- BANC : src/__tests__/c19-sperre-1217/sperre-folgt-pglite.test.js
-- =============================================================================

create or replace function public.c19_sperre_folgt_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value ->> 'sicherheit:sperre_folgt_1217' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.c19_sperre_folgt_an() from public, anon, authenticated;
grant execute on function public.c19_sperre_folgt_an() to service_role;
comment on function public.c19_sperre_folgt_an() is
  'C19 (20261217420000) : vrai si read_from["sicherheit:sperre_folgt_1217"] = "an". AUS par défaut.';

-- La sonde : les tables atteignables par authenticated, sous RLS, sans konto_gueltig_sperre (mêmes critères que
-- nachziehen). Vide = aucun trou. Lecture seule, service_role.
create or replace function public.konto_gueltig_sperre_luecken()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select n.nspname || '.' || c.relname
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
   where c.relkind in ('r', 'p') and c.relrowsecurity
     and ((n.nspname = 'public' and c.relname <> 'profiles'
           and (pg_catalog.has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
                or pg_catalog.has_any_column_privilege('authenticated', c.oid, 'select, insert, update')))
          or (n.nspname = 'storage' and c.relname = 'objects'))
     and not exists (select 1 from pg_catalog.pg_policy p where p.polrelid = c.oid and p.polname = 'konto_gueltig_sperre')
   order by 1;
$$;
revoke all on function public.konto_gueltig_sperre_luecken() from public, anon, authenticated;
grant execute on function public.konto_gueltig_sperre_luecken() to service_role;
comment on function public.konto_gueltig_sperre_luecken() is
  'C19 (20261217420000) : tables atteignables par authenticated, sous RLS, sans la policy konto_gueltig_sperre. Vide = aucun trou. Ne dit rien de la porte e42_40.';

create or replace function public.konto_gueltig_sperre_folgt()
returns event_trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    if not public.c19_sperre_folgt_an() then return; end if;      -- clé AUS : rien
    perform public.konto_gueltig_sperre_nachziehen();              -- porte e42_40 AUS : 0, rien (20261213210000)
  exception when others then
    raise warning 'C19 konto_gueltig_sperre_folgt (%) : % [%]', tg_tag, sqlerrm, sqlstate;   -- ne bloque jamais le DDL
  end;
end;
$$;
revoke all on function public.konto_gueltig_sperre_folgt() from public, anon, authenticated;
comment on function public.konto_gueltig_sperre_folgt() is
  'C19 (20261217420000) : fonction de l event trigger c19_konto_gueltig_sperre_folgt. Clé sicherheit:sperre_folgt_1217 AN et porte e42_40 scharf : appelle konto_gueltig_sperre_nachziehen() après CREATE TABLE, ALTER TABLE, GRANT. Toute erreur devient un WARNING.';

do $c19$
begin
  drop event trigger if exists c19_konto_gueltig_sperre_folgt;
  create event trigger c19_konto_gueltig_sperre_folgt on ddl_command_end
    when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO', 'ALTER TABLE', 'GRANT')
    execute function public.konto_gueltig_sperre_folgt();
exception when insufficient_privilege then
  raise warning 'C19 : event trigger refusé par la plateforme (%) — sonde konto_gueltig_sperre_luecken() posée, verrou à rejouer à la main', sqlerrm;
end
$c19$;
