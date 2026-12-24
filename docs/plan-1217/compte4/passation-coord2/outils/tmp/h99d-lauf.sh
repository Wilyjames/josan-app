cd /tmp/claude-0/s/431028195639/scratchpad/wt-h94
for p in /tmp/h99d-p.??; do echo "== $p $(date +%H:%M:%S)"; TZ=UTC nice npx vitest run --maxWorkers=2 --testTimeout=90000 $(cat $p) > $p.log 2>&1; grep -E "^ *(Test Files|Tests|Errors)|^ FAIL|^ ❯ .*failed" $p.log | sort -u | cut -c1-230; done; echo "FERTIG $(date +%H:%M:%S)"
