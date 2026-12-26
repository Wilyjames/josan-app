// Pro Bildschirm : jede übrige :has-Regel, deren Anker (irgendein Element, das der Verbund davor trifft) einen großen Block unter sich hat.
import fs from "node:fs";import { bankStarten } from "/tmp/claude-0/s/379402078876/scratchpad/app/scripts/planspiel-abnahme-1222/bank.mjs";
const K="/tmp/claude-0/s/379402078876/scratchpad/k7",[,,profile="chefin",breiten="390,1440",MIN="200"]=process.argv;
const bank=await bankStarten({karte:K+"/cles-prod-1226.tsv",dist:process.env.DIST,an:["smart:vorschau_1226"]});const alle=new Map();
for(const drole of profile.split(","))for(const breite of breiten.split(",").map(Number)){const s=await bank.sitzung({drole,breite,planspiel:false}),p=s.page;await s.ruhig(60000,1500);
let ziele=await p.evaluate(()=>[...new Set([...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map(e=>e.getAttribute("data-anker").slice(14)))]);if(!ziele.length)ziele=["lage","plan","zeiten","team","dokumente","mehr"];
for(const seite of ["",...ziele]){await s.geh("/"+seite).catch(()=>{});await s.ruhig(20000,800).catch(()=>{});
const r=await p.evaluate((MIN)=>{const R=[];const geh=rs=>{for(const r of rs){if(r.selectorText&&r.selectorText.includes(":has("))R.push(r.selectorText);if(r.cssRules&&r.cssRules.length){if(r.media&&!matchMedia(r.media.mediaText).matches)continue;geh(r.cssRules);}}};for(const x of document.styleSheets)try{geh(x.cssRules);}catch{}
const links=(t,k)=>{let e=0;while(k>0){const c=t[k-1];if(c===")"||c==="]")e++;if(c==="("||c==="["){if(!e)break;e--;}if(!e&&/[\s>+~,]/.test(c))break;k--;}return k;};
const n=new Map(),zahl=a=>{if(!n.has(a)){let m=0;try{for(const e of document.querySelectorAll(a))m=Math.max(m,e.getElementsByTagName("*").length);}catch{m=-1;}n.set(a,m);}return n.get(a);};const aus={};
for(const t of new Set(R)){let i=0;while((i=t.indexOf(":has(",i))>=0){let d=0,j=i+4;for(;j<t.length;j++){if(t[j]==="(")d++;if(t[j]===")"&&!--d)break;}
let k=links(t,i),a=t.slice(k,i),e=k;while(!a.replace(/:not\((?:[^()]|\([^()]*\))*\)/g,"")&&e>0&&(t[e-1]==="("||t[e-1]===",")){let q=e,l=0;while(q>0){const c=t[q-1];if(c===")"||c==="]")l++;else if(c==="("||c==="["){if(!l)break;l--;}q--;}const m=/:(not|is|where)$/.exec(t.slice(0,q-1));if(!m)break;const f=q-1-m[0].length;e=links(t,f);a=t.slice(e,f);}
const z=zahl((a||"*").replace(/::[\w-]+/g,""));if(z>=MIN||z<0){const key=(a||"*")+"  :has("+t.slice(i+5,j)+")";aus[key]=[z,t.slice(0,260)];}i+=5;}}return {aus,el:document.querySelectorAll("*").length};},+MIN);
for(const [k,[z,t]] of Object.entries(r.aus)){const x=alle.get(k)||{z:0,t,wo:new Set()};x.z=Math.max(x.z,z);x.wo.add(drole[0]+breite+"/"+seite);alle.set(k,x);}console.error(drole,breite,seite,r.el,Object.keys(r.aus).length);}
await s.ctx.close();}
const l=[...alle].sort((a,b)=>b[1].wo.size*b[1].z-a[1].wo.size*a[1].z);fs.writeFileSync(K+"/has/liste-"+profile.replace(/,/g,"_")+".json",JSON.stringify(l.map(([k,x])=>[x.z,x.wo.size,k,x.t,[...x.wo].slice(0,4)]),null,0));
for(const [k,x] of l)console.log(x.z,x.wo.size,k.slice(0,230));await bank.zu();process.exit(0);
