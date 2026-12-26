import json,re
from math import comb
e=lambda s:re.sub(r'\s+',' ',re.sub(r'[^\w ]','',s.lower())).strip()
for f,h,ueb in (('hBN.json','buero',{'Wer ist gerade krank','Wer hat seine Schicht nicht bestätigt','Welche Rechnungen sind noch nicht bezahlt','Wer ist nächste Woche im Urlaub','Welche Schichten sind am Wochenende frei'}),('hN3.json','mafrage',{'Wann kriege ich mein Geld','Wann ist meine nächste Schicht','Ich bin krank bis Montag','Ich möchte Urlaub im November'})):
    D=json.load(open(f)); ok=lambda x,h:x['lp_'+h]>=-1 and e(x[h])==e(x['satz'])
    for n,l in (('alle',list(D.values())),('ohne verwandte Sätze',[x for x in D.values() if x['satz'] not in ueb])):
        a=sum(ok(x,'jetzt') for x in l); b=sum(ok(x,h) for x in l); g=sum(ok(x,h) and not ok(x,'jetzt') for x in l); v=sum(ok(x,'jetzt') and not ok(x,h) for x in l); u=sum(ok(x,'jetzt') or ok(x,h) for x in l)
        p=min(1,2*sum(comb(g+v,i) for i in range(min(g,v)+1))/2**(g+v)) if g+v else 1
        print(f,n,len(l),'jetzt',a,h,b,'gewonnen',g,'verloren',v,'eines von beiden',u,'p=%.2f'%p)
    S={}; 
    for x in D.values(): s=S.setdefault(x['satz'],[0,0]); s[0]+=ok(x,'jetzt'); s[1]+=ok(x,h)
    print({k:v for k,v in S.items() if v[0]!=v[1]})
