-- SRV2-SCHNELL (24.12.2026, compte 4) : LECTURE SEULE, pour COORD2. Les définitions des tables qui diffèrent d'une base neuve (2 558 empreintes sur 2 613 sont égales).
-- Aucune donnée : des noms de colonnes, d'index, de contraintes, de tâches. Les valeurs par défaut sont du code. Résultat dans prets/SRV2-SCHNELL-tables-2-prod.txt
select 'colonne' as art, c.relname || '.' || a.attname as nom, concat_ws(' ', format_type(a.atttypid, a.atttypmod), a.attnotnull::text, a.attgenerated::text, a.attidentity::text, pg_get_expr(d.adbin, d.adrelid)) as definition
  from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
 where c.relnamespace = 'public'::regnamespace and c.relname in ('app_state', 'profiles')
union all
select 'contrainte', conrelid::regclass::text || '.' || conname, pg_get_constraintdef(oid) from pg_constraint where conrelid in ('public.profiles'::regclass, 'public.netz_schritt_steuerung_versionen'::regclass)
union all
select 'index', tablename || '.' || indexname, indexdef from pg_indexes where schemaname = 'public' and tablename in ('baustellen_hinweise', 'bestaetigung_erinnerungen', 'konversationen', 'lohn_stundensaetze', 'nachtraege',
  'plan_bloecke', 'sakra_kanal_lesungen', 'schicht_bestaetigungen', 'schicht_zeilen', 'schichten', 'wochenplan_versand', 'zuweisungen')
union all
select 'droits', 'fahrzeuge', (select string_agg(coalesce(a.grantee::regrole::text, 'public') || ':' || a.privilege_type, ' ' order by 1) from aclexplode((select relacl from pg_class where oid = 'public.fahrzeuge'::regclass)) a)
union all
select 'droits', 'fahrzeuge.' || a.attname, a.attacl::text from pg_attribute a where a.attrelid = 'public.fahrzeuge'::regclass and a.attacl is not null
union all
-- la seule tâche dont aucun fichier du dépôt ne parle
select 'tache', j.jobname::text, j.schedule || ' | ' || j.command from cron.job j where j.jobname = 'zwilling-vertretung-rechte-1223'
 order by 1, 2;
