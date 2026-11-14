S=/tmp/claude-0/-home-user-josan-app/2d16cdee-eec9-5f02-993d-df0340ad300d/scratchpad; cd "$S/rg3"
for l in $S/rg3res/lot-?; do b=$(basename $l); [ -f $S/rg3res/res-$b.json ] && continue
  echo "$b début $(date -u +%H:%MZ)"
  env -u CHROME_PATH -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY TZ=Europe/Berlin bash lanceur-sur.sh node node_modules/vitest/vitest.mjs run $(cat $l) --maxWorkers=3 --reporter=json --outputFile=$S/rg3res/res-$b.json > $S/rg3res/log-$b.txt 2>&1; rc=$?
  echo "$b rc=$rc $(date -u +%H:%MZ) ; $(grep -a 'tentatives sortantes' $S/rg3res/log-$b.txt)"
done
