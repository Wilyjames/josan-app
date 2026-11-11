# compare l'état des fenêtres suivies avec le dernier passage ; n'affiche que les changements
import re,json,sys,glob,os
d='/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results/'
fs=sorted(glob.glob(d+'mcp-claude-code-remote-list_sessions-*.txt'),key=os.path.getmtime)[-int(sys.argv[1]) if len(sys.argv)>1 else -1:]
ext={'Lot C':'C','Lot J':'J','Lot B':'B','Revue 08':'x08','Revue 12':'x12','Revue 38':'x38','Revue 39':'x39','Revue 41':'x41','Revue 44':'x44','Revue 49':'x49','Revue 50':'x50','Wagon 3.':'W','Correctifs G3':'K'}
cur={}
for f in fs:
    t=open(f).read(); c=json.JSONDecoder().raw_decode(t[t.index('{"ccr"'):])[0]['ccr']
    for s in c['data']:
        ti=s['title']; k=None
        m=re.match(r'(Audit|Revue) (\d+)',ti)
        if m and 18<=int(m.group(2))<=34: k=m.group(1)[0]+m.group(2)
        for p,v in ext.items():
            if ti.startswith(p): k=v+(ti[6:9] if v=='W' else '')
        if k: cur[k]=[s['session_status'][15:],s['status_bucket'][22:],s['updated_at'][11:16],s.get('task_summary','')[:80],s['id']]
st='g3state.json'; old=json.load(open(st)) if os.path.exists(st) else {}
for k in sorted(cur):
    o=old.get(k)
    if not o or o[:2]!=cur[k][:2] or '-v' in sys.argv: print(k,cur[k][0],cur[k][1],cur[k][2],'|',cur[k][3],'|',cur[k][4][-8:] if not o else '', '(avant: %s %s)'%(o[0],o[1]) if o else '')
old.update(cur); json.dump(old,open(st,'w'))
from collections import Counter
print(Counter(v[1] for k,v in cur.items() if k[0] in 'AR'))
