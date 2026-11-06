#!/bin/bash
# usage: fusion-rejeu.sh <ref-lot>  — arbre FUSIONNÉ droits-fuites + lot, puis bancs droits-fuites + mes bancs A1/A6 + bancs du lot
set -e
W=/home/user/fusion
cd /home/user/josan-app && git fetch -q origin coord/droits-fuites
[ -d $W ] || { git worktree add -q --detach $W origin/coord/droits-fuites; ln -s /home/user/josan-app/node_modules $W/node_modules; }
cd $W && git reset -q --hard && git clean -qfd -e node_modules && git checkout -q --detach origin/coord/droits-fuites
for LOT in "$@"; do git -c user.email=a@b -c user.name=rejeu merge -q --no-edit $LOT 2>&1 | tail -3; if git diff --name-only --diff-filter=U | grep -q .; then echo "CONFLIT $LOT"; git diff --name-only --diff-filter=U; exit 1; fi; done
mkdir -p src/__tests__/audit-notif && cp /home/user/audit-notif/bancs/a1-glocke-ma-an-kollegen-pglite.test.js /home/user/audit-notif/bancs/a6-glocke-zurueckziehen-fuer-alle-pglite.test.js src/__tests__/audit-notif/
LOTB=$(git diff --name-only origin/coord/droits-fuites HEAD | grep -E "test\.(js|jsx)$" | tr '\n' ' ')
timeout 900 npx vitest run src/__tests__/droits-fuites src/__tests__/audit-notif $LOTB 2>&1 | grep -E "×|Test Files|Tests " | head -30
