#!/bin/bash
# mut.sh ID FILE PERL_EXPR TESTS...
cd /tmp/claude-0/-home-user-josan-app/9d37302e-cf6f-5ce4-aca7-85c234d6ce7b/scratchpad/arbre
id=$1; f=$2; e=$3; shift 3
perl -0pi -e "$e" "$f"
if git diff --quiet -- "$f"; then echo "$id NON-APPLIQUÉ"; exit; fi
out=$(timeout 600 npx vitest run --maxWorkers=3 "$@" 2>&1 | grep -E 'Tests ' | tail -1)
git checkout -q -- "$f"
case "$out" in *failed*) echo "$id TUÉ : $out";; *) echo "$id SURVIT : $out";; esac
