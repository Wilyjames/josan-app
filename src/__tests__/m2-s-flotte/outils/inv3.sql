-- fonctions
select p.proname, pg_get_function_identity_arguments(p.oid) args, p.prosecdef sd, p.provolatile v, coalesce(array_to_string(p.proconfig,','),'∅') cfg, has_function_privilege('anon',p.oid,'execute') anon, has_function_privilege('authenticated',p.oid,'execute') auth, pg_get_function_result(p.oid) res, length(p.prosrc) len
from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and (p.proname ~ '(kraftstoff|tankbeleg|fahrzeug|fuhrpark|material|miete|fahrgemein|fuehrerschein|^fg_|ma_fg|tank|fuelreq)' ) order by 1
---
-- triggers
select c.relname, t.tgname, p.proname, t.tgtype, t.tgenabled from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_proc p on p.oid=t.tgfoid where not t.tgisinternal and (c.relname ~ '(kraftstoff|tankbeleg|fahrzeug|fuhrpark|material|miete|fahrgemein|fuehrerschein|ma_fg)' or p.proname ~ '(kraftstoff|tankbeleg|fahrzeug|fuhrpark|material|miete|fahrgemein|fuehrerschein|fg_|fuelreq)') order by 1,2
---
-- cles kv
select key, pg_column_size(value) from public.app_state where key ~ '(fuel|material|fuhrpark|fahrgem|fahrzeug|miete|tank|fg)' order by 1
---
-- tables kv
select c.relname, (select count(*) from pg_index i where i.indrelid=c.oid) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relname ~ '^app_state' order by 1
