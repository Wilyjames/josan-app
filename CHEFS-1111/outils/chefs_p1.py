import sys,json,glob,os
P=sys.argv[1]
best=None
for f in sorted(glob.glob(P+'/subagents/*.jsonl'), key=os.path.getmtime, reverse=True)[:3]:
    for line in open(f):
        if 'Wagon 2.1' not in line or '"tool_result"' not in line: continue
        try: o=json.loads(line)
        except: continue
        def walk(x):
            if isinstance(x,str):
                if '{"ccr":{"data"' in x: yield x
            elif isinstance(x,dict):
                for v in x.values(): yield from walk(v)
            elif isinstance(x,list):
                for v in x: yield from walk(v)
        for t in walk(o):
            best=t
    if best: break
open('page1.txt','w').write(best)
