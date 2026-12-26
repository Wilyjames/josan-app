S=/tmp/claude-0/s/941201548191/scratchpad
for d in app-serie app; do cd /home/user/$d; npx vitest run $(cat $S/rotdat.txt) --maxWorkers=2 --no-color --reporter=json --outputFile=$S/vgl-$d.json > $S/vgl-$d.log 2>&1; done; echo fertig > $S/vgl.txt
