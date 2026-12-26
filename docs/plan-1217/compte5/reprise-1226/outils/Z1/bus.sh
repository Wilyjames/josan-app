#!/bin/bash
# bus.sh <script python qui édite> <message> <chemin…> : édite des fichiers du bus sur sa dernière tête, commit, push ordinaire ; recommence si quelqu'un a poussé entre-temps
S=/tmp/claude-0/s/687327223214/scratchpad; ED=$1; MSG=$2; shift 2; cd /home/user/josan-app
for i in 1 2 3 4 5; do
 git fetch -q origin reprise/plan-1217 || exit 1; K=$(git rev-parse FETCH_HEAD); export GIT_INDEX_FILE=$S/bus.index; rm -f $GIT_INDEX_FILE; git read-tree $K; rm -rf $S/bustmp; mkdir -p $S/bustmp
 for f in "$@"; do mkdir -p $S/bustmp/$(dirname $f); git show $K:$f > $S/bustmp/$f 2>/dev/null; done
 (cd $S/bustmp && python3 -I $ED) || exit 1
 for f in "$@"; do b=$(git hash-object -w $S/bustmp/$f); git update-index --add --cacheinfo 100644,$b,$f; done
 T=$(git write-tree); C=$(printf '%s\n\n<lignes d attribution>\n' "$MSG" | git commit-tree $T -p $K); unset GIT_INDEX_FILE
 git diff --stat $K $C; git push -q origin $C:refs/heads/reprise/plan-1217 2>/dev/null && { echo "poussé $C"; exit 0; }; sleep 2
done; echo ECHEC; exit 1
