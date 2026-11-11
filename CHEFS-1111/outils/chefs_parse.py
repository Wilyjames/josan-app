import sys,json,re
out=[]
for f in sys.argv[1:]:
    t=open(f).read()
    i=t.index('{"ccr"'); 
    d,_=json.JSONDecoder().raw_decode(t[i:])
    c=d['ccr']
    for s in c['data']:
        out.append(s)
    print(f, len(c['data']), c.get('has_more'), c.get('last_id'), file=sys.stderr)
for s in out:
    print('\t'.join([s['id'], s['session_status'].replace('SESSION_STATUS_',''), s.get('status_bucket','').replace('SESSION_STATUS_BUCKET_',''), s['created_at'][:19], s['title'], 'S' if s.get('task_summary') else '-', 'P' if s.get('post_turn_summary') else '-', ','.join(s.get('tags',[]))]))
