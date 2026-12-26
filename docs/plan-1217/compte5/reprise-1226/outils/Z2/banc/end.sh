S=/tmp/claude-0/s/169143086338/scratchpad; bash $S/alles.sh; bash $S/diebe.sh dieb; python3 -P $S/diebe.py | sed 's/ohne:.*| neu/neu/' | cut -c1-330
cd $S/zahl; git checkout -q --detach $(git -C $S/a1 rev-parse HEAD); bash $S/baue.sh
