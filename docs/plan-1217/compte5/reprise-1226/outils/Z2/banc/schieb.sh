#!/bin/bash
# schieb.sh <ref locale> <branche> [sha déjà sur le serveur…] : pousse par un petit dépôt à part ; jamais force.
set -e; L=/home/user/josan-app; P=/tmp/claude-0/s/169143086338/scratchpad/push.git; U=https://github.com/Wilyjames/josan-app
N=$(git -C $L rev-parse "$1^{commit}"); B=$2; shift 2
ALT=$(git ls-remote $U refs/heads/$B | cut -f1); BASIS="$ALT $*"
[ -d $P ] || { git init -q --bare $P; git -C $P remote add origin $U; git -C $P config gc.auto 0; git -C $P config maintenance.auto false; git -C $P config remote.origin.promisor true; git -C $P config remote.origin.partialclonefilter blob:none; }
git -C $P fetch -q --depth=1 --filter=blob:none origin $BASIS
{ echo $N; for b in $BASIS; do echo "^$b"; done; } | git -C $L pack-objects --revs --stdout -q | git -C $P index-pack --stdin --fix-thin >/dev/null
git -C $P push origin $N:refs/heads/$B 2>&1 | tail -1
git ls-remote $U refs/heads/$B
