import json,re,sys
S='/tmp/claude-0/s/642908017482/scratchpad/'
L=lambda n:{(e:=json.loads(l))['id']:e for l in open(f'{S}ex/{n}.jsonl')}
a,b=L(sys.argv[1]),L(sys.argv[2]); W=json.load(open(S+'z0wahr.json')); th=float(sys.argv[3])
def c(t):
    t=t.split('☆',1)[-1]; t=re.sub(r'W (Wily )?(\d\d:\d\d )?','',t,1); t=re.sub(r'(War das hilfreich|Quelle:|Warum\? |Falsch verstanden|Oder meinst du).*','',t); return re.sub(r'\d\d:\d\d( Uhr)?','',t).strip()
w=lambda t:set(re.findall(r'[\wäöüß.,]+',re.sub(r'Verstanden .*? : \S+','',t)))-{'Fakten','Verstanden','Person','Zeit','Baustelle','öffnen'}
n=0
for i,e in b.items():
    x,y=c(a[i]['t']) if i in a else '',c(e['t']); A,B=w(x),w(y); j=len(A&B)/max(1,min(len(A),len(B)))
    if j<th: n+=1; print(f"{i} {e['drole'][:5]} | {e['satz'][:120]}\n   NEU {y[:260]}\n   ALT {x[:130]}\n   WAHR {W.get(i,'')[:150]}"+(f" [PFAD {e['pfad']}]" if e['pfad']!='/assistent' else ''))
print(n)
