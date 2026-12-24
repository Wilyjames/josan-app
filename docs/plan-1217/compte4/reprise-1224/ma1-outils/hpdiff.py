import json,sys,re
from collections import Counter
A=json.load(open(sys.argv[1]));N=json.load(open(sys.argv[2]))
norm=lambda t:re.sub(r"^\W+\s*","",t).lower()
for k in A:
  if k not in N or not isinstance(A[k],list) or not isinstance(N[k],list): print("??",k,str(A[k])[:90],"|",str(N.get(k))[:90]); continue
  a,n=A[k],N[k]; ca=Counter(norm(x[0]) for x in a); cn=Counter(norm(x[0]) for x in n); ya={norm(x[0]):x for x in reversed(a)}; yn={norm(x[0]):x for x in reversed(n)}
  print("##",k,len(a),len(n))
  weg=[x for x in a if ca[norm(x[0])]>cn[norm(x[0])]]; print("  WEG ",[(x[0][:90],x[1]) for x in weg])
  neu=[x for x in n if cn[norm(x[0])]>ca[norm(x[0])]]; print("  NEU ",[(x[0][:90],x[1]) for x in neu])
  tief=[(ya[t][0][:50],ya[t][1],yn[t][1]) for t in ya if t in yn and yn[t][1]-ya[t][1]>60]; print("  TIEFER ",tief)
