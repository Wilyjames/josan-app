import json,re,sys,os
sys.path.insert(0,os.path.dirname(__file__)); from chk import check
d=json.load(open(sys.argv[1])); out=open(sys.argv[2],'w'); done=set()
for x in d:
    if x['type'] not in ('RENDU','VERDICT','DEMANDE','URGENT','BLOQUE','JETON'): continue
    heads=re.findall(r'@([0-9a-f]{7,12})',x['sujet'])
    if not heads: continue
    ok=True; st=[]
    for s in dict.fromkeys(heads):
        p,t=check(s); st.append(t); ok=ok and bool(p)
    qui=x['de']; dt=x['le'][8:10]+'.'+x['le'][5:7]+' '+x['le'][11:16]+'Z'
    out.write(f"| inbox/M3/{x['f']}:7 | {dt} | {qui} ({x['type']}) | {x['sujet'].replace('|','/')[:220]} | {'EN PROD' if ok else 'PAS EN PROD'} | {' ; '.join(st)} |\n")
    done.add(x['f'])
json.dump(sorted(done),open(sys.argv[3],'w'))
