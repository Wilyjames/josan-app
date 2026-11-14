#!/bin/bash
S=/tmp/claude-0/-home-user-josan-app/90b1b747-d1be-53e5-b2f7-7416336a0dfa/scratchpad
cd ~/bus
B=$(cat $S/branches.txt); declare -A H
for b in $B; do H[$b]=$(git -C /home/user/josan-app ls-remote origin refs/heads/$b | cut -c1-40); done
LAST=$(cat $S/last-ts)
for t in $(seq 30); do
  git pull -q --rebase 2>/dev/null
  new=$(BUS_DIR=$HOME/bus node outils/bus.mjs lire --moi A.mig 2>&1 | grep -E '^2026' | awk -v L="$LAST" '{ if (substr($1,1,16) > L) print }')
  if [ -n "$new" ]; then date -u; echo CHANGEMENT; echo "$new"; exit 0; fi
  for b in $B; do
    h=$(git -C /home/user/josan-app ls-remote origin refs/heads/$b | cut -c1-40)
    if [ "$h" != "${H[$b]}" ]; then
      git -C /home/user/josan-app fetch -q origin $b 2>/dev/null
      if [ -n "${H[$b]}" ] && git -C /home/user/josan-app diff --quiet ${H[$b]} $h -- supabase/migrations/ 2>/dev/null; then H[$b]=$h; else date -u; echo "BRANCHE $b $h"; exit 0; fi
    fi
  done
  sleep 60
done
date -u; echo CALME
