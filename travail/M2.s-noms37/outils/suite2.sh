#!/bin/bash
# usage: suite2.sh <nom> <arbre>   (liste $S/<nom>-propres.txt, sorties $S/<nom>-out)
S=${S:?mettre S=<ton scratchpad> ; y copier piege/ (git archive 497c453ffc scripts/profils-1111) et les listes}
N=$1; A=$2; O=$S/$N-out; mkdir -p $O $S/$N-lots; cd $S/$N-lots && rm -f lot-* && split -l 300 -d -a 2 $S/$N-propres.txt lot-
for f in $S/$N-lots/lot-??; do n=$(basename $f); [ -f $O/$n.done ] && continue
  cd "$A" && TZ=Europe/Berlin env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING bash $S/piege/scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run --maxWorkers=4 --reporter=json --outputFile=$O/$n.json $(cat $f) > $O/$n.log 2>&1
  echo "rc=$?" >> $O/$n.log; grep -h "tentatives sortantes" $O/$n.log > $O/$n.done; done
echo FINI $N
