# fin.sh <nom> <ref> : listes générées, contrôle, commit, is-ancestor, push
S=/tmp/claude-0/s/911395055093/scratchpad; cd $S/basis || exit 1
for f in $(git diff --name-only --diff-filter=U | grep -E '(_komplemente\.gen\.js|fichenIndex\.json|katalog-wily-1224\.json|LIENS-PLAN\.json)$'); do git checkout -q --ours -- $f; done
if [ -n "$(git diff --name-only --diff-filter=U | xargs -r grep -lE '^(<<<<<<<|>>>>>>>|\|\|\|\|\|\|\|) ')" ]; then echo "RESTE DES CONFLITS"; exit 1; fi
node scripts/smart-assistent-1223/komplemente.mjs | tail -1; node scripts/zwilling-fichen-index.mjs | tail -1
node scripts/v10/lauf4/liens.mjs --plan | tail -1
CH=$( (git diff --name-only HEAD -- src scripts docs; git ls-files -o --exclude-standard src scripts docs) | sort -u); echo "$CH" | xargs -d '\n' -r ls -d 2>/dev/null | grep -vE '\.(png|jpg|gz|bin|onnx)$' | xargs -d '\n' -r grep -lE '^(<<<<<<<|>>>>>>>) ' && { echo MARQUES; exit 1; }
JS=$(echo "$CH" | grep -E '\.(js|jsx|mjs)$' | grep -v gen.js | xargs -d '\n' -r ls -d 2>/dev/null); [ -z "$JS" ] || npx eslint --quiet -f json $JS 2>$S/eslint.err | python3 -c "
import json,sys
n=0
for f in json.load(sys.stdin):
  for m in f['messages']:
    if m['ruleId'] in (None,'no-undef','no-redeclare','no-dupe-keys','no-import-assign','import/named'): n+=1; print('LINT',f['filePath'][-70:],m['line'],m['message'][:140])
print('lint fautes',n); sys.exit(1 if n else 0)" || exit 1
git add src scripts docs && git commit -qm "Zug 69 Wily : + $1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013TyqLJ6wKRnNWaeRyr47cK" || exit 1
git merge-base --is-ancestor $2 HEAD && echo "ANCETRE OUI $1" || { echo "ANCETRE NON"; exit 1; }
git log --oneline -1; git status -s | head -5
