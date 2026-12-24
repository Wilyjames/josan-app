S=/tmp/claude-0/s/431028195639/scratchpad; cd $S/wt-h94
for f in /tmp/h99c-paket-*; do echo "== $f $(date +%H:%M:%S)"; TZ=UTC nice npx vitest run --maxWorkers=2 --testTimeout=90000 $(cat $f) > $f.aus 2>&1; grep -E "^ *(FAIL|×)|Test Files|     Tests" $f.aus | sort -u | cut -c1-260 | head -20; done; echo "ENDE $(date +%H:%M:%S)"
