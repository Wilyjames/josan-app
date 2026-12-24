#!/bin/bash
# commit.sh <arbre> <message> <fichiers…>
T=$1; M=$2; shift 2
cd /tmp/claude-0/s/175307148271/scratchpad/$T || exit 1
git add -- "$@" || exit 1
git -c user.name=COMPTE4 -c user.email=compte4@bus commit -q -m "$M" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_016ocQJaDu4itv5tfYTD75QZ" -- "$@" && git log --oneline -1 --stat | head -6
