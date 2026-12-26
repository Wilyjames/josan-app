// quel code (JS) est téléchargé à l'ouverture, quand, et combien en est exécuté ; page et Workers, 60 s
import fs from "node:fs";import zlib from "node:zlib"; const S=process.env.S,W=process.env.W; const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/"+process.env.TSV+".tsv",dist:process.env.DIST,bauen:false});const AUS={};
for(const w of process.env.R.split(",")){const [drole,br]=w.split(":");const s=await b.sitzung({drole,breite:+br,planspiel:false}),p=s.page,L=[];let t0=performance.now();
 p.on("response",async r=>{const u=r.url();if(!/\/assets\/|\.js|\.css|\.html|\.json/.test(u)||/supabase\.co/.test(u))return;const e={t:Math.round((performance.now()-t0)/100)/10,u:u.replace(/^.*\/(assets\/)?/,"").split("?")[0],w:r.request().serviceWorker()?1:0,f:r.request().frame?.()?.url?.()?"":""};L.push(e);try{const x=await r.body();e.b=x.length;e.gz=zlib.gzipSync(x).length}catch{e.b=0;e.gz=0}});
 await p.coverage.startJSCoverage({resetOnNavigation:false});t0=performance.now();await p.reload();await p.waitForTimeout(+(process.env.MS||60000));
 const cov=await p.coverage.stopJSCoverage();const C={};for(const c of cov){const n=c.url.replace(/^.*\/(assets\/)?/,"").split("?")[0],tot=(c.source||"").length;if(!tot)continue;const un=new Uint8Array(tot);
  for(const f of c.functions)for(const r of f.ranges)un.fill(r.count?1:0,r.startOffset,r.endOffset);let u=0;for(const x of un)u+=x;C[n]={tot,u}}
 AUS[w]={L,C};const g=L.reduce((q,x)=>[q[0]+(x.b||0),q[1]+(x.gz||0)],[0,0]),c=Object.values(C).reduce((q,x)=>[q[0]+x.tot,q[1]+x.u],[0,0]);console.log("##",w,"fichiers",L.length,"Mo",(g[0]/1048576).toFixed(1),"gz",(g[1]/1048576).toFixed(2),"| page: JS",(c[0]/1048576).toFixed(1),"exécuté",(c[1]/1048576).toFixed(1),"heap",JSON.stringify(await p.evaluate(()=>Math.round((performance.memory||{}).usedJSHeapSize/1048576))));
 for(const e of [...L].sort((a,b)=>b.gz-a.gz).slice(0,30))console.log("  ",e.t+"s",Math.round(e.gz/1024)+"Ko gz",Math.round(e.b/1024)+"Ko",C[e.u]?Math.round(100*C[e.u].u/C[e.u].tot)+"%":"pas dans la page",e.u);
 await s.ctx.close()}
fs.writeFileSync(process.env.AUS,JSON.stringify(AUS));process.exit(0);
