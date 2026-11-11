#!/bin/bash
# passage léger : relevé réécrit, attente, têtes, dernier commit dispoteam
cd "$(dirname "$0")"
echo '{"journal":[]}' | python3 maj.py; python3 render.py >/dev/null
./tour.sh ${1:-270}
git -C /home/user/josan-app fetch -q origin a/rev-dispoteam-1111; git -C /home/user/josan-app log -1 --format='dispoteam: %h %cd %s' --date=format:%H:%M origin/a/rev-dispoteam-1111 | cut -c1-170
echo '{"passage":0,"journal":[]}' | python3 maj.py; python3 rap2.py >/dev/null; python3 fen.py; python3 render.py
