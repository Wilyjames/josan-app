import sys,subprocess,re,os,json
w=sys.argv[1]; parts=[p.strip() for p in open(sys.argv[2]).read().split(';\n') if p.strip()]
env={k:v for k,v in os.environ.items() if k not in ('VITE_SUPABASE_URL','VITE_SUPABASE_ANON_KEY')}
for p in parts:
    body='\n'.join(l for l in p.split('\n') if not l.strip().startswith('--')).strip()
    if not body: continue
    r=subprocess.run(['node','scripts/v10/balayage/sql-mondes.mjs',w,body],capture_output=True,text=True,env=env)
    out=(r.stdout+r.stderr).strip()
    try: print(json.dumps(json.loads(out[out.index('['):]),ensure_ascii=False))
    except Exception: print(out[-400:])
