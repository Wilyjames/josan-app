# mfertig.sh <branche> : gen, lint, commit
cd /tmp/claude-0/s/169228805995/scratchpad/basis || exit 1
F=src/__tests__/smart-assistent-1223/_komplemente.gen.js; git diff --name-only --diff-filter=U | grep -q komplemente && git checkout -q --ours $F; node scripts/smart-assistent-1223/komplemente.mjs | tail -1
grep -rlE '^(<<<<<<<|>>>>>>>) ' src scripts docs 2>/dev/null | head
npx eslint src/modules/assistent src/lib/assistent --quiet -f json 2>/dev/null | python3 -c "
import json,sys
for f in json.load(sys.stdin):
  for m in f['messages']:
    if m['ruleId'] in (None,'no-undef','no-redeclare','no-dupe-keys','no-import-assign','import/named'): print(f['filePath'][-60:],m['line'],m['message'][:120])"
git add src scripts 2>/dev/null; git commit -qm "Merge $1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4SrQsBUKMtFCMFascV3" && git log --oneline -1
