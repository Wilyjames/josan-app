#!/usr/bin/env bash
# photo-paie.sh <monde> <sortie> : md5 des fonctions lohn + comptes des tables lohn (lecture seule)
cd /home/user/wt-cand
{ node scripts/v10/balayage/sql-mondes.mjs $1 "select p.proname, md5(replace(p.prosrc, E'\r', '')) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname ~ 'lohn' order by 1, 2"
  node scripts/v10/balayage/sql-mondes.mjs $1 "select c.relname, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I', c.relname), false, true, '')))[1]::text from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relname ~ 'lohn' order by 1"; } > $2 2>&1
md5sum $2 | cut -c1-32; wc -l < $2
