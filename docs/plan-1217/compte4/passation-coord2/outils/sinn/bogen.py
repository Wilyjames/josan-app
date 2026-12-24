# bogen.py <ziel.jpg> <hoehe> <spalten> <bilder…> : mehrere Bilder auf einen Bogen, Name darüber (nur Dateiname)
import sys; from PIL import Image, ImageDraw
z,h,sp,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4:]; L=[]
for q in b:
    i=Image.open(q).convert('RGB'); i=i.resize((round(i.width*h/i.height),h),Image.LANCZOS); L.append((q.split('/')[-1].rsplit('.',1)[0],i))
w=max(i.width for _,i in L)+10; rz=(len(L)+sp-1)//sp; B=Image.new('RGB',(w*min(sp,len(L)),(h+22)*rz),(30,30,30)); d=ImageDraw.Draw(B)
for k,(n,i) in enumerate(L): x,y=(k%sp)*w,(k//sp)*(h+22); d.text((x+4,y+5),n,fill=(255,255,255)); B.paste(i,(x,y+20))
B.save(z,quality=86); print(z.split('/')[-1],B.size)
