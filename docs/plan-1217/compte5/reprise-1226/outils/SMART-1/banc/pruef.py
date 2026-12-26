import re,sys
D=sys.argv[1]; S=[l.rstrip('\n').split('\t') for l in open(D+'/saetze.tsv') if l.strip()]; G=dict(l.rstrip('\n').split('\t',1) for l in open(D+'/gemeint.tsv') if l.strip())
R=open(D+'/roh.txt').read(); B={}
for m in re.finditer(r'\n(n\d\d) · [^\n]*\n(.*?)(?=\n\n|\Z)',R,re.S): B[m[1]]=m[2]
out=[]
for i,d,s in S:
    b=B.get(i,''); w=re.findall(r'WILY : ([^\n]*)',b); out.append(f"## {i} · {d}\n- Gesagt: {s}\n- Gemeint: {G[i]}\n- Wily: {(' || '.join(w) or 'KEINE ANTWORT')[:900]}\n")
open(D+'/pruef.md','w').write('\n'.join(out)); print(len(out),sum(1 for i,_,_ in S if i not in B))
