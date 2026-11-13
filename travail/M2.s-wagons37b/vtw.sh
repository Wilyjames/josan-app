#!/bin/bash
# usage: vt.sh <out.json> <fichiers...>
S=/tmp/claude-0/-home-user-josan-app/024fc75f-2b07-557d-a96c-a925dbf1d84d/scratchpad
out=$1; shift
cd ${WT:-/home/user/josan-app}
env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING TZ=Europe/Berlin \
  $S/piege/lanceur-sur.sh node node_modules/vitest/vitest.mjs run --reporter=json --outputFile="$out" --maxWorkers=${W:-4} "$@" 2>&1 | grep -E "tentatives sortantes|Test Files|Tests  " 
node -e 'const r=require(process.argv[1]);const f=[];for(const t of r.testResults){const bad=t.assertionResults.filter(a=>a.status==="failed");if(t.status==="failed")f.push(t.name.replace(/.*josan-app\//,"")+" :: "+(bad.length?bad.map(a=>a.fullName).join(" | ").slice(0,300):(t.message||"").slice(0,200)))}console.log("fichiers",r.numTotalTestSuites,"tests ok",r.numPassedTests,"ko",r.numFailedTests,"fichiers rouges",f.length);f.forEach(x=>console.log("ROUGE",x))' "$out"
