import fs from "node:fs"; import zlib from "node:zlib"; const S=process.env.S,W=process.env.W; const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/"+(process.env.TSV||"h18")+".tsv",dist:process.env.DIST,bauen:!!process.env.BAUEN});
const zu={};for(const l of fs.readFileSync(S+"/"+(process.env.TSV||"h18")+".tsv","utf8").split("\n")){const [k,v]=l.split("\t");if(/^(lies|schreib)_zeile\./.test(k))zu[k]=v.trim()}
await b.db.query("update public.app_config set value=value||$1::jsonb where key='read_from'",[JSON.stringify(zu)]);
const RTT=+(process.env.RTT||70),BPS=+(process.env.BPS||1.25e6); const Rr={};
for(const drole of process.env.R.split(",")){const s=await b.sitzung({drole,breite:process.env.BR?+process.env.BR:390,planspiel:false});
 const echt=s.rest.behandeln.bind(s.rest);let L=[],t0=0;
 const wrap=async(...a)=>{const t=performance.now()-t0;const r=await echt(...a);const q=a[0]||{};const srv=performance.now()-t0-t;const body=r&&r.body?String(r.body):"";const gz=body?zlib.gzipSync(body).length:0;await new Promise(x=>setTimeout(x,RTT+gz/BPS*1000));
  L.push({t:Math.round(t),e:Math.round(performance.now()-t0),srv:Math.round(srv),b:body.length,gz,a:JSON.stringify(a.map(x=>typeof x==="string"?x:x&&x.url?{m:x.method,u:x.url,p:x.body||x.postData}:x)).slice(0,6000),r:body.length<200000?body.slice(0,100):""});return r};
 s.rest.behandeln=wrap;
 for(let k=0;k<+(process.env.N||2);k++){L=[];t0=performance.now();await s.page.reload();await s.page.waitForSelector("nav",{timeout:60000}).catch(()=>{});const nav=Math.round(performance.now()-t0);await s.page.waitForFunction(()=>new RegExp(document.querySelector("nav")?"\\S{3,}[\\s\\S]{400,}":"x{99}").test(document.body.innerText),null,{timeout:30000,polling:50}).catch(()=>{});const plan=Math.round(performance.now()-t0);await s.ruhig(25000,1500);const ende=Math.max(...L.map(x=>x.e));
  (Rr[drole]=Rr[drole]||[]).push({nav,ende,L});console.log(drole,k,"menu",nav,"plan visible",plan,"fin",ende,"demandes",L.length,"Ko",Math.round(L.reduce((q,x)=>q+x.b,0)/1024),"Ko gz",Math.round(L.reduce((q,x)=>q+x.gz,0)/1024))}
 await s.bild(S+"/pg/tel-"+(process.env.NAME||"x")+"-"+drole+".png");await s.zu()}
fs.writeFileSync(S+"/pg/tel-"+process.env.NAME+".json",JSON.stringify(Rr));await b.zu();process.exit(0);
