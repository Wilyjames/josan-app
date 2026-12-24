S=/tmp/claude-0/s/785260397429/scratchpad; cd $S/h98; rm -f $S/sh-*.log
split -n l/8 $S/gl.txt $S/gp-
for f in $S/gp-??; do npx vitest run --maxWorkers=3 $(cat $f) > $S/sh-${f##*-}.log 2>&1; done; echo FERTIG
grep -ahE "^ FAIL|Tests " $S/sh-*.log | sort -u | cut -c1-200
