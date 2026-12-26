import sys,collections
S='/tmp/claude-0/s/181550115543/scratchpad/train/'
M={l.split('\t')[3]:l.rstrip('\n').split('\t') for l in open(S+sys.argv[1]+'.tsv')}
R=[l.rstrip('\n').split('\t') for l in open(S+'klass.tsv')]
gl=lambda a,b:a==b or (b=='ma-f15' and a=='g:ma_krank') or (b=='ma-f2' and a=='g:ma_abfahrt')
ok=lambda m:m[0]=='gut' or gl(m[2],m[1])
B=collections.defaultdict(list)
for r in R:
    m=M[r[1]]
    if ok(m) or m[0]=='knopf': continue
    c=float(r[3]); p=next((i for i in range(3) if len(r)>2+2*i and gl(r[2+2*i],r[0])),None)
    B[('>=.9' if c>=.9 else '.7-.9' if c>=.7 else '.4-.7' if c>=.4 else '<.4', 'top1' if p==0 else 'top3' if p is not None else 'nein')].append((r,m))
for k in sorted(B): print(k,len(B[k]),collections.Counter(m[0]+' '+m[2] for r,m in B[k]).most_common(9))
if len(sys.argv)>2:
    for r,m in B[tuple(sys.argv[2].split(','))][:int(sys.argv[3])]: print(r[0],r[3],m[0],m[2],'|',r[1],'⇒',m[4][:int(sys.argv[4]) if len(sys.argv)>4 else 110])
