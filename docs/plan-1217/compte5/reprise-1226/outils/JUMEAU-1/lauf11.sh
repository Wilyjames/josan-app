: > m11l.txt; for i in 1 2 3; do for x in r0 r1; do bash neu.sh master >/dev/null; sleep 20; bash p5l.sh a $x.js >/dev/null; bash p5l.sh t m11.js > m11-$x-$i.txt; done; done
