import re,sys,os
sys.path.insert(0,os.path.dirname(__file__)); from chk import check,g,P
mig=g('ls-tree','-r','--name-only',P,'supabase/migrations').stdout
f,date,qui=sys.argv[1:4]; pat=sys.argv[4] if len(sys.argv)>4 else r'^\s*(\d+[\.\)]|[-*]|[a-z]\))\s+(.*)'
lines=open(os.path.expanduser('~/bus/inbox/M3/'+f)).read().split('\n')
for i,l in enumerate(lines,1):
    m=re.match(pat,l)
    if not m: continue
    txt=m.group(2); shas=re.findall(r'(?<![0-9a-f])([0-9a-f]{9,12})(?![0-9a-f])',txt); migs=re.findall(r'(?<!\d)(4\d{5})(?!\d)',txt)
    if not shas: continue
    ok=True; st=[]
    for s in dict.fromkeys(shas):
        p,t=check(s); st.append(t); ok=ok and bool(p)
    for x in dict.fromkeys(migs):
        inn=x in mig; st.append(f"migration {x} {'dans la prod' if inn else 'absente de la prod'}"); ok=ok and inn
    print(f"| inbox/M3/{f}:{i} | {date} | {qui} | {txt.replace('|','/')[:230]} | {'EN PROD' if ok else 'PAS EN PROD'} | {' ; '.join(st)} |")
