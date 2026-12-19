# banc.sh liste sortie : chaque fichier seul, UTC puis Berlin, sous wache
S=${S:?scratchpad}; cd ${WT:-$S/wt-n}; L=$1; O=$2; mkdir -p $O
while read f; do [ -z "$f" ] && continue; k=$(echo $f | tr '/' '_')
 for tz in UTC Europe/Berlin; do z=${tz##*/}
  TZ=$tz timeout 1500 node --import $S/wache/paie-garde.wache.mjs node_modules/.bin/vitest run "$f" --maxWorkers=1 > $O/$k.$z.log 2>&1; rc=$?
  t=$(grep -E '^\s+Tests ' $O/$k.$z.log | tail -1 | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' '); w=$(grep -o '\[wache\][^\n]*' $O/$k.$z.log | tail -1)
  echo "$z rc=$rc $f |$t| $w" >> $O/resume.txt
 done; done < $L
echo FIN >> $O/resume.txt
