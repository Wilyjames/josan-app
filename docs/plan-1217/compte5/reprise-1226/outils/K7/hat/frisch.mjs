// Regeln stumm, dann der Körper als frische Kopie (die Merker « von :has betroffen » kleben am alten Element), dann eine Einfügung : Zahl der neu berechneten Elemente, vom Browser.
import fs from "node:fs";import { bankStarten } from "/tmp/claude-0/s/379402078876/scratchpad/app/scripts/planspiel-abnahme-1222/bank.mjs";
export const K="/tmp/claude-0/s/379402078876/scratchpad/k7";
export async function oeffnen({weg="/lage",drole="chefin",breite=390,dist=K+"/bank/dist"}={}){dist=process.env.DIST||dist;const bank=await bankStarten({karte:K+"/cles-prod-1226.tsv",dist,an:["smart:vorschau_1226"]});
const s=await bank.sitzung({drole,breite,planspiel:false}),p=s.page;await s.geh(weg);await s.ruhig(20000);await p.waitForTimeout(4000);const c=await p.context().newCDPSession(p);
await p.evaluate(()=>{const R=[];const geh=(rs)=>{for(const r of rs){if(r.selectorText&&r.selectorText.includes(":has("))R.push([r,r.selectorText]);if(r.cssRules&&r.cssRules.length)geh(r.cssRules);}};for(const x of document.styleSheets)try{geh(x.cssRules);}catch{}
window.__R=R;const links=(t,k)=>{let e=0;while(k>0){const c=t[k-1];if(c===")"||c==="]")e++;if(c==="("||c==="["){if(!e)break;e--;}if(!e&&/[\s>+~,]/.test(c))break;k--;}return k;};
const teile=(t)=>{const o=[];let i=0;while((i=t.indexOf(":has(",i))>=0){let d=0,j=i+4;for(;j<t.length;j++){if(t[j]==="(")d++;if(t[j]===")"&&!--d)break;}
let k=links(t,i),a=t.slice(k,i),nicht=false;while(!a&&k>0&&t[k-1]==="("){const m=/:(not|is|where)\($/.exec(t.slice(0,k));if(!m)break;if(m[1]==="not")nicht=!nicht;const e=k-m[0].length;k=links(t,e);a=t.slice(k,e);if(k===0)break;}
 let q=0,innen=false;for(let x=0;x<i;x++){}o.push({arg:t.slice(i+5,j),anker:a||"*",von:i,bis:j+1});i+=5;}return o;};
window.__teile=teile;window.__passt=(e,a)=>{try{return e.matches(a.replace(/::[\w-]+/g,""));}catch{return false;}};});
await p.evaluate(z=>{window.__ziel=z;},process.env.ZIEL||"");
await p.evaluate(()=>{window.__orig=document.documentElement.cloneNode(true);window.__sheets=[...document.styleSheets].filter(x=>!x.disabled);});
const zahl=async(stumm)=>{await p.evaluate((l)=>{const S=new Set(l);window.__R.forEach(([r,t],i)=>{const n=S.has(i)?".stumm-x":t;if(r.selectorText!==n)r.selectorText=n;});
const h=window.__orig.cloneNode(true);h.querySelectorAll('link[rel="stylesheet"],style,script').forEach(e=>e.remove());const k=h.querySelector("head");for(const x of window.__sheets){let t="";try{t=[...x.cssRules].map(r=>r.cssText).join("\n");}catch{continue;}const e=document.createElement("style");if(x.media&&x.media.mediaText)e.media=x.media.mediaText;e.textContent=t;k.append(e);}
document.replaceChild(h,document.documentElement);document.body.offsetHeight;},stumm);
const ev=[],h=(e)=>ev.push(...e.value);c.on("Tracing.dataCollected",h);await c.send("Tracing.start",{transferMode:"ReportEvents",traceConfig:{includedCategories:["devtools.timeline","disabled-by-default-devtools.timeline.invalidationTracking"]}});
await p.evaluate(()=>{const o=window.__ziel==="mitte"?(l=>l[l.length>>1])([...document.querySelectorAll(".content *,.macontent *")].filter(e=>e.children.length>1)):window.__ziel?[...document.querySelectorAll(window.__ziel)].find(e=>e.children.length>1):document.querySelector(".content")?(document.querySelector('.lgn-denkt [data-anker="lage.horizonte"] .lgn-fach[data-zeigt]')||document.querySelector(".content > div > div")||document.querySelector(".content > *")):(document.querySelector(".macontent *")||document.body);const d=document.createElement("div");d.className="probe-x";d.append(document.createElement("span"));o.append(d);document.body.offsetHeight;d.remove();});
const f=new Promise(r=>c.once("Tracing.tracingComplete",r));await c.send("Tracing.end");await f;c.off("Tracing.dataCollected",h);
return {n:ev.filter(e=>e.name==="UpdateLayoutTree").reduce((a,e)=>Math.max(a,e.args.elementCount||0),0),wer:[...new Set(ev.filter(e=>e.name==="StyleInvalidatorInvalidationTracking"||(e.name==="StyleRecalcInvalidationTracking"&&/has/.test(e.args.data.reason))).map(e=>e.args.data.nodeName+(/subtree/.test(e.args.data.reason)?" *":"")))]};};
return {p,c,s,zahl,regeln:await p.evaluate(()=>window.__R.map(x=>x[1]))};}
