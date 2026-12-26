#!/bin/bash
cd $1; F=https://bank.supabase.co; env NODE_ENV=production VITE_SUPABASE_URL_STAGING=$F VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=bidon npx vite build --outDir $2 --emptyOutDir 2>&1 | tail -1
