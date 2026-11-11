#!/bin/bash
# usage : g7pass.sh <secondes d'attente> — attend, puis montre les têtes qui ont bougé (parcours 071-100 + branches propriétaires) et les commits neufs qui citent une faute du groupe
D=/tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad/chefs
R=/home/user/josan-app
T=$(( $(date +%s) + ${1:-300} )); until [ $(date +%s) -ge $T ]; do sleep 20; done
git -C $R ls-remote origin 'refs/heads/a/parcours-0[7-9]*-1111' 'refs/heads/a/parcours-100-1111' 'refs/heads/a/rev-*-1111' 'refs/heads/a/corr-*-1111' 'refs/heads/a/lot-*-1111' 'refs/heads/a/mod-lib-1111' | awk '{print substr($1,1,10), substr($2,12)}' | sort -k2 > $D/g7-heads.new
touch $D/g7-heads.old
echo "== $(date -u +%H:%MZ) têtes changées :"
join -1 2 -2 2 -a 2 -e NEUF -o 2.2,1.1,2.1 $D/g7-heads.old $D/g7-heads.new | awk '$2!=$3' | while read b o n; do
  echo "$b $o -> $n"
  case $b in a/parcours-*) ;; *) [ "$o" != NEUF ] && git -C $R fetch -q origin $b 2>/dev/null && git -C $R log --oneline $o..FETCH_HEAD 2>/dev/null | grep -E "P0(7[1-9]|8[0-9]|9[0-9])|P100|planMerge|parcours (0?7[1-9]|0?8[0-9]|0?9[0-9]|100)|planung\.js" | cut -c1-200 | sed 's/^/    /';; esac
done
cp $D/g7-heads.new $D/g7-heads.old
