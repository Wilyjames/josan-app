: "${S:?Arbeitsordner setzen}"; cd $S/base22
while pgrep -f netz.mjs >/dev/null; do sleep 5; done
$S/lauf.sh z-ruhig-ci dist-66b tag checkin --modi zustumm --mal 20
$S/lauf.sh z-ruhig-nd dist-66b buero nichtdurch --modi zustumm --mal 20
node scripts/netz-1226/last.mjs 8 & L=$!
$S/lauf.sh z-last-ci dist-66b tag checkin --modi zustumm --mal 20
$S/lauf.sh z-last-nd dist-66b buero nichtdurch --modi zustumm --mal 20
kill $L
for f in z-ruhig-ci z-ruhig-nd z-last-ci z-last-nd; do echo "$f gut $(grep -c '^gut' $S/netz/$f.txt) rot $(grep -c '^ROT  ' $S/netz/$f.txt)"; grep -E "^ROT|^###" $S/netz/$f.txt; done
