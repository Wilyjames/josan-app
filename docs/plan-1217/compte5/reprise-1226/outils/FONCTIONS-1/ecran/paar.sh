#!/bin/bash
# paar.sh <drole> <breite> <seite> [maxhoehe]  → b/paar-<drole>-<seite>-<breite>-tN.jpg (links 22.12., rechts heute)
S=/tmp/claude-0/s/690000890703/scratchpad; n="$1-$3-$2"
$S/shot.sh 4822 $1 $2 $3 $S/b/p-$n-a.jpg >/dev/null & $S/shot.sh 4807 $1 $2 $3 $S/b/p-$n-z.jpg >/dev/null; wait
python3 - "$S/b/p-$n-a.jpg" "$S/b/p-$n-z.jpg" "$S/b/paar-$n" "${4:-6000}" <<'PY'
import sys
from PIL import Image
a=Image.open(sys.argv[1]); z=Image.open(sys.argv[2]); mh=int(sys.argv[4])
w=a.size[0]; f=1 if w<=420 else (0.5 if w<=1500 else 0.38)
def sk(i): return i.resize((int(i.size[0]*f),int(i.size[1]*f))) if f!=1 else i
a=sk(a.crop((0,0,a.size[0],min(a.size[1],mh)))); z=sk(z.crop((0,0,z.size[0],min(z.size[1],mh))))
h=max(a.size[1],z.size[1]); o=Image.new('RGB',(a.size[0]+z.size[0]+12,h),'white'); o.paste(a,(0,0)); o.paste(z,(a.size[0]+12,0))
i=0; y=0
while y<h:
    c=o.crop((0,y,o.size[0],min(y+1500,h))); c.save(f"{sys.argv[3]}-t{i}.jpg",quality=62); print(f"{sys.argv[3]}-t{i}.jpg",c.size); y+=1500; i+=1
print('Höhen',Image.open(sys.argv[1]).size[1],Image.open(sys.argv[2]).size[1])
PY
