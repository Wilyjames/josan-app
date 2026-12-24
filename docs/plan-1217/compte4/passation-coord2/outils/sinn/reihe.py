import sys
from PIL import Image
aus,spalten,f=sys.argv[1],int(sys.argv[2]),sys.argv[4:]; k=float(sys.argv[3])
ims=[Image.open(x+'.png').convert('RGB') for x in f]; ims=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in ims]
z=[ims[i:i+spalten] for i in range(0,len(ims),spalten)]; W=max(sum(i.width+8 for i in r) for r in z); H=sum(max(i.height for i in r)+8 for r in z)
o=Image.new('RGB',(W,H),(70,70,70)); y=0
for r in z:
    x=0
    for i in r: o.paste(i,(x,y)); x+=i.width+8
    y+=max(i.height for i in r)+8
o.save(aus); print(o.size)
