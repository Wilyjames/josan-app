# maf.sh <arbre> <vorn an|""> <sortie>
S=/tmp/claude-0/s/181550115543/scratchpad; cd $1; cp $S/w/maf2.test.js src/__tests__/wily-1224/zzmaf.test.js; VORN=$2 ZU=$3 npx vitest run src/__tests__/wily-1224/zzmaf.test.js --testTimeout=1800000 2>&1 | grep -E "rror"; rm src/__tests__/wily-1224/zzmaf.test.js
python3 - $3 <<'P'
import sys,collections
S='/tmp/claude-0/s/181550115543/scratchpad/train/'
R=[l.rstrip('\n').split('\t') for l in open(S+sys.argv[1]+'.tsv')]
g=lambda r:'gut' if (r[0]=='gut' or (r[1]=='ma-f15' and r[2]=='g:ma_krank') or (r[1]=='ma-f2' and r[2]=='g:ma_abfahrt')) else r[0]
c=collections.Counter(g(r) for r in R); print(sys.argv[1],len(R),dict(c))
P
