import json,glob,os,re,sys,time
D='/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results/'
EXTRA={'session_01UVC4Sr1LKzdJjm99ux8FUL':'X-corr-antraege','session_01UVC4Sr5mVCrQ5vEbVtLXtJ':'X-lotC','session_01UVC4SsAjuzAVjShApXkThY':'X-lotK','session_01UVC4SqTuifQ1pmwJZWaVAB':'X-R48-zeitbefund','session_01UVC4SqjSNKFT3VguybshHB':'X-R50-lib','session_01UVC4StovpjaCKzo1BYjFtY':'X-R18-fuhrpark'}
try: EXTRA.update(json.load(open('extra.json')))
except Exception: pass
ses={}; arch={}
for f in sorted(glob.glob(D+'*list_sessions*'),key=os.path.getmtime):
    if time.time()-os.path.getmtime(f)>75: continue
    t=open(f).read(); i=t.index('{"ccr"')
    for s in json.JSONDecoder().raw_decode(t[i:])[0]['ccr']['data']: ses[s['id']]=s
prev=json.load(open('etat.json')) if os.path.exists('etat.json') else {}
cur=dict(prev); vus=0; maj=[]
for s in sorted(ses.values(),key=lambda s:(0 if 'ARCHIVED' in s['session_status'] else 1,s['created_at'])):
    m=re.match(r'(Audit|Revue) (\d\d) ',s['title'])
    if m and int(m.group(2))<=17: k=m.group(1)[0]+m.group(2)
    elif s['id'] in EXTRA: k=EXTRA[s['id']]
    else: continue
    vus+=1
    st=s['session_status'][15:]+'/'+s['status_bucket'][22:]
    ts=s.get('task_summary','')
    p=prev.get(k,{})
    same=p.get('n',0)+1 if (p.get('st')==st and p.get('ts')==ts and p.get('up')==s['updated_at']) else 0
    cur[k]={'st':st,'ts':ts,'up':s['updated_at'],'n':same,'id':s['id']}
    if p.get('id') and p['id']!=s['id']: print('!!! ID CHANGE',k,p['id'],'->',s['id'])
    flag='' if p.get('st')==st else ' <<< CHANGE (avant %s)'%p.get('st')
    if p.get('up')!=s['updated_at'] and st.startswith('IDLE') and not flag: maj.append(k)
    if flag or (same in (8,16,24) and not st.startswith(('IDLE','ARCH'))): print(k,st,s['updated_at'][11:19],'n=%d'%same,ts[:70],flag)
print('maj-idle:',' '.join(maj)) if maj else None
print('vus',vus,'manquants',[k for k in cur if k not in [ (lambda s:(re.match(r'(Audit|Revue) (\d\d) ',s['title']) and re.match(r'(Audit|Revue) (\d\d) ',s['title']).group(1)[0]+re.match(r'(Audit|Revue) (\d\d) ',s['title']).group(2)) or EXTRA.get(s['id']))(s) for s in ses.values()]])
json.dump(cur,open('etat.json','w'))
print(' '.join('%s:%s'%(k.replace('X-',''),v['st'][:1]+('*' if 'REVIEW' in v['st'] else '')) for k,v in sorted(cur.items()) if not v['st'].startswith('ARCH')))
