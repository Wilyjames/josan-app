# probe.sh <base> : réunion à blanc de toute la file (sans les lots retenus), poussée sur coord2/probe-ganze-reihe
S=/tmp/claude-0/s/500686123543/scratchpad; L=$S/prod/lots; cd $S/wt-lot; git checkout -q --detach $1
for s in $(grep -vxFf $L/fertig.txt $L/reihe.txt | sed 's/^#WARTE3 //' | grep '|' | grep -v '^#' | cut -d'|' -f1); do o=$(bash $S/prod/merge1.sh $s 2>&1) && { git diff --cached --quiet && echo "$s LEER"; git -c user.name=C -c user.email=c@b commit -qm "probe $s"; } || { echo "$s $(echo "$o"|tail -1|cut -c1-500)"; git merge --abort; }; done
git tag -f probe-ganz >/dev/null; git rev-parse --short=11 HEAD
