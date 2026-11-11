import sys,json,re,glob,os,time
# usage: g5-pass.py <n° passage> : lit le dernier list_sessions sauvé, met à jour l'état, réécrit groupe-5.md, n'imprime que les changements
d=os.path.dirname(os.path.abspath(__file__))
D='/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results'
fs=sorted(glob.glob(D+'/mcp-claude-code-remote-list_sessions-*.txt'),key=os.path.getmtime)
f=fs[-1]; age=time.time()-os.path.getmtime(f)
t=open(f).read(); obj,_=json.JSONDecoder().raw_decode(t[t.find('{"ccr"'):])
rows=obj['ccr']['data']
sp=os.path.join(d,'g5-state.json'); st=json.load(open(sp))
snp=os.path.join(d,'g5-snap.json'); snap=json.load(open(snp)) if os.path.exists(snp) else {}
ids=dict(l.split() for l in open(os.path.join(d,'g5-ids.txt')))
byid={r['id']:r for r in rows}
out=[]
def summ(r):
    p=r.get('post_turn_summary') or {}
    return (r.get('task_summary') or p.get('needs_action') or p.get('recent_action') or '')
for n in sorted(ids):
    r=byid.get(ids[n])
    if not r: out.append(f'P{n} ABSENT de la page (id changé ?)'); continue
    cur=[r['session_status'][15:], r['status_bucket'][22:], summ(r)]
    old=snap.get('P'+n)
    if st[n]['etat']=='TRAVAILLE':
        if cur[0]=='PENDING': pass
        else: st[n]['resume']=cur[2][:110].replace('|','/') or st[n]['resume']
    if old is None or old[:2]!=cur[:2]: out.append(f'P{n} {old[:2] if old else None} -> {cur[:2]} :: {cur[2][:230]}')
    snap['P'+n]=cur
for r in rows:
    ti=r['title']
    if ti.startswith(('Revue','Audit')):
        cur=[r['session_status'][15:], r['status_bucket'][22:], summ(r)]
        k=ti[:8]; old=snap.get(k)
        if k in snap.get('_watch',[]) and (old is None or old!=cur): out.append(f'{ti} [{r["id"]}] {cur[0]}/{cur[1]} :: {cur[2][:200]}')
        snap[k]=cur
json.dump(snap,open(snp,'w'),ensure_ascii=False); json.dump(st,open(sp,'w'),ensure_ascii=False)
os.system(f'python3 -I {d}/g5-gen.py {sys.argv[1]} "{{}}" >/dev/null')
print(time.strftime('%H:%M:%SZ',time.gmtime()),'liste âgée de',int(age),'s ;',len(rows),'lignes ;','PENDING:',','.join(n for n in sorted(ids) if snap.get('P'+n,[''])[0]=='PENDING'))
print('\n'.join(out) if out else 'aucun changement')
