cd /tmp/claude-0/s/431028195639/scratchpad/wt-h94
for t in 00 01 02 03; do
  NODE_OPTIONS=--max-old-space-size=3000 TZ=UTC nice timeout 900 npx vitest run --maxWorkers=2 --testTimeout=90000 $(cat /tmp/h99b-teil-$t) > /tmp/claude-0/s/431028195639/scratchpad/prod/h99b-$t.txt 2>&1
  echo "TEIL $t FERTIG $(date +%H:%M:%S)" >> /tmp/claude-0/s/431028195639/scratchpad/prod/h99b-stand.txt
done
TZ=UTC nice timeout 900 npx vitest run --maxWorkers=1 --testTimeout=90000 $(cat /tmp/h99b-chrom.txt) > /tmp/claude-0/s/431028195639/scratchpad/prod/h99b-chrom.txt 2>&1
echo "CHROMIUM FERTIG $(date +%H:%M:%S)" >> /tmp/claude-0/s/431028195639/scratchpad/prod/h99b-stand.txt
NODE_OPTIONS=--max-old-space-size=6000 TZ=UTC nice timeout 900 npx vitest run --maxWorkers=1 --testTimeout=300000 src/__tests__/lauf4/liens.test.js > /tmp/claude-0/s/431028195639/scratchpad/prod/h99b-liens.txt 2>&1
echo "ALLE FERTIG $(date +%H:%M:%S)" >> /tmp/claude-0/s/431028195639/scratchpad/prod/h99b-stand.txt
