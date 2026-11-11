#!/bin/bash
# Table des têtes de toutes les branches a/* sur origin (lue par git, fait foi)
S=/tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad
cd /home/user/josan-app/.claude/worktrees/train28
git fetch origin --prune -q 2>/dev/null
{ echo "# TÊTES DE TOUTES LES BRANCHES a/* — relevé git du $(date -u +%d.%m\ %H:%MZ)"; echo "branche | tête | heure UTC du commit | RAPPORT racine | sujet"; echo "---|---|---|---|---"
git for-each-ref --sort=-committerdate refs/remotes/origin/a --format='%(refname:short)|%(objectname:short=10)|%(committerdate:format-local:%d.%m %H:%M)|%(subject)' | while IFS='|' read b h d s; do n=${b#origin/}; r=non; git cat-file -e "$b:RAPPORT-${n//\//-}.md" 2>/dev/null && r=oui; echo "$n | $h | $d | $r | ${s:0:90}"; done; } > $S/chefs/TETES-1111.md
wc -l < $S/chefs/TETES-1111.md
