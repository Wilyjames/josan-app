# 3-way par mots dans les blocs en conflit
import re,sys,difflib
tok=lambda s: re.findall(r'\w+|\s+|[^\w\s]',s)
def ops(b,x):
    sm=difflib.SequenceMatcher(None,b,x,autojunk=False); return [(i1,i2,x[j1:j2]) for op,i1,i2,j1,j2 in sm.get_opcodes() if op!='equal']
def merge(b,u,t):
    B=tok(b); A=ops(B,tok(u)); C=ops(B,tok(t)); out=[];i=0;bad=[]
    allo=sorted([(o[0],o[1],0,o[2]) for o in A]+[(o[0],o[1],1,o[2]) for o in C],key=lambda o:(o[0],o[1],o[2]))
    pos=0; last=None
    for s,e,w,n in allo:
        if last and s<last[1] and not (last[0]==s and last[1]==e and last[3]==n): bad.append((''.join(B[max(0,s-8):e+8])[:200],''.join(last[3])[:200],''.join(n)[:200])); continue
        if last and last[0]==s and last[1]==e and last[3]==n: continue
        out+=B[pos:s]+n; pos=e; last=(s,e,w,n)
    return ''.join(out+B[pos:]),bad
for f in sys.argv[1:]:
    t=open(f).read()
    def r(m):
        x,bad=merge(m.group(2),m.group(1),m.group(3)); print(f.split('/')[-1],'ok' if not bad else bad); return x if not bad else m.group(0)
    t=re.sub(r'<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',r,t,flags=re.S); open(f,'w').write(t)
