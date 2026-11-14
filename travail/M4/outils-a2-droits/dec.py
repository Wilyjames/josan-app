import json,re,sys,os
sys.path.insert(0,os.path.dirname(__file__)); from chk import check,g,P
mig=g('ls-tree','-r','--name-only',P,'supabase/migrations').stdout
out=json.load(open(sys.argv[1])); w=open(sys.argv[2],'w'); cache={}
for f,i,le,de,l in out:
    if re.match(r"^(-\s*)?(ÉTAT COMMUN|État commun|5\) À savoir|PROD =)",l): continue
    shas=list(dict.fromkeys(re.findall(r'(?<![0-9a-f])([0-9a-f]{9,12})(?![0-9a-f])',l)))
    migs=list(dict.fromkeys(re.findall(r'(?<!\d)(4[23]\d{4})(?!\d)',l)))
    ok=True; st=[]
    for s in shas:
        if s not in cache: cache[s]=check(s)
        p,t=cache[s]
        if p is None: continue
        st.append(t); ok=ok and p
    for x in migs:
        inn=x in mig; st.append(f"migration {x} {'dans la prod' if inn else 'absente de la prod'}"); ok=ok and inn
    if not st: continue
    dt=le[8:10]+'.'+le[5:7]+' '+le[11:16]+'Z'
    w.write(f"| inbox/M3/{f}:{i} | {dt} | {de} | {l.replace('|','/')[:240]} | {'EN PROD' if ok else 'PAS EN PROD'} | {' ; '.join(st)} |\n")
