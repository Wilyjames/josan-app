#!/usr/bin/env bash
# MODÈLE (session d origine) : remplacer S= par TON scratchpad ; S/piege = scripts/profils-1111 de m2/piege-proxys-1112 @497c453ffc ; S/chrome-bloque = #!/bin/sh exit 127
# usage: tranche.sh <fichier-liste>  — piège v2 @497c453ffc + Chrome BLOQUÉ (montage privé), wt-permis
S=/tmp/claude-0/-home-user-josan-app/2f61fbbb-d9a7-5fa1-aebb-1ac2e5520bc8/scratchpad
L=$1; W=${W:-/home/user/wt-permis}; R=${R:-res}; E=$(basename $L); O=$S/$R/$E; mkdir -p "$O"; export L O S
cd $W
env -u CHROME_PATH -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING TZ=Europe/Berlin PIEGE_LOG=$O/piege.log unshare -m --propagation private bash -c '
for b in /opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell /opt/pw-browsers/chromium-1243/chrome-linux64/chrome /opt/pw-browsers/chromium-1248/chrome-linux64/chrome /usr/bin/google-chrome; do [ -e "$b" ] && mount --bind $S/chrome-bloque "$b"; done
exec $S/piege/lanceur-sur.sh node node_modules/vitest/vitest.mjs run --maxWorkers=3 --reporter=dot --reporter=json --outputFile.json=$O/res.json $(cat $L)' > $O/out.log 2>&1
echo rc=$? >> $O/out.log
