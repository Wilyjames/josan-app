# Probe: die Stadt nach allen Seiten verlängern, mit echten Häuserblöcken aus dem Bild, am Straßengitter ausgerichtet.
import sys, random, numpy as np
from PIL import Image, ImageDraw, ImageFilter
S='/tmp/claude-0/s/431028195639/scratchpad/'
im=Image.open(S+'final/stadt.webp').convert('RGB')
PX,PY=float(sys.argv[1]) if len(sys.argv)>1 else 287.0, float(sys.argv[2]) if len(sys.argv)>2 else 171.6
X0,Y0=6.0,15.0
mitte=lambda i,j:(X0+(i-j)/2*PX, Y0+(i+j+1)/2*PY)
# Genaue Lage: dunkelste Straßen suchen, fein
a=np.asarray(im.convert('L'),dtype=float)
def dunkel(px,py,cx,cy):
    s=0;n=0
    for (x0,x1,y0,y1) in ((1750,2360,60,500),(1450,2360,1250,1500),(260,620,60,330),(240,520,760,1080)):
        ys,xs=np.mgrid[y0:y1:2,x0:x1:2]; u=(xs-cx)/px+(ys-cy)/py; v=(ys-cy)/py-(xs-cx)/px; d=np.minimum(np.abs(u-np.round(u)),np.abs(v-np.round(v))); m=d<0.05; s+=a[y0:y1:2,x0:x1:2][m].sum(); n+=m.sum()
    return s/n
best=min((dunkel(px,py,cx,cy),px,py,cx,cy) for px in np.arange(286.0,288.6,.5) for py in np.arange(170.5,173.1,.5) for cx in range(0,13,2) for cy in range(5,26,2))
print('Gitter', [round(float(x),2) for x in best])
