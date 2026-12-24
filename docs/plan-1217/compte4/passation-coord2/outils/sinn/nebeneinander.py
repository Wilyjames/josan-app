# nebeneinander.py <ziel.png> <hoehe> <bild…> : Bilder in gleicher Höhe nebeneinander
import sys
from PIL import Image
z,H,L=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
r=[]
for f in L:
    i=Image.open(f).convert('RGB'); r.append(i.resize((int(i.width*H/i.height),H)))
o=Image.new('RGB',(sum(i.width for i in r)+20*(len(r)-1),H),'white'); x=0
for i in r: o.paste(i,(x,0)); x+=i.width+20
o.save(z); print(o.size)
