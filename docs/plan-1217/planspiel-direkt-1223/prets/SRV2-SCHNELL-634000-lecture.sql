-- SRV2-SCHNELL · 20261223634000 — LECTURE SEULE, pour COORD2, avant et après la pose. Aucune donnée d'une personne.
begin transaction read only;
-- avant : recht = false ; après : recht = true, anon = false. immutable doit être true (sinon la migration s'arrête).
select p.provolatile = 'i' as immutable, has_function_privilege('authenticated', p.oid, 'execute') as recht, has_function_privilege('anon', p.oid, 'execute') as anon
  from pg_proc p where p.oid = to_regprocedure('public.netz_signal_einmal_von(text,text)');
-- toute autre fonction d'index que authenticated ne peut pas exécuter, sur une table qu'il peut écrire : même panne possible
select i.indexrelid::regclass::text as index, i.indrelid::regclass::text as tabelle, p.oid::regprocedure::text as funktion
  from pg_index i join pg_depend d on d.classid = 'pg_class'::regclass and d.objid = i.indexrelid and d.refclassid = 'pg_proc'::regclass
  join pg_proc p on p.oid = d.refobjid join pg_namespace n on n.oid = p.pronamespace and n.nspname = 'public'
 where not has_function_privilege('authenticated', p.oid, 'execute')
   and (has_table_privilege('authenticated', i.indrelid, 'insert') or has_table_privilege('authenticated', i.indrelid, 'update'))
   and exists (select 1 from pg_policy o where o.polrelid = i.indrelid and o.polcmd in ('w', 'a', '*'))
 order by 1;
rollback;
