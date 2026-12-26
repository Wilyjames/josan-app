import sys,collections
S='/tmp/claude-0/s/181550115543/scratchpad/train/'
L=lambda n:{l.split('\t')[3]:l.rstrip('\n').split('\t') for l in open(S+n+'.tsv')}
gl=lambda a,b:a==b or (b=='ma-f15' and a=='g:ma_krank') or (b=='ma-f2' and a=='g:ma_abfahrt')
ok=lambda m:m[0]=='gut' or gl(m[2],m[1])
a,b=L(sys.argv[1]),L(sys.argv[2]); n=int(sys.argv[3])
v=[s for s in a if ok(a[s]) and not ok(b[s])]; w=[s for s in a if not ok(a[s]) and ok(b[s])]
kv=[s for s in v if b[s][0]=='knopf']
print('gewonnen',len(w),'verloren',len(v),'davon mit knopf',len(kv)); k=lambda m:m[2].startswith('g:') and not ok(m)
print('falsche Karten',sum(k(m) for m in a.values()),'→',sum(k(m) for m in b.values()),'neu',sum(k(b[s]) and not k(a[s]) for s in a))
f=lambda m:not ok(m) and m[0] in('antwort','karte'); print('falsche Antwort/Karte',sum(f(m) for m in a.values()),'→',sum(f(m) for m in b.values()))
for s in v[:n]: print(b[s][1],b[s][0],b[s][2],'|',s,'⇒',b[s][4][:110])
