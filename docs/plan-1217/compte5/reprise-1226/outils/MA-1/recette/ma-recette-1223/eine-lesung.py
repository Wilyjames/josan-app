import subprocess,sys,json
from concurrent.futures import ThreadPoolExecutor
SP=sys.argv[1]  # dossier des images (offen.mjs doit tourner sur le port 4885) ; MA-RECETTE 23.12 : une seule lecture tombe, les autres répondent
faelle={'ohne':'XXXX','nur KW52':'plan:week:21.12','plan:index':'plan:index','GET plan_wochen':'/plan_wochen\\?','rpc plan_wochen_lesen':'plan_wochen_lesen','state:conf':'state:conf','state:anwesen':'state:anwesen','eigen_viele':'app_state_eigen_viele_lesen','kv_tabellen':'kv_tabellen_lesen','stammdaten':'app:stammdaten','monatsabschluss':'state:monatsabschluss','team_buendel':'team_buendel_lesen','fahrgem':'state:fahrgemeinschaften','rechte':'role_permissions|rechte_katalog','profiles':'/profiles','checkins':'checkin'}
def lauf(i,n,re):
  body='''const s = await neu("x%d", "fahrer"), p = s.page; let n = 0; const re = new RegExp(%s); const st = (r) => { const q = r.request(), t = decodeURIComponent(q.url()) + (q.postData() || ""); if (re.test(t) && !/schreiben|_senden/.test(t)) { n++; return r.fulfill({ status: 503, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"message":"Störung"}' }); } return r.fallback(); };
await p.context().route(/supabase\\.co/, st); await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (!/auth|sb-/.test(k)) localStorage.removeItem(k); }); await p.reload(); await p.waitForTimeout(9000); const o = { n: 0, t: {}, k: [] };
for (const x of ["heute", "plan", "stunden", "chat"]) { await s.geh("/ma/" + x); await p.waitForTimeout(3500); o.t[x] = await p.evaluate(() => (document.querySelector(".macontent") || document.body).innerText); await s.bild("%s/e2-%d-" + x + ".jpg"); } o.n = n; o.k = s.konsole.filter((z) => /pageerror/.test(z)).slice(0, 3); await s.zu(); delete S["x%d"]; return JSON.stringify(o);'''%(i,json.dumps(re),SP,i,i)
  r=subprocess.run(['curl','-s','--noproxy','*','--data-binary','@-','http://127.0.0.1:4885/'],input=body.encode(),capture_output=True).stdout.decode()
  try: return n,json.loads(r)
  except Exception: return n,{'fehler':r[:300]}
with ThreadPoolExecutor(3) as ex: E=dict(ex.map(lambda x:lauf(x[0],*x[1]),enumerate(faelle.items())))
json.dump(E,open(SP+'/e2.json','w'),ensure_ascii=False)
import re
z=lambda t:[re.sub(r'\d\d:\d\d|\d+ (Std|Min)\.?','#',x.strip()) for x in t.split('\n') if x.strip()]
for n,o in E.items():
  print('##',n,o.get('n'),o.get('fehler',''),o.get('k') or '')
  if n=='ohne' or 't' not in o: continue
  for x in o['t']:
    a,b=z(E['ohne']['t'][x]),z(o['t'][x]); w=[y for y in a if y not in b]; g=[y for y in b if y not in a]
    if w or g: print('  ',x,'| weg',len(w),' / '.join(w)[:260],'\n        neu:',' / '.join(g)[:420])
