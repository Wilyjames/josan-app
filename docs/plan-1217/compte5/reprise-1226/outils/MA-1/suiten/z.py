import sys,collections
c=collections.defaultdict(collections.Counter)
for l in open(sys.argv[1]):
    p=l.split(' ▸ ')
    c[p[0]][p[1]]+=1
t=collections.Counter()
for k in sorted(c): print(k,dict(c[k])); t.update(c[k])
print('ALLE',dict(t))
