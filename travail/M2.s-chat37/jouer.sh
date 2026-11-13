#!/usr/bin/env bash
# d'après bus travail/M2.nav37/jouer.sh — usage: jouer.sh <worktree> <liste> <etiquette>
W=$1; LST=$2; E=$3; S=/tmp/claude-0/-home-user-josan-app/5e8c4664-bc71-5e3b-a621-cc4f60c884b8/scratchpad; O=$S/out/$E; rm -rf "${O:?}"; mkdir -p $O
cd "$W"; grep -v '^\s*$' "$LST" > $O/liste.txt
M=""; for c in /opt/pw-browsers/chromium-1243/chrome-linux64/chrome /opt/pw-browsers/chromium-1248/chrome-linux64/chrome "$(readlink -f /usr/bin/google-chrome)"; do [ -f "$c" ] && M="$M mount --bind $S/chrome-hs '$c' &&"; done
PIEGE_LOG=$O/piege.log env -u CHROME_PATH -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY TZ=Europe/Berlin \
  unshare -m --propagation private bash -c "$M exec bash $S/piege2/scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run \$(cat $O/liste.txt) --maxWorkers=\${MW:-3} --reporter=json --outputFile=$O/res.json" > $O/stdout.log 2> $O/stderr.log
echo "rc=$?" > $O/rc; grep -h -i "tentatives sortantes" $O/stdout.log $O/stderr.log | tail -1
