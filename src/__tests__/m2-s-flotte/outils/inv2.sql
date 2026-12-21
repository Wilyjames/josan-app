-- policies
select c.relname, p.polname, p.polcmd, p.polpermissive, array(select rolname from pg_roles where oid = any(p.polroles)) roles, left(pg_get_expr(p.polqual,p.polrelid),230) q, left(pg_get_expr(p.polwithcheck,p.polrelid),230) wc
from pg_policy p join pg_class c on c.oid=p.polrelid where c.relname ~ '(kraftstoff|tankbeleg|fahrzeug|fuhrpark|material|miete|fahrgemein|fuehrerschein|^fg_|ma_fg|tank)' order by 1,2
---
-- FK sans index
select c.conrelid::regclass t, c.conname, pg_get_constraintdef(c.oid) def from pg_constraint c where c.contype='f' and c.conrelid::regclass::text ~ '(kraftstoff|tankbeleg|fahrzeug|fuhrpark|material|miete|fahrgemein|fuehrerschein|ma_fg)' and not exists (select 1 from pg_index i where i.indrelid=c.conrelid and (i.indkey::int2[])[0:cardinality(c.conkey)-1] @> c.conkey and i.indpred is null) order by 1
---
-- index
select tablename, indexname, regexp_replace(indexdef,'^.* USING ','') from pg_indexes where schemaname='public' and tablename ~ '(kraftstoff|tankbeleg|fahrzeug|fuhrpark|material|miete|fahrgemein|fuehrerschein|ma_fg)' order by 1,2
