import sys, os
from PIL import Image
import numpy as np

SH = "/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/shots"

def classify(arr):
    r,g,b = arr[...,0].astype(int), arr[...,1].astype(int), arr[...,2].astype(int)
    navy  = (b > r+20) & (r < 60) & (g < 80) & (b < 120)
    white = (r >= 252) & (g >= 252) & (b >= 252)
    ivory = (abs(r-250)<=3) & (abs(g-248)<=3) & (abs(b-244)<=3)
    beige = (r>=236)&(r<=246)&(g>=228)&(g<=240)&(b>=210)&(b<=228)&(r-b>=10)
    gold  = (r>=150)&(r<=200)&(g>=120)&(g<=165)&(b>=40)&(b<=100)
    dark  = (r<40)&(g<40)&(b<50)
    return navy, white, ivory, beige, gold, dark

def segments(mask_row, name):
    # mask_row : bool per y
    segs=[]; start=None
    for y,v in enumerate(mask_row):
        if v and start is None: start=y
        if not v and start is not None:
            segs.append((start,y-1)); start=None
    if start is not None: segs.append((start,len(mask_row)-1))
    return [(a,b) for a,b in segs if b-a>=4]

def analyse(path, x0, x1, scale=1):
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im)
    H,W,_ = arr.shape
    col = arr[:, x0:x1, :]
    navy, white, ivory, beige, gold, dark = classify(col)
    n = col.shape[1]
    out = {}
    out['navy']  = segments((navy.sum(1)/n) > 0.5, 'navy')
    out['white'] = segments((white.sum(1)/n) > 0.6, 'white')
    out['beige'] = segments((beige.sum(1)/n) > 0.4, 'beige')
    out['ivory'] = segments((ivory.sum(1)/n) > 0.85, 'ivory')
    out['dark']  = segments((dark.sum(1)/n) > 0.5, 'dark')
    # non-background rows (any ink): rows where <97% pixels are ivory/white/navy-uniform -> content lines
    return H,W,out

def show(name, path, x0, x1, scale):
    H,W,out = analyse(path, x0, x1, scale)
    f = lambda segs: ", ".join(f"{a/scale:.0f}-{b/scale:.0f}" for a,b in segs)
    print(f"\n== {name}  ({W/scale:.0f}x{H/scale:.0f} css px)")
    for k in ['navy','white','beige','ivory','dark']:
        print(f"  {k:6s}: {f(out[k])}")

for v in sys.argv[1:]:
    pref, view = v.split(':')
    p = os.path.join(SH, f"{pref}-{view}.png")
    if not os.path.exists(p): print("MISSING", p); continue
    if pref.startswith('d') or pref.startswith('p'):
        show(f"{pref}-{view}", p, 306, 1414, 1)
    else:
        show(f"{pref}-{view}", p, 24, 756, 2)
