S=${S:?scratchpad}; cd ${WT}; L=$1; O=$2; mkdir -p $O
while read f; do k=$(echo $f | tr '/' '_'); TZ=UTC timeout 1500 node --import $S/wache/paie-garde.wache.mjs node_modules/.bin/vitest run "$f" --maxWorkers=1 > $O/$k.UTC.log 2>&1; rc=$?
 t=$(grep -E '^\s+Tests ' $O/$k.UTC.log | tail -1 | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' '); w=$(grep -o '\[wache\][^\n]*' $O/$k.UTC.log | tail -1); echo "UTC rc=$rc $f |$t| $w" >> $O/resume.txt; done < $L; echo FIN >> $O/resume.txt
