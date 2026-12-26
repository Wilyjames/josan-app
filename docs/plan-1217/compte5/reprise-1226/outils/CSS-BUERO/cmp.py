import json,sys,re,collections
S='/tmp/claude-0/s/896468818415/scratchpad/cr/'
g=sys.argv[1:]or['1','2','3','4']
n=lambda t:re.sub(r'[^a-zäöüß]+',' ',re.sub(r'\d+','',t.lower())).strip()
for i in g:
    a=json.load(open(S+f'r17-{i}/inv.json'));b=json.load(open(S+f'n1-{i}/inv.json'))
    views=list(dict.fromkeys(k.split(' › ')[0] for k in a))
    for v in views:
        A=[k for k in a if k.split(' › ')[0]==v];B=[k for k in b if k.split(' › ')[0]==v]
        alle={n(x) for k in B for f in('reiter','felder','knopf','kopf','spalten') for x in b[k][f]}
        weg=[w for k in B for w in b[k]['weg']]
        print('=====',v,len(A),'->',len(B))
        nk=[k for k in A if k not in b]
        if nk: print('  états absents:',nk)
        gesagt=set()
        for k in A:
            for f in('reiter','felder','knopf','kopf','spalten'):
                hier={n(x) for ff in('reiter','felder','knopf','kopf','spalten') for x in b.get(k,{}).get(ff,[])}
                fehl=[x for x in a[k][f] if n(x) and (f,n(x)) not in gesagt and not any(n(x) in y for y in alle)]
                anders=[x for x in a[k][f] if f in('felder','spalten','reiter') and k in b and n(x) and n(x) not in hier and x not in fehl and (f,n(x)) not in gesagt]
                for x in fehl+anders: gesagt.add((f,n(x)))
                if fehl: print('  ',k,'|',f,'MANQUE:',[x+(' [caché]' if any(n(x)[:25] in n(w) for w in weg) else '') for x in fehl])
                if anders: print('  ',k,'|',f,'ailleurs:',anders)
print('######## LIGNES')
import difflib
for i in g:
    a=json.load(open(S+f'r17-{i}/inv.json'));b=json.load(open(S+f'n1-{i}/inv.json'))
    for v in dict.fromkeys(k.split(' › ')[0] for k in a):
        B=' | '.join(n(x) for k in b if k.split(' › ')[0]==v for x in b[k]['zeilen'])
        s=[];[s.append(x) for k in a if k.split(' › ')[0]==v for x in a[k]['zeilen'] if len(n(x))>3 and n(x) not in B and x not in s]
        print('==',v,len(s),s[:45])
