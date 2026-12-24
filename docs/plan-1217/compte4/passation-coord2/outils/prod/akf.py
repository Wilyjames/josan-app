import numpy as np
from PIL import Image
S='/tmp/claude-0/s/431028195639/scratchpad/'
a=np.asarray(Image.open(S+'final/stadt.webp').convert('L'),dtype=float)
for name,(x0,x1,y0,y1) in {'oben rechts':(1760,2360,60,560),'unten':(500,2300,1130,1500),'oben links':(260,940,60,420),'links':(240,760,640,1080)}.items():
    p=a[y0:y1,x0:x1]; p=p-p.mean(); f=np.fft.fft2(p,s=(p.shape[0]*2,p.shape[1]*2)); c=np.fft.ifft2(f*np.conj(f)).real
    n=np.fft.ifft2(np.abs(np.fft.fft2(np.ones_like(p),s=(p.shape[0]*2,p.shape[1]*2)))**2).real; c=c/np.maximum(n,1); c/=c[0,0]
    H,W=c.shape; best=[]
    for dy in range(0,230):
        for dx in range(-330,331):
            if dx*dx+dy*dy<70*70: continue
            v=c[dy%H,dx%W]
            if v>0.12: best.append((v,dx,dy))
    best.sort(reverse=True); out=[]
    for v,dx,dy in best:
        if all(abs(dx-q[1])>14 or abs(dy-q[2])>10 for q in out): out.append((round(float(v),3),dx,dy))
        if len(out)>=9: break
    print(name,out)
