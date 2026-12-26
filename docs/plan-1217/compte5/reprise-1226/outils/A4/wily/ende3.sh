S=/tmp/claude-0/s/783197278975/scratchpad; T=$S/w2/src/__tests__/wily-1224/zz-endb.test.js; cp $S/wy/zz-ende.test.js $T; trap "rm -f $T" EXIT
cd $S/w2; LISTE=$S/wy/gesten2.json EIN=$1 RAUS=$2 timeout 1500 npx vitest run src/__tests__/wily-1224/zz-endb.test.js 2>&1 | grep -E "Error|Tests  |Duration" | cut -c1-200
python3 - ${2:-$S/wy/raus.tsv} <<'P'
import sys,collections
d=collections.defaultdict(list)
for z in open(sys.argv[1]):
    p=z.rstrip('\n').split('\t'); d[p[1]].append(p)
t=sum(int(x[0]) for v in d.values() for x in v); n=sum(len(v) for v in d.values()); print(t,n)
for k,v in sorted(d.items(),key=lambda k:sum(int(x[0]) for x in k[1])/len(k[1])): print(k,sum(int(x[0]) for x in v),'/',len(v),' '.join(f'{a}:{b}' for a,b in collections.Counter(x[2][:26] for x in v if x[0]=='0').most_common(4)))
P
