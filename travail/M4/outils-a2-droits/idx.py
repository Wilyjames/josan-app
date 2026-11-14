import os,re,subprocess,sys,json
D=os.path.expanduser('~/bus/inbox/M3'); P='origin/coord/train-ecrans-5'
cache={}
def anc(s):
    if s in cache: return cache[s]
    r=subprocess.run(['git','rev-parse','-q','--verify',s+'^{commit}'],capture_output=True,text=True)
    if r.returncode: cache[s]=None; return None
    full=r.stdout.strip()
    a=subprocess.run(['git','merge-base','--is-ancestor',full,P]).returncode==0
    cache[s]='P' if a else 'n'; return cache[s]
out=[]
for f in sorted(os.listdir(D)):
    t=open(os.path.join(D,f)).read()
    h,_,b=t.partition('\n---\n')
    m=dict(re.findall(r'^(\w[\w-]*): ?(.*)$',h,re.M))
    if m.get('type') not in ('URGENT','DEMANDE','VERDICT','RENDU','JETON','BLOQUE'): continue
    shas=sorted(set(re.findall(r'(?<![0-9a-f])[0-9a-f]{9,12}(?![0-9a-f])',b+m.get('sujet',''))))
    st=[(s,anc(s)) for s in shas]
    out.append(dict(f=f,id=m.get('id'),le=m.get('le','')[:16],de=m.get('de'),type=m.get('type'),lot=m.get('lot'),sujet=m.get('sujet'),shas=[f"{s}:{a}" for s,a in st if a]))
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
print(len(out))
