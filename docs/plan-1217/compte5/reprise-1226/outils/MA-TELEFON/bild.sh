# bild.sh "<message>" src=dest … : images vers captures/${ORD:-ruhe-1224} du bus
S=__SCRATCH__; cd $S/plan; M="$1"; shift; D=docs/plan-1217/planspiel-direkt-1223/captures/${ORD:-ruhe-1224}
for i in 1 2 3; do git fetch -q origin reprise/plan-1217 && git checkout -q --detach origin/reprise/plan-1217; mkdir -p $D; for x in "$@"; do python3 -c "import sys
from PIL import Image
Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=86)" "${x%%=*}" "$D/${x##*=}"; done
git add --sparse $D; git -c user.name=COMPTE4 -c user.email=compte4@bus commit -qm "$M"; git push -q origin HEAD:reprise/plan-1217 && break; done; git log -1 --format=%h; git show --stat --format= HEAD | tail -5
