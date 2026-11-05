from PIL import Image
S="/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/shots/"
def px(path,x,y):
    im=Image.open(path).convert("RGB"); return im.getpixel((x,y))
# couleur des pastilles de la barre latérale (d-lage) : « 3 » Unterkunft à ~(247,196), « 21 » Disposition ~(246,432)
for (x,y) in [(247,196),(246,432),(247,476),(247,522),(247,568),(245,614),(247,664),(247,710)]:
    print("d-lage badge", (x,y), px(S+"d-lage.png",x,y))
# cloche 67 (1226,23) ; team 2 (1184,23) ; team 3 (1178,45)
for (x,y) in [(1226,23),(1184,23),(1178,45)]:
    print("d-lage topbar", (x,y), px(S+"d-lage.png",x,y))
# compter les pastilles de la colonne x=247 : séquences de pixels rougeâtres (R>120, G<80, B<80)
im=Image.open(S+"d-lage.png").convert("RGB"); W,H=im.size
runs=[];cur=None
for y in range(100,740):
    r,g,b=im.getpixel((247,y)); hit=(r>110 and g<90 and b<90)
    if hit and cur is None: cur=y
    if not hit and cur is not None: runs.append((cur,y-1)); cur=None
print("d-lage pastilles rouges x=247 :", len(runs), runs)
# hauteur de la bande Zentrale (df-koord) : zone navy (R<40,G<60,B<90) colonne x=700 depuis y=100
im=Image.open(S+"df-koord.png").convert("RGB")
cur=None;runs=[]
for y in range(60,700):
    r,g,b=im.getpixel((700,y)); hit=(r<45 and g<60 and b<95)
    if hit and cur is None: cur=y
    if not hit and cur is not None: runs.append((cur,y-1)); cur=None
print("df-koord bande navy x=700 :", runs)
# même chose pour d-plan (bande Disposition)
im=Image.open(S+"d-plan.png").convert("RGB")
cur=None;runs=[]
for y in range(60,900):
    r,g,b=im.getpixel((700,y)); hit=(r<45 and g<60 and b<95)
    if hit and cur is None: cur=y
    if not hit and cur is not None: runs.append((cur,y-1)); cur=None
print("d-plan bande navy x=700 :", [r for r in runs if r[1]-r[0]>30])
# df-plan : taille
print("df-plan size", Image.open(S+"df-plan.png").size)
# d-entscheidungen : bande navy
im=Image.open(S+"d-entscheidungen.png").convert("RGB")
cur=None;runs=[]
for y in range(60,900):
    r,g,b=im.getpixel((700,y)); hit=(r<45 and g<60 and b<95)
    if hit and cur is None: cur=y
    if not hit and cur is not None: runs.append((cur,y-1)); cur=None
print("d-entscheidungen bande navy x=700 :", [r for r in runs if r[1]-r[0]>30])
# m-lage : pastilles rouges du haut ; hauteur header
im=Image.open(S+"m-lage.png").convert("RGB")
print("m-lage size", im.size)
# ma-antr : tuiles beige (R>235,G>225,B>200) colonne x=200 runs
im=Image.open(S+"ma-antr.png").convert("RGB")
cur=None;runs=[]
for y in range(120,1688):
    r,g,b=im.getpixel((200,y)); hit=(r>238 and g>228 and 195<b<225)
    if hit and cur is None: cur=y
    if not hit and cur is not None: runs.append((cur,y-1)); cur=None
print("ma-antr tuiles beige x=200 :", [r for r in runs if r[1]-r[0]>60])
