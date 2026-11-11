Q="psql -h /tmp/pg424 -p 54424 -U postgres"; D=/tmp/pg424/r33; M=/tmp/pg424/rev33
$Q -d postgres -qc "drop database if exists k33" -c "create database k33 template k"
$Q -d k33 -tA -f /tmp/pg424/snap.sql > $D/s0.txt
prev=$D/s0.txt
for f in $(ls $M/*.sql | sort); do v=$(basename $f | cut -c1-14)
  $Q -d k33 -q -v ON_ERROR_STOP=1 -f $f > $D/$v.pose.out 2>&1; rc=$?
  $Q -d k33 -tA -v ON_ERROR_STOP=1 -f /tmp/pg424/snap.sql > $D/$v.snap
  diff $prev $D/$v.snap > $D/$v.diff; nd=$(grep -c '^[<>]' $D/$v.diff)
  $Q -d k33 -q -v ON_ERROR_STOP=1 -f $f > $D/$v.rejeu.out 2>&1; rr=$?
  $Q -d k33 -tA -v ON_ERROR_STOP=1 -f /tmp/pg424/snap.sql > $D/$v.snap2
  diff $D/$v.snap $D/$v.snap2 > $D/$v.rdiff; nr=$(grep -c '^[<>]' $D/$v.rdiff)
  echo "$v pose=$rc diff=$nd rejeu=$rr rejeu_diff=$nr"
  prev=$D/$v.snap2
done
