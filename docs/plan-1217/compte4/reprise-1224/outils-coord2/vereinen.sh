#!/bin/bash
# vereinen.sh <sha> <satz> : merges <sha> in wt-lot ; only the generated critical-css file may conflict, it is regenerated
S=/tmp/claude-0/s/500686123543/scratchpad; cd $S/wt-lot || exit 1; F=scripts/lib/css-kritisch-1221.gen.json; G=(git -c user.name=COORD2 -c user.email=coord2@bus)
"${G[@]}" merge --no-ff --no-commit $1 >/dev/null 2>&1; U=$(git diff --name-only --diff-filter=U)
[ -z "$U" ] || [ "$U" = "$F" ] || { echo "KONFLIKT $U"; exit 1; }
[ -z "$U" ] || git checkout --ours $F 2>/dev/null
node scripts/c2-vitesse/css-kritisch.mjs --erneuern | tail -1; node scripts/c2-vitesse/css-kritisch.mjs --pruefen >/dev/null || { echo "CSS pas à jour"; exit 1; }
git add $F; "${G[@]}" commit -q -m "$2" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_016ocQJaXzk5qXWbQ3U1xDaM"; git rev-parse HEAD
