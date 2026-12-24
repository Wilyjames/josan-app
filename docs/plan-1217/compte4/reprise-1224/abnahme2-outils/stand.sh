#!/bin/bash
# stand.sh <dir> <ab n> : die Kernzeilen je Schritt
for f in $(ls $1/out-*.txt | sort -t- -k3 -V); do n=${f##*out-}; n=${n%.txt}; [ $n -ge $2 ] && { echo "== $(basename $1) $n"; grep -vE '^\[\{|^- Summe|^\+ Summe' $f | cut -c1-${3:-420}; }; done; true
