#!/bin/bash
# bus.sh <scratchpad> : prend le bus (branche reprise/plan-1217, seulement docs/plan-1217) dans <scratchpad>/bus.
set -e
S=$1; [ -d "$S" ] || { echo "dossier absent : $S"; exit 1; }
cd "${APP:-/home/user/josan-app}"
git fetch -q origin "+refs/heads/reprise/plan-1217:refs/remotes/origin/reprise/plan-1217"
if [ ! -e "$S/bus/.git" ]; then git worktree add -q --no-checkout --detach "$S/bus" origin/reprise/plan-1217; git -C "$S/bus" sparse-checkout set docs/plan-1217; git -C "$S/bus" checkout -q --detach origin/reprise/plan-1217
else git -C "$S/bus" merge -q --no-edit origin/reprise/plan-1217; fi
echo "bus prêt : $S/bus @ $(git -C "$S/bus" rev-parse --short HEAD)"
