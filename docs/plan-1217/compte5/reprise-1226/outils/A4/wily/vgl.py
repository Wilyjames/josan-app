import sys
S='/tmp/claude-0/s/783197278975/scratchpad/wy/'
a={l.split('\t')[3]+l.split('\t')[4]:l.rstrip('\n').split('\t') for l in open(S+sys.argv[1])}
g=0
for l in open(S+sys.argv[2]):
    p=l.rstrip('\n').split('\t');q=a.get(p[3]+p[4])
    if q and (q[2]!=p[2] or (len(sys.argv)>3 and q[5]!=p[5])): print(q[0]+p[0],p[1][:14],'|',q[2][:22],'>',p[2][:60],'|',p[4][:110],'=>',p[5][:120])
