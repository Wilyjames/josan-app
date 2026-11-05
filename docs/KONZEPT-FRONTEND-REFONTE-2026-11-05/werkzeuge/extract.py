import json,sys,os
w=sys.argv[1]; out='/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/agents/'
os.makedirs(out,exist_ok=True)
p=f'/root/.claude/projects/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/subagents/workflows/{w}/journal.jsonl'
labels={}; done=[]
for line in open(p,encoding='utf-8',errors='replace'):
    try: j=json.loads(line)
    except: continue
    if j.get('type')=='started': labels[j.get('key')]=j.get('label')
    if j.get('type')=='result':
        lab=labels.get(j.get('key'),'x').replace(':','-')
        f=out+'rapport-'+lab+'.json'
        if not os.path.exists(f):
            json.dump(j.get('result'),open(f,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
        done.append((lab, len(json.dumps(j.get('result') or {}))))
print('started:',len(labels),'results:',len(done))
for d in done: print(' ', d)
