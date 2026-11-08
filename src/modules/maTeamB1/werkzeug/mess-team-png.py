# B1-r2 · usage : python3 -I mess-team-png.py <dossier de travail> <ecrans/team.png> <capture coque-team.cjs>... (depuis la racine du dépôt)
# mesure alignée : bouton vert « Anträge & Belege » comme repère ; écran seul (sans l'en-tête de A1), hauteur H
import sys, subprocess
from PIL import Image
S=sys.argv[1]
def ecart(a,b):
  a.save(S+'/e1.png'); b.save(S+'/e2.png')
  return subprocess.run(['node','scripts/maquette/ecart.cjs',S+'/e1.png',S+'/e2.png',S+'/e3.png','5','24','--tolerance','3'],capture_output=True,text=True).stdout.split('[')[0].strip()
def gruen(im):
  im=im.convert('RGB'); px=im.load(); W,H=im.size; pts=[]
  for y in range(0,min(H,400)):
    for x in range(0,W):
      r,g,b=px[x,y]
      if g>150 and r<80 and 100<b<190: pts.append((x,y))
  y0=min(p[1] for p in pts); pts=[p for p in pts if p[1]<y0+45]
  return min(p[0] for p in pts),y0,max(p[0] for p in pts),max(p[1] for p in pts)
r=Image.open(sys.argv[2]).convert('RGBA'); gr=gruen(r)
for f in sys.argv[3:]:
  a=Image.open(f).convert('RGBA'); ga=gruen(a); dx=ga[2]-gr[2]; dy=ga[1]-gr[1]
  W=min(r.width,a.width); x0=max(0,-dx); x1=W-max(0,dx)
  for H in (1200, min(r.height, a.height-dy)):
    print(f.split('/')[-1],a.size,'dx,dy',(dx,dy),'H',H,ecart(r.crop((x0,0,x1,H)),a.crop((x0+dx,dy,x1+dx,H+dy))))
  w,h=min(r.width,a.width),min(r.height,a.height)
  print('   coque entière haut-gauche',ecart(r.crop((0,0,w,h)),a.crop((0,0,w,h))))
