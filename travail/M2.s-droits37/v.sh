#!/usr/bin/env bash
# usage: v.sh <log> <tests…>
cd /home/user/josan-app; L=$1; shift
env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING TZ=Europe/Berlin /tmp/claude-0/-home-user-josan-app/fb133565-8f7b-5072-b10e-0c6f04f7b98f/scratchpad/piege/lanceur-sur.sh node node_modules/vitest/vitest.mjs run "$@" > $L 2>&1; echo rc=$? >> $L
