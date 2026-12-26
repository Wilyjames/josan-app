cd /home/user/bus; c=$(git rev-parse HEAD)
for i in 1 2 3 4; do git push -q origin HEAD:reprise/plan-1217 2>/dev/null && { echo ok $(git rev-parse --short HEAD); exit 0; }
git fetch -q --depth 15 origin reprise/plan-1217; git checkout -q FETCH_HEAD; git cherry-pick $c >/dev/null 2>&1 || { echo KONFLIKT; exit 2; }; done; exit 1
