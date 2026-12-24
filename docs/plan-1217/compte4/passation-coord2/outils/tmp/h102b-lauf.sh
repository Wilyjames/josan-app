cd /tmp/claude-0/s/431028195639/scratchpad/wt-hotma
for p in /tmp/h102b/e.??; do echo "== $(basename $p) $(date +%H:%M:%S)"; TZ=UTC nice npx vitest run --maxWorkers=3 --testTimeout=90000 $(cat $p) > $p.log 2>&1; grep -E "^ *(Test Files|Tests|Errors)|^ FAIL" $p.log | sort -u | cut -c1-260; done; echo "FERTIG $(date +%H:%M:%S)"
