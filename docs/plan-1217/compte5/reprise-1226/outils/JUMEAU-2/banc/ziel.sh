cd /home/user/josan-app; S=/tmp/claude-0/s/419036702540/scratchpad; rm -f $S/z-*; split -n l/12 -d $S/ziel.txt $S/z-teil-
for f in $S/z-teil-*; do timeout 900 npx vitest run --maxWorkers=3 $(cat $f) </dev/null > $f.log 2>&1; echo "$(basename $f) rc $?" >> $S/z-stand.log; done
sed 's/\x1b\[[0-9;]*m//g' $S/z-teil-*.log | grep -E "^ FAIL|      Tests " | sort -u
