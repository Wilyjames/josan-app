#!/usr/bin/env bash
# usage: b.sh <log> <tests…>
L=$1; shift
cd /home/user/josan-app
env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY TZ=Europe/Berlin bash $HOME/piege2/scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run "$@" > "$L" 2>&1
echo "rc=$?"; grep -E "Test Files|Tests |tentatives sortantes" "$L"; grep -E "^ (FAIL|×)| FAIL " "$L" | sort -u | head -40
