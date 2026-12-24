const S="/tmp/claude-0/s/175307148271/scratchpad/",pg=(await import(S+"pgtool/node_modules/pg/lib/index.js")).default;const K=process.argv[2];
const c=new pg.Client({host:"127.0.0.1",port:5499,user:"postgres",database:"lwv"});await c.connect();
const g={};for(const role of ["chefin","einsatzleiter"]){const k=(await c.query("select id from profiles where coalesce(drole::text,role::text)=$1 limit 1",[role])).rows[0].id;
for(let i=0;i<24;i++)for(const w of i%2?["an","aus"]:["aus","an"]){await c.query("begin");await c.query("insert into app_config(key,value) values('read_from',jsonb_build_object($1::text,$2::text)) on conflict(key) do update set value=app_config.value||excluded.value",[K,w]);
await c.query("select set_config('role','authenticated',true),set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:k,role:"authenticated"})]);
await c.query("select zwilling_eine_hand_lesen()");const a=performance.now();const r=(await c.query("select md5(zwilling_eine_hand_lesen()::text) m,length(zwilling_eine_hand_lesen()::text) l")).rows[0];(g[role+" "+w]??=[]).push((performance.now()-a)/2);g[role+w+"r"]=r.m+" "+r.l;await c.query("rollback")}}
for(const [k,v] of Object.entries(g))console.log(k,Array.isArray(v)?v.sort((a,b)=>a-b)[12].toFixed(1):v);await c.end();
