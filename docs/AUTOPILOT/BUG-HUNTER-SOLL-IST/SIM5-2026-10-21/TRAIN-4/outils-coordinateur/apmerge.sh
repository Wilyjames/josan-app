# apmerge.sh file theirs_rev : both sides 1:1 in body + appended at end -> body 3-way + ours tail + theirs tail
f=$1; T=$2; cd /home/user/wt-t4; B=$(git merge-base HEAD $T); t=$(mktemp -d)
git show $B:$f > $t/base; git show HEAD:$f > $t/ours; git show $T:$f > $t/theirs
L=$(wc -l < $t/base)
head -n $L $t/ours > $t/ob; head -n $L $t/theirs > $t/tb
git merge-file -p $t/ob $t/base $t/tb > $t/body; rc=$?
{ cat $t/body; tail -n +$((L+1)) $t/ours; tail -n +$((L+1)) $t/theirs; } > $f
echo "$f body-conflicts=$rc lines=$(wc -l < $f)"
