import sys
from PIL import Image
f=sys.argv[1]; hmax=int(sys.argv[2]) if len(sys.argv)>2 else 2400; von=int(sys.argv[3]) if len(sys.argv)>3 else 0; bis=int(sys.argv[4]) if len(sys.argv)>4 else 10**9
im=Image.open(f); w,h=im.size; bis=min(bis,h); i=0; y=von
while y<bis:
    c=im.crop((0,y,w,min(y+hmax,bis)))
    if w>900: c=c.resize((w//2,c.size[1]//2))
    n=f.rsplit('.',1)[0]+f"-t{i}.jpg"; c.save(n,quality=60); print(n,c.size); y+=hmax; i+=1
