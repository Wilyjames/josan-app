#!/usr/bin/env bash
cd /home/user/josan-app
git ls-files | grep -v -E '^(docs/AUTOPILOT|dist/|node_modules/)' | grep -E '\.(js|jsx|mjs|cjs|ts|tsx|html|json|sh|ps1|css|md)$' > /tmp/claude-0/s/all.txt
while read f; do
  b=$(basename "$f"); n=${b%.*}; d=$(dirname "$f")
  # motif : chemin d'import qui finit par le nom (avec ou sans extension), ou index.js d'un dossier
  if [ "$n" = "index" ]; then pat="$(basename "$d")(/index(\.js)?)?[\"'\`]"; else pat="[/\"'\`]${n}(\.[a-z]+)?[\"'\`]"; fi
  hits=$(xargs -a /tmp/claude-0/s/all.txt grep -l -E "$pat" 2>/dev/null | grep -v -x "$f")
  t=$(echo "$hits" | grep -c -E '__tests__|\.test\.|\.spec\.' ); s=$(echo "$hits" | grep -c -E '^scripts/'); c=$(echo "$hits" | grep -v -E '__tests__|\.test\.|\.spec\.|^scripts/|^docs/|\.md$' | grep -c .); dd=$(echo "$hits" | grep -c -E '^docs/|\.md$')
  ex=$(echo "$hits" | grep -v -E '__tests__|\.test\.|\.spec\.|^scripts/|^docs/|\.md$' | head -2 | tr '\n' ' ')
  et=$(echo "$hits" | grep -E '__tests__|\.test\.|\.spec\.|^scripts/' | head -1)
  echo -e "$f\ttests=$t\tscripts=$s\tsrc_autre=$c\tdocs=$dd\t$ex\t$et"
done < /tmp/claude-0/s/nonatteints.txt
