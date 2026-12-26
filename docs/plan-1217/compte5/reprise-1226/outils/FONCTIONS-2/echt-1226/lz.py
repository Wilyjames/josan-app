import json,re,sys
n=lambda s:re.sub(r'[^\w ]','',(s or '').lower()).split()
for f in sys.argv[1:]:
    A=json.load(open(f)); print(f,len(A))
    for g in ('cv','cw','pv','pw'):
        L=[a for a in A if a['f'].startswith(g)]; e=[a for a in L if a['enden'] and a['halt']]
        print(g,len(L),'Rufe',round(sum(len(a['rufe']) for a in L)/len(L),1),'Warten',round(sum(a['halt']-a['ende'] for a in e)/max(1,len(e)),1),'s, kein Ende',len(L)-len(e),'genau',sum(n(a['text'])==n(a['satz']) for a in L))
