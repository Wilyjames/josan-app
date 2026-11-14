import re,subprocess,sys,os
P='origin/coord/train-ecrans-5'; T='origin/a/train39b-1113'
def anc(s,ref):
    r=subprocess.run(['git','rev-parse','-q','--verify',s+'^{commit}'],capture_output=True,text=True)
    if r.returncode: return None
    return subprocess.run(['git','merge-base','--is-ancestor',r.stdout.strip(),ref]).returncode==0
def brs(s):
    return ''
    o=subprocess.run(['git','branch','-r','--contains',s],capture_output=True,text=True).stdout.split()
    o=[b for b in o if not re.search(r'train|bus|->|HEAD',b)]
    return o[0] if o else ''
mig=subprocess.run(['git','ls-tree','-r','--name-only',P,'supabase/migrations'],capture_output=True,text=True).stdout
f=sys.argv[1]; date=sys.argv[2]; qui=sys.argv[3]; lines=open(os.path.expanduser('~/bus/inbox/M3/'+f)).read().split('\n')
src='inbox/M3/'+f
for i,l in enumerate(lines,1):
    m=re.match(r'^\s*(\d+)\.\s+(.*)',l)
    if not m: continue
    txt=m.group(2); shas=re.findall(r'@([0-9a-f]{7,12})',txt); migs=re.findall(r'\b(4\d{5})\b',txt)
    if not shas: continue
    st=[]; allp=True
    for s in shas:
        p=anc(s,P); t=anc(s,T)
        if p is None: st.append(f'{s} introuvable'); allp=False; continue
        if not p: allp=False
        st.append(f"{s} {'ancêtre de la prod' if p else 'pas ancêtre de la prod'+(' (au train 39)' if t else '')+(' ; branche origin/'+brs(s).replace('origin/','') if brs(s) else '')}")
    for g in migs:
        st.append(f"migration {g} {'dans la prod' if g in mig else 'absente de la prod'}")
    if not all(g in mig for g in migs): allp=False
    d=txt.replace('|','/')
    print(f"| {src}:{i} | {date} | {qui} | {d[:230]} | {'EN PROD' if allp else 'PAS EN PROD'} | {' ; '.join(st)} |")
