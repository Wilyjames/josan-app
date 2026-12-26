#!/bin/bash
# usage: bus-neu.sh "<message>" <script qui modifie> ; retente sur la dernière version, jamais de force-push
S=/tmp/claude-0/s/783197278975/scratchpad; cd $S/bus || exit 1
for i in 1 2 3 4 5; do git fetch -q origin reprise/plan-1217; git checkout -q --detach FETCH_HEAD || exit 1; F=$(bash -c "$2") || { echo "modif refusée"; exit 1; }
git add $F && git -c user.name=COMPTE4 -c user.email=compte4@bus commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4SuXaLqqNXyZAnDCXYs"; git push -q origin HEAD:reprise/plan-1217 2>/dev/null && { echo "poussé $(git rev-parse --short HEAD)"; exit 0; }; done; echo raté; exit 1
