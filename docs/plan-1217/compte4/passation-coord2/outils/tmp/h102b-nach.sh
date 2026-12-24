cd /tmp/claude-0/s/431028195639/scratchpad/wt-h94
until grep -q FERTIG /tmp/claude-0/s/431028195639/scratchpad/prod/h102b-proben2.txt; do sleep 3; done
echo "== e.17b $(date +%H:%M:%S)"; TZ=UTC nice npx vitest run --maxWorkers=3 --testTimeout=90000 $(cat /tmp/h102b/e.17b) > /tmp/h102b/e.17b.log 2>&1; grep -E "^ *(Test Files|Tests|Errors)|^ FAIL" /tmp/h102b/e.17b.log | sort -u | cut -c1-260; echo "FERTIG2 $(date +%H:%M:%S)"
