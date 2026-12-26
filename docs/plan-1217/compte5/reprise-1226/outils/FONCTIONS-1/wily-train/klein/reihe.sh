#!/bin/bash
# eimer dim runden lr boost bits
cd "$(dirname "$0")"
while read a; do [ -z "$a" ] && continue; echo "# $a"; set -- $a; nice -n 10 ./lern $1 $2 $3 $4 $5 2 $6; done >> reihe.log 2>&1 <<L
32768 84 9 0.5 1 8
131072 84 9 0.5 1 8
262144 84 9 0.5 1 4
32768 168 9 0.5 1 8
32768 84 20 0.5 1 8
32768 84 9 0.5 3 8
131072 128 18 0.5 1 4
L
echo fini >> reihe.log
