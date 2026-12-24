import fs from "node:fs";const S="/tmp/claude-0/s/175307148271/scratchpad/",pg=(await import(S+"pgtool/node_modules/pg/lib/index.js")).default;
const o=(d)=>({host:"127.0.0.1",port:5499,user:"postgres",database:d});
let c=new pg.Client(o("postgres"));await c.connect();
if(!(await c.query("select 1 from pg_database where datname='lwv'")).rowCount)await c.query("create database lwv template lwg");await c.end();
c=new pg.Client(o("lwv"));await c.connect();await c.query("set session_replication_role=replica");
const ziel={app_state:728,app_state_signal:636,chat_kv_nachrichten:1290};
for(const [t,z] of Object.entries(ziel)){
 const cols=(await c.query("select a.attname n,format_type(a.atttypid,a.atttypmod) t,a.attidentity i,a.attgenerated g, exists(select 1 from pg_index i where i.indrelid=a.attrelid and i.indisunique and a.attnum=any(i.indkey)) u from pg_attribute a where attrelid=$1::regclass and attnum>0 and not attisdropped order by attnum",[t])).rows;
 const n=(await c.query(`select count(*)::int n from ${t}`)).rows[0].n;console.log(t,n,cols.map(x=>x.n+":"+x.t+(x.u?"*":"")).join(" "));
 const L=cols.filter(x=>!x.g&&x.i!=="a");
 const e=L.map(x=>x.n==="quelle"?"x.quelle":x.u&&/text|character/.test(x.t)?`x.${x.n}||':k'||g`:x.u&&/int/.test(x.t)?`x.${x.n}+g*1000000`:x.u&&x.t==="uuid"?"gen_random_uuid()":`x.${x.n}`);
 try{const r=await c.query(`insert into ${t}(${L.map(x=>'"'+x.n+'"')}) select ${e} from generate_series(1,40) g, ${t} x order by g limit ${z-n}`);console.log("+",r.rowCount)}catch(q){console.log(t,q.message)}
}
await c.query("analyze app_state;analyze app_state_signal;analyze chat_kv_nachrichten");
console.log((await c.query("select pg_size_pretty(pg_total_relation_size('app_state')) s, (select count(*) from event_log) e, (select count(*) from notifications) n, (select count(*) from kv_zeilen) k")).rows[0]);await c.end();
