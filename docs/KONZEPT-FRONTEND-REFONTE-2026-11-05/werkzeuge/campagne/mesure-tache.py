import sys
from PIL import Image
S="/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/shots/"
def near(c, ref, tol=18):
    return all(abs(c[i]-ref[i])<=tol for i in range(3))
def bbox_color(path, ref, tol=18, x0=0,y0=0,x1=None,y1=None, step=2):
    im=Image.open(path).convert("RGB"); W,H=im.size
    x1=x1 or W; y1=y1 or H; px=im.load()
    xs=[];ys=[]
    for y in range(y0,y1,step):
        for x in range(x0,x1,step):
            if near(px[x,y],ref,tol): xs.append(x); ys.append(y)
    if not xs: return None
    return (min(xs),min(ys),max(xs),max(ys),len(xs), (W,H))
GOLD=(176,137,60)      # #B0893C
RED=(160,51,47)        # #A2332F
NAVY=(12,24,38)        # #0C1826
WHITE=(255,255,255)
IVORY=(250,248,244)
BEIGE=(237,230,213)
def row_profile(path, x, ref, tol=18):
    im=Image.open(path).convert("RGB"); W,H=im.size; px=im.load()
    runs=[]; cur=None
    for y in range(H):
        hit=near(px[x,y],ref,tol)
        if hit and cur is None: cur=y
        if not hit and cur is not None: runs.append((cur,y-1)); cur=None
    if cur is not None: runs.append((cur,H-1))
    return runs
print("== d-lage.png : bouton or 'Benachrichtigungen aktivieren' ==", bbox_color(S+"d-lage.png", GOLD, 14, 1000,320,1440,420))
print("== d-lage.png : sidebar badges rouges (x 230-260) ==", bbox_color(S+"d-lage.png", RED, 25, 225,100,265,740))
print("== d-lage : runs rouges colonne x=247 ==", row_profile(S+"d-lage.png",247,RED,30))
print("== d-lage : runs blanc carte colonne x=620 ==", [r for r in row_profile(S+"d-lage.png",620,WHITE,3) if r[1]-r[0]>20])
print("== m-lage.png : bouton or ==", bbox_color(S+"m-lage.png", GOLD, 14, 0,700,780,1000))
print("== m-lage : runs blanc colonne x=390 ==", [r for r in row_profile(S+"m-lage.png",390,WHITE,3) if r[1]-r[0]>20])
print("== mf-lage.png size ==", Image.open(S+"mf-lage.png").size)
print("== mf-lage : runs blanc colonne x=390 ==", [r for r in row_profile(S+"mf-lage.png",390,WHITE,3) if r[1]-r[0]>40])
print("== df-lage.png size ==", Image.open(S+"df-lage.png").size)
print("== df-lage : beige 'nicht gemessen' ==", bbox_color(S+"df-lage.png", (237,230,213), 10, 300,1250,1440,1450))
print("== df-entscheidungen : runs blanc x=860 ==", [r for r in row_profile(S+"df-entscheidungen.png",860,WHITE,3) if r[1]-r[0]>40])
print("== df-koord size ==", Image.open(S+"df-koord.png").size)
print("== madf-heute size ==", Image.open(S+"madf-heute.png").size)
print("== madf-heute : rouge 'LN fehlt' box ==", bbox_color(S+"madf-heute.png", (162,51,47), 30, 150,2000,1300,2349))
print("== madf-heute : boutons or ==", [r for r in row_profile(S+"madf-heute.png",1130,GOLD,30) if r[1]-r[0]>20])
print("== d-lage : J-knopf (cercle or x 1360-1430,y 820-890) ==", bbox_color(S+"d-lage.png", GOLD, 30, 1360,820,1440,900))
print("== d-lage : toast blanc haut droite ==", [r for r in row_profile(S+"d-lage.png",1080,WHITE,2) if r[1]-r[0]>10][:3])
print("== p-lohn : toast noir bas 'Aus dem Wochenplan' ==", bbox_color(S+"p-lohn.png", (30,30,30), 25, 880,830,1440,900))
