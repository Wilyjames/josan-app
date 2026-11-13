#!/usr/bin/env bash
# usage: v.sh <log> <fichiers…> — vitest sous le piège, env -u VITE_SUPABASE_*
log=$1; shift
cd "${WT:-/home/user/josan-app}"
env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING TZ=Europe/Berlin \
  bash /tmp/claude-0/s/piege/lanceur-sur.sh node node_modules/vitest/vitest.mjs run "$@" > "$log" 2>&1
echo "rc=$?" >> "$log"
