with f as (select p.oid,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prokind='f'),
pol as (select string_agg(coalesce(qual,'')||' '||coalesce(with_check,''),' ') t from pg_policies),
vw as (select string_agg(pg_get_viewdef(c.oid),' ') t from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind in ('v','m') and n.nspname in ('public','storage')),
df as (select string_agg(pg_get_expr(adbin,adrelid),' ') t from pg_attrdef),
ck as (select string_agg(pg_get_constraintdef(oid),' ') t from pg_constraint where contype='c')
select f.proname,
 (select t from pol) ~ ('\m'||f.proname||'\M') in_policy,
 (select t from vw) ~ ('\m'||f.proname||'\M') in_view,
 ((select t from df) ~ ('\m'||f.proname||'\M') or (select t from ck) ~ ('\m'||f.proname||'\M')) in_default_check
from f;
