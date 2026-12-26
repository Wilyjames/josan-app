#!/bin/bash
# bus.sh "message" fichiers... — commit, réunit, pousse le bus (jamais force)
S=/tmp/claude-0/s/495367053274/scratchpad; cd $S/bw; G="git -c user.name=COMPTE4 -c user.email=compte4@bus -c gc.auto=0"
T=$'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01UVC4StVghnfMoJC7u2kcZV'
M="$1"; shift; [ $# -gt 0 ] && git add -- "$@" && { git diff --cached --quiet || $G commit -q -m "$M$T"; }
for i in 1 2 3 4 5; do git fetch -q origin reprise/plan-1217; $G merge -q --no-edit origin/reprise/plan-1217 || { git status --short | grep -E '^(UU|AA)'; exit 2; }; git push -q origin HEAD:reprise/plan-1217 2>/dev/null && { echo "poussé $(git rev-parse --short=11 HEAD)"; exit 0; }; sleep 2; done; echo ECHEC; exit 1
