// les Workers de la page : quand ils naissent et meurent, mémoire de chacun, ce qu'ils téléchargent, temps de calcul
import fs from "node:fs"; const S=process.env.S,W=process.env.W; const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/"+(process.env.TSV||"h25")+".tsv",dist:process.env.DIST,bauen:false});
for(const w of process.env.R.split(",")){const [drole,br]=w.split(":");const s=await b.sitzung({drole,breite:+br,planspiel:false}),p=s.page;
 for(let runde=0;runde<2;runde++){
 const cdp=await s.ctx.newCDPSession(p),T=new Map();let id=0;const warte=new Map();
 cdp.on("Target.attachedToTarget",e=>{if(e.targetInfo.type==="worker")T.set(e.sessionId,{url:e.targetInfo.url,von:(performance.now()-t0)/1000,cpu:0})});
 cdp.on("Target.detachedFromTarget",e=>{const t=T.get(e.sessionId);if(t)t.bis=(performance.now()-t0)/1000});
 cdp.on("Target.receivedMessageFromTarget",e=>{const m=JSON.parse(e.message);const f=warte.get(m.id);if(f){warte.delete(m.id);f(m.result)}});
 const ruf=(sid,method,params={})=>new Promise(ok=>{const i=++id;warte.set(i,ok);setTimeout(()=>ok(null),4000);cdp.send("Target.sendMessageToTarget",{sessionId:sid,message:JSON.stringify({id:i,method,params})}).catch(()=>ok(null))});
 let t0=performance.now();
 await cdp.send("Target.setAutoAttach",{autoAttach:true,waitForDebuggerOnStart:false,flatten:false});t0=performance.now();await p.reload();
 const Z=[];for(let i=0;i<(+process.env.N||30);i++){await p.waitForTimeout(2000);const z={t:Math.round((performance.now()-t0)/1000)};
  for(const [sid,t] of T){if(t.bis)continue;const h=await ruf(sid,"Runtime.getHeapUsage");if(h){t.max=Math.max(t.max||0,h.usedSize);t.jetzt=h.usedSize;t.ges=h.totalSize}}
  z.seite=await p.evaluate(()=>Math.round(performance.memory.usedJSHeapSize/1048576));z.f=[...T.values()].filter(t=>!t.bis).map(t=>Math.round((t.jetzt||0)/1048576));Z.push(z)}
 console.log("##",w,"Runde",runde+1);let n=0;for(const [sid,t] of T){n++;let r=null;if(!t.bis)r=await ruf(sid,"Runtime.evaluate",{returnByValue:true,expression:`(()=>{const e=performance.getEntriesByType('resource').filter(x=>/assets/.test(x.name));return {n:e.length,netz:Math.round(e.reduce((q,x)=>q+x.transferSize,0)/1024),ko:Math.round(e.reduce((q,x)=>q+x.decodedBodySize,0)/1024),erst:Math.round(Math.min(...e.map(x=>x.startTime))),letzt:Math.round(Math.max(...e.map(x=>x.responseEnd))),gross:e.sort((a,b)=>b.decodedBodySize-a.decodedBodySize).slice(0,4).map(x=>x.name.split('/').pop()+':'+Math.round(x.decodedBodySize/1024)+':'+Math.round(x.transferSize/1024)+':'+Math.round(x.responseEnd))}})()`});
  console.log("  Faden",n,"von",t.von.toFixed(1),"bis",t.bis?t.bis.toFixed(1):"lebt","| heap max",Math.round((t.max||0)/1048576),"jetzt",Math.round((t.jetzt||0)/1048576),"reserviert",Math.round((t.ges||0)/1048576),JSON.stringify(r&&r.result&&r.result.value))}
 console.log("  Verlauf",Z.map(z=>`${z.t}s:${z.seite}/${z.f.join("+")}`).join(" "));await cdp.detach().catch(()=>{})}
 await s.ctx.close()}
process.exit(0);
