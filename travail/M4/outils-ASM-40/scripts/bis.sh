#!/bin/bash
# usage: bis.sh <test>  — à lancer dans porte2 par git bisect run ; 0 = vert, 1 = rouge, 125 = absent
[ -f "$1" ] || exit 125
TZ=Europe/Berlin env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION node node_modules/vitest/vitest.mjs run "$1" > /dev/null 2>&1 && exit 0 || exit 1
