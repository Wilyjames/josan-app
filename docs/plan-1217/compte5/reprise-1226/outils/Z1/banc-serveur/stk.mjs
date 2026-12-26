import fs from "node:fs"; const S=process.env.S,W=process.env.W,D=process.env.DIST; const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/h18.tsv",dist:D});
const zu={};for(const l of fs.readFileSync(S+"/h18.tsv","utf8").split("\n")){const [k,v]=l.split("\t");if(/^(lies|schreib)_zeile\./.test(k))zu[k]=v.trim()}
await b.db.query("update public.app_config set value=value||$1::jsonb where key='read_from'",[JSON.stringify(zu)]);
const s=await b.sitzung({drole:"mitarbeiter",breite:390,planspiel:false});const e=s.rest.behandeln.bind(s.rest);s.rest.behandeln=async(...a)=>{const r=await e(...a);await new Promise(x=>setTimeout(x,300));return r};
await s.page.addInitScript(()=>{Error.stackTraceLimit=60;window.__st=[];const f=window.fetch;window.fetch=function(u,o){const t=String((u&&u.url)||u);if(/kv_tabellen_lesen/.test(t))window.__st.push([Math.round(performance.now()),String(o&&o.body).slice(0,400),new Error().stack]);return f.apply(this,arguments)}});
await s.page.reload();await s.page.waitForTimeout(4000);const st=await s.page.evaluate(()=>window.__st);
for(const [t,body,stack] of st){console.log("\n==",t,body.slice(0,300));for(const m of stack.matchAll(/at (.*?)\(?http:\/\/[^/]*\/(assets\/[^:]+):(\d+):(\d+)/g)){const src=fs.readFileSync(D+"/"+m[2],"utf8").split("\n")[+m[3]-1];console.log("  ",m[1],m[2],src.slice(Math.max(0,+m[4]-110),+m[4]+110).replace(/\n/g," "))}}
await s.zu();await b.zu();process.exit(0);
