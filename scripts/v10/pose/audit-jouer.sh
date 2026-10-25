set -u
S="/c/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/610af80a-e578-4fd2-b242-df6afc848bd9/scratchpad"
cd /c/Users/wilfr/AppData/Local/Temp/josan-train2
mkdir -p "$S/audit/sorties"
echo "ARBRE $(git rev-parse --short HEAD)   DEBUT $(date '+%H:%M:%S')"
for f in "$S"/audit/sondes/*.sql; do
  n=$(basename "$f" .sql)
  titre=$(head -1 "$f" | sed 's/^-- //')
  out="$S/audit/sorties/$n.txt"
  node "$S/prod/lire.mjs" "$f" > "$out" 2>&1
  rc=$?
  tete=$(head -1 "$out" | cut -c1-110)
  printf "%-4s rc=%s  %-62s | %s
" "$n" "$rc" "$(echo "$titre" | cut -c1-62)" "$tete"
done
echo "FIN $(date '+%H:%M:%S')"
