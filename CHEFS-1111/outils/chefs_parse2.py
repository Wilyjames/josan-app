import sys,json
seen={}
for f in sys.argv[1:]:
    t=open(f).read(); d,_=json.JSONDecoder().raw_decode(t[t.index('{"ccr"'):])
    for s in d['ccr']['data']: seen[s['id']]=s
for s in seen.values():
    if s['created_at']<'2026-11-10T21:00': continue
    print('\t'.join([s['id'], s['session_status'].replace('SESSION_STATUS_',''), s['created_at'][11:19], s['updated_at'][11:19], s['title']]))
