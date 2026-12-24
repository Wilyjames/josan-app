import json,re,sys
X=sys.argv[1].rstrip('/')+'/'
for i in range(1,5):
    m={}
    for l in open(X+f't{i}.txt'):
        x=l.rstrip('\n').split('|')
        if len(x)>=4: m[(x[0].strip(),x[2].strip())]=(x[1],x[3])
    o=[];n=0
    for z in json.load(open(X+f'r{i}.json')):
        if 'q' not in z: continue
        n+=1;a=m.get((z['p'],z['q']),('?','?'))
        o.append(f"## {n} | {z['p']} | {a[0]}\nSATZ: {z['q']}\nGEMEINT: {a[1]}\nWILY ({z['art']}): {re.sub(r'^W Wily [0-9:]+ ?','',z['r'])[:900]}\n")
    open(X+f'pruef{i}.md','w').write('\n'.join(o)); print(i,n)
