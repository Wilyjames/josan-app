import sys,re,json,csv,os
S=sys.argv[1]; B=S+'/bus/travail/'
reg={}
for t in ('39','40','41','42','43'):
    for l in open(B+f'M4/plan/registre/TRAIN-{t}.txt',encoding='utf-8'):
        if '|' not in l or l.startswith('#'): continue
        c=[x.strip() for x in l.split('|')]
        rid=c[0]; reg[rid]={'train':t,'id':rid,'partie':rid.split()[0],'sujet':re.sub(r'\*\*','',c[1])[:220],'etat':'','preuve':''}
def norm(e):
    e=e.upper()
    for k,v in (('MANQUANT','MANQUANT'),('LIVRÉ ÉTEINT','LIVRÉ ÉTEINT'),('GESTE','GESTE EN ATTENTE'),('ABANDON','ABANDONNÉ'),('INCERTAIN','INCERTAIN'),('LIVRÉ','LIVRÉ')):
        if k in e: return v
    return None
def find(tok):
    if tok in reg: return tok
    m=[k for k in reg if k.split()[-1]==tok.split()[-1] and reg[k]['train']!='43']
    return m[0] if len(m)==1 else None
files=['M4/controle/bilan/39-CTRL.md','M4/controle/bilan/40-CTRL.md','M4/controle/bilan/41-DIAG.md','M4/controle/bilan/42-ASM.md','M4/controle/bilan/42-M6.md','M5/BILAN-P1-39-42.md']
miss=[]
for f in files:
    for l in open(B+f,encoding='utf-8'):
        c=[x.strip() for x in l.strip().strip('|').split('|')]
        if len(c)<3: continue
        m=re.match(r'^((?:P\d\s+)?[A-Z]+\d*-?\d+[a-z]?)',c[0])
        if not m: continue
        e=norm(c[1])
        if not e: continue
        k=find(m.group(1).strip())
        if not k: miss.append(c[0][:40]); continue
        r=reg[k]
        if r['etat'] and r['etat']!=e and f.startswith('M5'): pass
        if not r['etat'] or f.startswith('M5'):
            r['etat']=e; r['preuve']=c[2][:400]
# décisions M4 09:37Z : incertains tranchés
for k,r in reg.items():
    if r['train']=='43':
        r['etat']='EN COURS (43)'; r['preuve']='Code du 43 en prod 16.11 09:22Z ; allumages en vagues V1–V6 (VAGUES-43.md) ; bilan 43 à faire'
    elif not r['etat']:
        r['etat']='SANS PREUVE'
with open(S+'/sollist/items.csv','w',newline='',encoding='utf-8') as fh:
    w=csv.writer(fh); w.writerow(['train','partie','id','sujet','etat','preuve'])
    for r in reg.values(): w.writerow([r['train'],r['partie'],r['id'],r['sujet'],r['etat'],r['preuve']])
from collections import Counter
print(Counter((r['train'],r['etat']) for r in reg.values()))
print('non rattachés',len(miss),miss[:15])
# clés
prod=json.load(open(B+'M4/controle/read-from-prod-20261116T0720Z.json'))
keys={}
sec=None
for l in open(B+'M4/controle/VAGUES-43.md',encoding='utf-8'):
    h=re.match(r'^###\s+(\S+)',l)
    if h: sec=h.group(1); continue
    if not l.startswith('|') or not sec: continue
    c=[x.strip() for x in l.strip().strip('|').split('|')]
    ks=re.findall(r'`([^`]+)`',' '.join(c[:3]))
    if not ks: continue
    last=c[-1].upper()
    if sec=='HORS':
        for kk in ks: keys.setdefault(kk,('HORS',c[-1][:160]))
    elif 'POSER' in last:
        for kk in ks[:1]: keys[kk]=(sec,'à poser (valeur '+(re.findall(r'`"?([^`]+)"?`',c[3])[0] if len(c)>3 and '`' in c[3] else '?')+')')
    elif 'DÉJÀ' in last or 'DEJA' in last:
        pass
    elif 'HORS' in last or '44' in last:
        for kk in ks[:1]: keys.setdefault(kk,('HORS',c[-1][:160]))
inv=open(B+'M4/controle/INVENTAIRE-CLES-43.md',encoding='utf-8').read().splitlines()
for l in inv:
    c=[x.strip() for x in l.strip().strip('|').split('|')]
    if len(c)<7: continue
    ks=re.findall(r'`([^`]+)`',c[0])
    if not ks: continue
    if 'HORS' in c[6].upper() or 'PAS UNE' in c[6].upper():
        keys.setdefault(ks[0],('HORS',(c[7] if len(c)>7 else c[6])[:160]))
with open(S+'/sollist/cles.csv','w',newline='',encoding='utf-8') as fh:
    w=csv.writer(fh); w.writerow(['cle','etat','vague','detail'])
    for k,v in sorted(prod.items()): w.writerow([k,'ALLUMÉ','prod',f'valeur actuelle : {v}'])
    for k,(s,d) in sorted(keys.items()):
        if k in prod: continue
        w.writerow([k,'HORS' if s=='HORS' else 'À ALLUMER',s if s!='HORS' else '—',d])
print(Counter(s if s=='HORS' else re.sub(r'\.\d+$','',s) for k,(s,d) in keys.items() if k not in prod), 'prod',len(prod))
