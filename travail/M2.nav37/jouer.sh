#!/usr/bin/env bash
# usage: jouer.sh <worktree> <liste> <etiquette>
# Piège v2 (@497c453ffc), sans CHROME_PATH ni VITE_SUPABASE_*. Espace de montage PRIVÉ : tout Chrome COMPLET du
# conteneur (/opt/pw-browsers/chromium*, /usr/bin/google-chrome) y est remplacé par le headless-shell 1248 (0 sonde Google).
# Les bancs ne sont pas touchés ; hors de ce processus, rien ne change.
W=$1; LST=$2; E=$3; S=/tmp/claude-0/-home-user-josan-app/1ac5ed34-f184-5271-b076-ef240dec940a/scratchpad; O=$S/out/$E; rm -rf "${O:?}"; mkdir -p $O
# caches de build à nom FIXE dans /tmp, partagés entre arbres : effacés avant chaque passe (sinon un dist d'une autre tête peut servir)
for d in /tmp/josan-*dist* /tmp/parcours-*dist* /tmp/dispoteam-*-dist /tmp/perf-stamm-*-dist /tmp/profils-1111-dist /tmp/u-app3-*-dist; do [ -d "$d" ] && rm -rf "${d:?}"; done
cd "$W"; grep -v '^\s*$' "$LST" > $O/liste.txt
M=""; for c in /opt/pw-browsers/chromium-1243/chrome-linux64/chrome /opt/pw-browsers/chromium-1248/chrome-linux64/chrome "$(readlink -f /usr/bin/google-chrome)"; do [ -f "$c" ] && M="$M mount --bind $S/chrome-hs '$c' &&"; done
case "$E" in w1*) export M3_NAV=1 ;; esac
PIEGE_LOG=$O/piege.log env -u CHROME_PATH -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY TZ=Europe/Berlin \
  unshare -m --propagation private bash -c "$M exec bash $S/piege/scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run \$(cat $O/liste.txt) --maxWorkers=\${MW:-3} --reporter=json --outputFile=$O/res.json" > $O/stdout.log 2> $O/stderr.log
echo "rc=$?" > $O/rc; grep -h -i "tentatives sortantes" $O/stdout.log $O/stderr.log | tail -1
