import json,sys
S="/tmp/claude-0/s/206761601032/scratchpad"; m,v=sys.argv[1],sys.argv[2]; mx=int(sys.argv[3]) if len(sys.argv)>3 else 99999
a=[e for e in json.load(open(f"{S}/schau-{m}/chefin-1440-{v}.json"))["aus"] if e["s"]=="da" and e["y"]<mx]
a.sort(key=lambda e:(e["y"]//8,e["x"])); z={}
for e in a: z.setdefault(e["y"]//8,[]).append(e["t"][:110])
print("#####",v); [print(k*8,"|".join(l)[:330]) for k,l in z.items()]
