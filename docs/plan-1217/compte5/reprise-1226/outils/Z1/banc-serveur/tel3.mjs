import fs from "node:fs"; import zlib from "node:zlib"; const S=process.env.S,W=process.env.W; const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/"+(process.env.TSV||"h18")+".tsv",dist:process.env.DIST,bauen:!!process.env.BAUEN});
const zu={};for(const l of fs.readFileSync(S+"/"+(process.env.TSV||"h18")+".tsv","utf8").split("\n")){const [k,v]=l.split("\t");if(/^(lies|schreib)_zeile\./.test(k))zu[k]=v.trim()}
await b.db.query("update public.app_config set value=value||$1::jsonb where key='read_from'",[JSON.stringify(zu)]);
const RTT=+(process.env.RTT||70),BPS=+(process.env.BPS||1.25e6); const Rr={};
for(const drole of process.env.R.split(",")){const s=await b.sitzung({drole,breite:process.env.BR?+process.env.BR:390,planspiel:false});
 const echt=s.rest.behandeln.bind(s.rest);let L=[],t0=0;
 // un serveur parallèle : la réponse enregistrée, rendue après RTT + sa propre durée (mesurée seule) + son poids
 const REC=new Map(),ORD=[];let FEHLT=0;const F=+(process.env.F||1.5);const kk=(q)=>[q.method,q.url,q.body||q.postData||"",].join("|");
 const wrap=async(...a)=>{const q=a[0],t=performance.now()-t0;let r=REC.get(kk(q));if(!r){FEHLT++;const x=await echt(...a);r={x,srv:20};REC.set(kk(q),r);ORD.push([q,r])}
  const body=r.x&&r.x.body?String(r.x.body):"";const gz=body?zlib.gzipSync(body).length:0;await new Promise(z=>setTimeout(z,RTT+r.srv*F+gz/BPS*1000));
  L.push({t:Math.round(t),e:Math.round(performance.now()-t0),srv:Math.round(r.srv),b:body.length,gz,a:JSON.stringify([{m:q.method,u:q.url,p:q.body||q.postData}]).slice(0,6000)});return r.x};
 s.rest.behandeln=wrap; const messen=async()=>{for(const [q,r] of ORD){const t=performance.now();await echt(q);r.srv=performance.now()-t}ORD.length=0};
 for(let w=0;w<3;w++){await s.page.reload();await s.page.waitForTimeout(1500);await s.ruhig(20000,2600);await messen()}
 for(let k=0;k<+(process.env.N||2);k++){await messen();FEHLT=0;L=[];t0=performance.now();await s.page.reload();await s.page.waitForSelector("nav",{timeout:60000}).catch(()=>{});const nav=Math.round(performance.now()-t0);await s.page.waitForFunction(()=>new RegExp(document.querySelector("nav")?"\\S{3,}[\\s\\S]{400,}":"x{99}").test(document.body.innerText),null,{timeout:30000,polling:50}).catch(()=>{});const plan=Math.round(performance.now()-t0);await s.ruhig(25000,2600);const ende=Math.max(...L.map(x=>x.e));
  (Rr[drole]=Rr[drole]||[]).push({nav,ende,L});console.log(drole,k,"menu",nav,"plan visible",plan,"fin",ende,"non enregistrées",FEHLT,"demandes",L.length,"Ko",Math.round(L.reduce((q,x)=>q+x.b,0)/1024),"Ko gz",Math.round(L.reduce((q,x)=>q+x.gz,0)/1024))}
 await s.bild(S+"/pg/tel-"+(process.env.NAME||"x")+"-"+drole+".png");await s.zu()}
fs.writeFileSync(S+"/pg/tel-"+process.env.NAME+".json",JSON.stringify(Rr));await b.zu();process.exit(0);
