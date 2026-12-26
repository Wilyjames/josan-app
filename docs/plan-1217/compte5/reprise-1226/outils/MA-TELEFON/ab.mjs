// node ab.mjs <n> <dist:keys> <dist:keys> … : téléphone lent, app installée, versions ouvertes à tour de rôle
import path from "node:path"; import { pathToFileURL } from "node:url";
const S="__SCRATCH__/";process.env.SW="1";const [n,...v]=process.argv.slice(2);
const { bankStarten } = await import(pathToFileURL(path.resolve(S+"josan","scripts/planspiel-abnahme-1222/bankw-tmp.mjs")));
const W=[];for(const x of v){const [d,k]=x.split("=");const bank=await bankStarten({karte:S+"banc/karte.tsv",dist:S+d,an:["zwilling:loest_alles_1224","ma:klare_worte_1225","ma:zwei_geraete_1224",...(k||"").split(",").filter(Boolean)]});const s=await bank.sitzung({drole:"mitarbeiter",breite:390,planspiel:false});await s.page.waitForTimeout(26000);s.netz={rtt:150,bw:1.5e6};await s.page.close();W.push({x,bank,s,e:[]});}
const INIT=()=>{const M=window.__m={};const P={karte:()=>document.querySelector(".startkarte:not([hidden]),[data-testid=ma-erstes-bild]"),schicht:()=>/\d\d:\d\d\s*–\s*\d\d:\d\d/.test(document.querySelector(".macontent")?.innerText||"")};
 const f=()=>{for(const k in P)if(M[k]==null)try{if(P[k]())M[k]=Math.round(performance.now());}catch{}if(M.schicht!=null&&!M.bild){M.bild=1;requestAnimationFrame(()=>{const c=new MessageChannel();c.port1.onmessage=()=>{M.bild=Math.round(performance.now());};c.port2.postMessage(0);});}};
 new MutationObserver(f).observe(document,{childList:true,subtree:true});setInterval(f,50);};
for(let i=0;i<+n+2;i++)for(const w of W){const p=await w.s.ctx.newPage();await p.addInitScript(INIT);const c=await w.s.ctx.newCDPSession(p);await c.send("Emulation.setCPUThrottlingRate",{rate:4});await p.goto(w.bank.APP+"/",{waitUntil:"commit"});await p.waitForFunction(()=>window.__m&&__m.bild>1,null,{timeout:40000}).catch(()=>console.log("nie"));const m=await p.evaluate(()=>__m);await p.waitForTimeout(2500);if(i>=2)w.e.push(m);await p.close();}
const q=(l,f)=>l.sort((a,b)=>a-b)[Math.floor((l.length-1)*f)];
for(const w of W)console.log(w.x.slice(0,40).padEnd(42),["karte","schicht","bild"].map(k=>{const l=w.e.map(e=>e[k]).filter(Boolean);return `${k} med ${q(l,.5)} (25% ${q(l,.25)}, min ${q(l,0)})`;}).join(" | "));
for(const w of W){await w.s.zu();await w.bank.zu();}process.exit(0);
