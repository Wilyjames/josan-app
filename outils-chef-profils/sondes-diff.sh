#!/usr/bin/env bash
# Joue les sondes navigateur .rouge.mjs de chaque profil sur la prod, dans chaque mode de $MODES (nom=fichier.json | AUS).
# Une ligne par sonde et par mode : profil|sonde|mode|code|JSON. Local seulement : aucun commit, aucun push.
S=/tmp/claude-0/-home-user-josan-app/fa5cd649-a141-57a2-bd92-07442372c592/scratchpad; W=$S/wt-rejeu; R=/home/user/josan-app
cd $R && git fetch -q origin coord/train-ecrans-5; T=$(git rev-parse --short=10 origin/coord/train-ecrans-5); echo "PROD @$T"
for n in ${PROFILS}; do B=m2/p-$n-1111; cd $R && git fetch -q origin $B
  cd $W && git reset -q --hard && git clean -qfd -e node_modules && git checkout -q --detach origin/$B && git -c user.name=M2.chef-profils -c user.email=m2-chef-profils@josan.local merge --no-edit -q $T || { echo "$n|CONFLIT"; git merge --abort; continue; }
  python3 -I $S/schalter-patch2.py scripts/r33/boot-bank/welt.mjs
  for f in $(ls scripts/profils-1111/$n-*.rouge.mjs 2>/dev/null); do for m in $MODES; do J=""; [ "${m#*=}" != AUS ] && J=$S/${m#*=}
    TD=$(mktemp -d /tmp/bk-XXXX); XE=""; case "$f" in *lohn-c-*) VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_MA_SCHLANK=aus TMPDIR=$TD npx vite build --outDir $TD/dist >/dev/null 2>&1; XE="LOHN_C_DIST=$TD/dist";; esac
    o=$(env $XE ${J:+SCHALTER_SQL=$J} TMPDIR=$TD BANK_TMP=$TD TZ=UTC timeout 900 node "$f" 2>&1); c=$?; rm -rf "${TD:?}"
    echo "$n|$(basename $f)|${m%%=*}|$c|$(echo "$o" | grep -E '^\{' | tail -1 | tr -d '\n' | cut -c1-900)"
  done; done
  git reset -q --hard
done; echo SONDES-FIN
