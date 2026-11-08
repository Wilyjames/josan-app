#!/bin/bash
# usage: coq.sh <worktree> <sha> <outdir> <port> [pass]
S=/tmp/claude-0/-home-user-josan-app/ef5be8b7-c90f-5276-99f1-dec6981f2f9e/scratchpad
export NODE_PATH=/home/user/josan-app/node_modules
W=$1; SHA=$2; O=$3; PORT=$4
mkdir -p $O; cd $W || exit 1
git checkout -q --detach $SHA || exit 1
echo "== $SHA App $(wc -l < src/legacy/App.jsx) roles $(wc -l < src/lib/roles.js 2>/dev/null) styles $(wc -l < src/styles.js)"
pkill -f "vite --port $PORT" ; sleep 1
(npx vite --port $PORT --strictPort > $O/vite.log 2>&1 &)
until curl -s -o /dev/null http://localhost:$PORT/; do sleep 1; done
R=$S/pal/maquettes/palette/ecrans
cap() { # name iso tab ref mode
  local n=$1 iso=$2 tab=$3 ref=$4 mode=$5
  for pass in 1 2; do
    if [ $mode = ph ]; then node scripts/maquette/coque-schirm.cjs $O/$n-$pass.png $iso $tab 390 $PORT 530/390 >/dev/null 2>&1
    else node scripts/maquette/coque-schirm.cjs $O/$n-$pass.png $iso $tab 1285 $PORT 1.069 >/dev/null 2>&1
      python3 -c "
from PIL import Image
r=Image.open('$R/$ref.png'); a=Image.open('$O/$n-$pass.png'); a.resize((r.size[0], round(a.size[1]*r.size[0]/a.size[0])), Image.LANCZOS).save('$O/$n-$pass.png')"
    fi
    echo "$n p$pass $(node $S/ecart-bandes-new.cjs $R/$ref.png $O/$n-$pass.png /dev/null --tolerance 3 | tail -1 | cut -c14-21)"
  done
}
cap heute-vor 2026-11-09T06:40:00+01:00 heute heute-vor ph
cap heute-waehrend 2026-11-09T11:30:00+01:00 heute heute-waehrend ph
cap heute-nach 2026-11-09T16:30:00+01:00 heute heute-nach ph
cap heute-frei 2026-11-08T08:00:00+01:00 heute heute-frei ph
cap dk-heute 2026-11-09T11:30:00+01:00 heute dk-heute dk
cap tank 2026-11-09T10:00:00+01:00 tank tank ph
cap dk-tank 2026-11-09T10:00:00+01:00 tank dk-tank dk
cap material 2026-11-09T10:00:00+01:00 material material ph
cap dk-material 2026-11-09T10:00:00+01:00 material dk-material dk
cap team 2026-11-09T06:30:00+01:00 team team ph
echo FIN
