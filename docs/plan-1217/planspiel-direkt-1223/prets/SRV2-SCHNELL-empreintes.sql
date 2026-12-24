-- SRV2-SCHNELL (24.12.2026) : LECTURE SEULE, pour COORD2. L'état réel des fonctions, politiques et déclencheurs de la production, en empreintes.
-- Aucun nom de personne, aucun montant, aucune donnée : seulement des noms de fonctions et des md5. Environ 5 000 lignes.
-- À quoi ça sert : je compare avec une base montée depuis le dépôt. Toute fonction différente est une correction effacée, ou posée dans un autre ordre.
-- Le résultat (colonnes art, nom, empreinte, séparées par une tabulation) va dans prets/SRV2-SCHNELL-empreintes-prod.tsv.
select 'f' as art, p.oid::regprocedure::text as nom,
       md5(replace(pg_get_functiondef(p.oid), E'\r', '')) || case when has_function_privilege('anon', p.oid, 'execute') then ' anon' else '' end
         || case when has_function_privilege('authenticated', p.oid, 'execute') then ' auth' else '' end as empreinte
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
union all
select 'p', schemaname || '.' || tablename || '/' || policyname, md5(concat_ws(' | ', cmd, roles::text, permissive, qual, with_check)) from pg_policies
union all
select 't', t.tgrelid::regclass::text || '/' || t.tgname, md5(pg_get_triggerdef(t.oid)) || ' ' || t.tgenabled::text
  from pg_trigger t join pg_class c on c.oid = t.tgrelid where not t.tgisinternal and c.relnamespace = 'public'::regnamespace and not c.relispartition
 order by 1, 2;
