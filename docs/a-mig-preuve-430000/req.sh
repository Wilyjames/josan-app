#!/bin/bash
# req.sh ROLE CLAIMS_JSON METHOD PATH SQL — émule une requête PostgREST v12 : connexion « authenticator »,
# transaction, rôle de la requête, claims/méthode/chemin, pgrst.db_pre_request lu sur le rôle (comme PostgREST), puis la requête.
D=/tmp/pg424; R=$1; C=$2; M=$3; PA=$4; Q=$5
PRE=$(psql -h $D -p 54424 -U postgres -d j -tA -c "select substr(c, length('pgrst.db_pre_request=')+1) from pg_db_role_setting s, unnest(s.setconfig) c where s.setrole = 'authenticator'::regrole and c like 'pgrst.db_pre_request=%'")
CALL=""; [ -n "$PRE" ] && CALL="select $PRE();"
psql -h $D -p 54424 -U authenticator -d j -tA -v ON_ERROR_STOP=1 -q 2>&1 <<SQL | tr '\n' ' '
begin;
select set_config('role', '$R', true) is null;
select set_config('request.jwt.claims', '$C', true) is null, set_config('request.method', '$M', true) is null, set_config('request.path', '$PA', true) is null;
$CALL
select 'OK lignes=' || count(*) from ($Q) x;
commit;
SQL
echo
