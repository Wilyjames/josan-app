import json,sys,os
R='/tmp/claude-0/s/431028195639/scratchpad/final/echt/roh/'
def form(v,t=0):
    if isinstance(v,dict):
        if t>2: return '{…}'
        return '{'+', '.join(f"{k}:{form(x,t+1)}" for k,x in list(v.items())[:26])+'}'
    if isinstance(v,list): return '['+(form(v[0],t+1) if v else '')+f']x{len(v)}'
    return type(v).__name__[:3]
for n in sys.argv[1:]:
    f=R+n+'.json'
    if not os.path.exists(f): print(n,'—'); continue
    d=json.load(open(f)); print(n,len(d),form(d[0])[:700])
