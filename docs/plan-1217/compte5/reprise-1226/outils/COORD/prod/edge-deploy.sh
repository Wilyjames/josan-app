#!/bin/bash
# edge-deploy.sh <ref> <nom…> : dépose depuis edge25/neu, garde verify_jwt comme lu, contrôle OPTIONS (maison, étranger), version et verify_jwt
S=/tmp/claude-0/s/982755148180/scratchpad; SB=$S/sbcli/node_modules/.bin/supabase; E=$S/edge25; R=$1; shift; cd $E/neu
for n in "$@"; do case $n in netz-vorschlaege|admin-accounts|push-dispatch|lexoffice-tankbeleg|ln-mail) J=--no-verify-jwt; W=False;; *) J=; W=True;; esac
 IST=$(python3 -I -c "import json,sys;l=json.load(open(sys.argv[1]));l=l if isinstance(l,list) else l['functions'];print([f['verify_jwt'] for f in l if f['slug']==sys.argv[2]][0])" $S/edge-$R.json $n); [ "$IST" = "$W" ] || { echo "HALT $n jwt $IST"; exit 1; }
 timeout 60 $SB functions deploy $n --project-ref $R --use-api --yes $J > $E/dep-$R-$n.log 2>&1 || { echo "FEHLER $n $(tail -2 $E/dep-$R-$n.log | cut -c1-300)"; exit 1; }
 U=https://$R.supabase.co/functions/v1/$n; a=$(curl -s -m 20 -o /dev/null -w '%{http_code}' -X OPTIONS $U -H 'Origin: https://josan-cockpit.de'); b=$(curl -s -m 20 -o /dev/null -w '%{http_code}' -X OPTIONS $U -H 'Origin: https://fremd.example'); echo "$(date +%H:%M:%S) $n $a/$b"; case $a in 5*) echo "HALT $n startet nicht"; exit 1;; esac; done
