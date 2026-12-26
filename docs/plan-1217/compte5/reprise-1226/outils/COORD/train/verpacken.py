# verpacken.py <poids.pt> <dossier> : poids en demi-précision, coupés en morceaux de 45 Mo ; se remet avec : cat teil-* > x.pt
import torch,sys,os
o=torch.load(sys.argv[1],weights_only=True); o['m']={k:(v.half() if v.is_floating_point() else v) for k,v in o['m'].items()}
os.makedirs(sys.argv[2],exist_ok=True); p=sys.argv[2]+'/x.pt'; torch.save(o,p); print(os.path.getsize(p))
d=open(p,'rb').read(); n=45_000_000
for i in range(0,len(d),n): open(f'{sys.argv[2]}/teil-{i//n:02d}','wb').write(d[i:i+n])
import hashlib; open(sys.argv[2]+'/SHA256','w').write(hashlib.sha256(d).hexdigest()); os.remove(p)
