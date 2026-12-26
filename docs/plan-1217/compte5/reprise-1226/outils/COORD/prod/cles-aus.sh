#!/bin/bash
# cles-an.sh staging|prod cle… : éteint des clés (= "an") dans app_config read_from, montre avant et après
S=/tmp/claude-0/s/982755148180/scratchpad; case $1 in staging) R=sbiwnyrmfroabvnbjslj;; prod) R=uvtruhrykxkvjutbzkup;; *) exit 1;; esac; shift
J=$(python3 -c "import json,sys;print(json.dumps({k:'aus' for k in sys.argv[1:]}))" "$@"); L=$(python3 -c "import sys;print(','.join(\"'\"+k+\"'\" for k in sys.argv[1:]))" "$@")
echo "vorher : $(bash $S/prod/sql.sh $R "select k, value->>k w from public.app_config, unnest(array[$L]) k where key='read_from'")"
bash $S/prod/sql.sh $R "update public.app_config set value = value || '$J'::jsonb where key='read_from'" >/dev/null
echo "nachher : $(bash $S/prod/sql.sh $R "select k, value->>k w from public.app_config, unnest(array[$L]) k where key='read_from'")"
