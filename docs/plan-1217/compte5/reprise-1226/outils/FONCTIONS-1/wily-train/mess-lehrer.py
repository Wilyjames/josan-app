# mess-lehrer.py <poids.pt> : le maître seul sur pruef.json (contrôle que les poids se relisent bien)
import sys,os,json,torch
P=sys.argv[1]; S=os.getcwd()+'/'; os.environ['GROSS']='e5b'; ns={}; sys.argv=['x',S+'ml/l5s.tsv','x','0']; exec(open('lehrer2.py').read().split("if __name__")[0],ns)
o=torch.load(P,weights_only=True); K=ns['KL']; assert K==o['kl'],(len(K),len(o['kl'])); m=ns['M'](); r=m.load_state_dict(o['m'],strict=False); print('fehlt',r.missing_keys,'zuviel',r.unexpected_keys)
PR=json.load(open(S+'ml/pruef.json'))
for q in('serie1','serie2','fragen'):
    with torch.autocast('cpu',torch.bfloat16): ns['messen'](m,q,[e for e in PR if e['q']==q])
