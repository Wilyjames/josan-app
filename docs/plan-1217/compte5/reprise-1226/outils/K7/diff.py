import json,sys,re
S="/tmp/claude-0/s/832450327367/scratchpad/rund-"
a,b=[json.load(open(S+x+".json")) for x in sys.argv[1:3]]
n=lambda l:re.sub(r"\d\d?:\d\d","",re.sub(r"noch .*Min\.","",l))
for z in a:
    x,y=[[l for l in d[z].get("text","").split("\n")] for d in (a,b)] if z in b else ([],[])
    X=set(map(n,x));Y=set(map(n,y)); w=[l for l in x if n(l) not in Y];p=[l for l in y if n(l) not in X]
    if w or p: print("#",z);print("  -"," | ".join(w)[:900]);print("  +"," | ".join(p)[:900])
