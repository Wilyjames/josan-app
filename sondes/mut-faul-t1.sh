#!/bin/bash
# usage: run.sh file perl-expr name testfiles...
f=$1; e=$2; n=$3; shift 3
cp $f /tmp/claude-0/mut/orig
perl -0pi -e "$e" $f
if cmp -s $f /tmp/claude-0/mut/orig; then echo "$n NON-APPLIQUÉ"; exit; fi
timeout 200 npx vitest run "$@" >/tmp/claude-0/mut/$n.log 2>&1; r=$?
cp /tmp/claude-0/mut/orig $f
[ $r -ne 0 ] && echo "$n TUÉ" || echo "$n SURVIT"
