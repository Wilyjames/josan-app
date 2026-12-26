#!/bin/bash
# tag.sh <rechner> <bau> <tag>
d=$(mktemp -d); f=$d/z.json; for i in $(seq 1 200); do o=$(node /tmp/claude-0/s/687327223214/scratchpad/nacht/ruf.mjs $1 $2 $f $3) || { echo "$o"; break; }; echo "$o"; node -e 'const z=JSON.parse(require("fs").readFileSync(process.argv[1]));process.exit(z.proben.length<=z.teile.length?0:1)' $f && break; done; cp $f /tmp/claude-0/s/687327223214/scratchpad/nacht/letzter-$2.json; rm -r $d
