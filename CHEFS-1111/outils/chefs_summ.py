import sys,json
for f in sys.argv[1:]:
    t=open(f).read(); d,_=json.JSONDecoder().raw_decode(t[t.index('{"ccr"'):])
    for s in d['ccr']['data']:
        ti=s['title']
        if (ti.startswith('Audit') or ti.startswith('Lot I')) and s['session_status'].endswith('IDLE') and s.get('status_bucket','').endswith('COMPLETED'):
            print(s['id'], ti[:28], s['updated_at'][11:19], json.dumps(s.get('post_turn_summary'),ensure_ascii=False)[:330]); print()
