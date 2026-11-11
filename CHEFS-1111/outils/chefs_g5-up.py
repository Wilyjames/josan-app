import sys,os
# usage: g5-up.py '<id exact col1>' '<envoyée à | ->' '<état>'
d=os.path.dirname(os.path.abspath(__file__));fp=os.path.join(d,'g5-fautes.tsv')
L=[l.rstrip('\n').split('|') for l in open(fp)];n=0
for f in L:
    if f[0]==sys.argv[1]:
        if sys.argv[2]!='-': f[3]=sys.argv[2]
        f[4]=sys.argv[3];n+=1
open(fp,'w').write('\n'.join('|'.join(f) for f in L)+'\n');print(sys.argv[1],n)
