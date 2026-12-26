#!/bin/bash
# edge-neu.sh <ref> <arbre> <nom> : eine neue Funktion ohne JWT-Prüfung (eigener Dienstschlüssel), aus <arbre>/supabase/functions ; Beweis : ohne Schlüssel 401
S=/tmp/claude-0/s/982755148180/scratchpad; cd $2 || exit 1
timeout 90 $S/sbcli/node_modules/.bin/supabase functions deploy $3 --project-ref $1 --use-api --yes --no-verify-jwt > $S/dep-$1-$3.log 2>&1 || { tail -3 $S/dep-$1-$3.log | cut -c1-300; exit 1; }
echo "$(date +%H:%M:%S) $3 $1 POST ohne Schlüssel: $(curl -s -m 20 -o /dev/null -w '%{http_code}' -X POST -d '{}' https://$1.supabase.co/functions/v1/$3)"
