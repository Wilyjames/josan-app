import json,sys
S="/tmp/claude-0/s/206761601032/scratchpad"
from collections import Counter
v,b=sys.argv[1],sys.argv[2]
g=lambda m:sorted([e for e in json.load(open(f"{S}/schau-{m}/chefin-{b}-{v}.json"))["aus"] if e['s']=='da'],key=lambda e:(e['y'],e['x']))
a,n=g("galt"),g("gneu"); ca,cn=Counter(e['t'] for e in a),Counter(e['t'] for e in n)
ya={e['t']:e['y'] for e in a if ca[e['t']]==1}; last=None
for e in n:
    t=e['t']
    if cn[t]==1 and t in ya:
        d=e['y']-ya[t]
        if last is None or abs(d-last)>=(int(sys.argv[3]) if len(sys.argv)>3 else 12): print(d, ya[t], e['y'], t[:60]); last=d
