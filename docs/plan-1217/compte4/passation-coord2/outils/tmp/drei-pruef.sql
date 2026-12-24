select json_build_object(
 'funktionen', (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('plan_da','josan_lauf_nehmen_ruf','josan_vorbereitung_nehmen','adressen_gemerkt_1224','adressen_merken_1224','adressen_form_1224')),
 'spalten', (select count(*) from information_schema.columns where table_schema='public' and column_name='ruf' and table_name in ('josan_lauf','smart_vorbereitungen')),
 'tabelle', (select count(*) from pg_class where relname='adressen_antwort_1224' and relrowsecurity),
 'anon_darf', (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('plan_da','josan_lauf_nehmen_ruf','josan_vorbereitung_nehmen','adressen_gemerkt_1224','adressen_merken_1224') and has_function_privilege('anon', p.oid, 'execute')),
 'alt_weg', (select count(*) from pg_class where relname in ('adressen_reihe_1224','adressen_konto_1224'))
) as j;
