import json,sys
from norm import wer
S=[l.strip() for l in open(sys.argv[1]) if l.strip()]; a=json.load(open(sys.argv[2])); g={x['id']:x['text'] for x in json.load(open(sys.argv[3]))}; e=f=n=c=0
for k,v in a.items():
    r=S[int(k[1:])]; t=" ".join(w[0] for w in v['r']); x,m=wer(r,t); y,_=wer(r,g[k].lower()); e+=x; f+=y; n+=m
    if y>x: print("PIRE",k,"\n  ",t,"\n  ",g[k])
print("mots faux avant",e,"après",f,"sur",n)
