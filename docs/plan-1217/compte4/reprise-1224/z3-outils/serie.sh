cd /home/user/josan-app; S=/tmp/claude-0/s/058045159687/scratchpad; rm -f $S/serie-*.log
for i in 1 2 3 4 5 6 7 8; do npx vitest run src/__tests__ --shard=$i/8 --maxWorkers=2 > $S/serie-$i.log 2>&1; echo "$i exit $?"; grep -aE "Tests |Test Files|^ FAIL|Worker|Unhandled|out of memory" $S/serie-$i.log | sort -u | cut -c1-260; done
