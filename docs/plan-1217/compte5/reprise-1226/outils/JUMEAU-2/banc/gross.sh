cd /home/user/josan-app; S=/tmp/claude-0/s/419036702540/scratchpad; rm -f $S/gross-*.log
for i in 1 2 3 4 5 6 7 8; do timeout 1500 npx vitest run --shard=$i/8 --maxWorkers=3 </dev/null > $S/gross-$i.log 2>&1; echo "Teil $i rc $?" >> $S/gross-stand.log; done
sed 's/\x1b\[[0-9;]*m//g' $S/gross-*.log | grep -E "^ FAIL|      Tests " | sort -u
