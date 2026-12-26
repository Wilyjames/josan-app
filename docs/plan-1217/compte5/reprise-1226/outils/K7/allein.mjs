// Welche :has-Regel kostet für sich allein ? Alle :has-Regeln stumm, dann gruppenweise zurück.
import fs from "node:fs";import { bankStarten } from "/tmp/claude-0/s/379402078876/scratchpad/app/scripts/planspiel-abnahme-1222/bank.mjs";
const K="/tmp/claude-0/s/379402078876/scratchpad/k7",[,,weg="/lage",drole="chefin",breite="390"]=process.argv;
const bank=await bankStarten({karte:K+"/cles-prod-1226.tsv",dist:K+"/bank/dist",an:["smart:vorschau_1226"]});
const s=await bank.sitzung({drole,breite:+breite,planspiel:false}),p=s.page;await s.geh(weg);await s.ruhig(20000);await p.waitForTimeout(5000);
const c=await p.context().newCDPSession(p);await c.send("Emulation.setCPUThrottlingRate",{rate:4});p.setDefaultTimeout(0);
const z=await p.evaluate(async()=>{const R=[];const geh=(rs)=>{for(const r of rs){if(r.selectorText&&r.selectorText.includes(":has("))R.push([r,r.selectorText]);if(r.cssRules&&r.cssRules.length)geh(r.cssRules);}};for(const x of document.styleSheets)try{geh(x.cssRules);}catch{}
const ziel=[...document.querySelectorAll(".lgn-denkt *,main *,.content *")].filter(e=>e.children.length>1&&e.getClientRects().length)[8]||document.body;
const mess=()=>{let best=1e9;for(let i=0;i<3;i++){const d=document.createElement("div");d.className="probe-x";const s=document.createElement("span");d.append(s);ziel.append(d);const t=performance.now();getComputedStyle(d).color;document.body.offsetHeight;best=Math.min(best,performance.now()-t);d.remove();document.body.offsetHeight;}return best;};
const aus={regeln:R.length,elemente:document.querySelectorAll("*").length,alle:mess()};
const stumm=(l)=>l.forEach(([r])=>{r.selectorText=".stumm-x";}),an=(l)=>l.forEach(([r,t])=>{r.selectorText=t;});
stumm(R);document.body.offsetHeight;aus.keine=mess();const grund=aus.keine;aus.teuer=[];let n=0;
const suche=async(l)=>{an(l);document.body.offsetHeight;const m=mess();stumm(l);document.body.offsetHeight;n++;if(m<grund+4)return;if(l.length===1){aus.teuer.push([Math.round(m),l[0][1]]);return;}const h=l.length>>1;await suche(l.slice(0,h));await suche(l.slice(h));await new Promise(r=>setTimeout(r));};
for(let i=0;i<R.length;i+=16)await suche(R.slice(i,i+16));aus.proben=n;aus.teuer.sort((a,b)=>b[0]-a[0]);
const T=new Set(aus.teuer.map(x=>x[1]));an(R.filter(x=>!T.has(x[1])));document.body.offsetHeight;aus.ohneTeure=mess();return aus;});
fs.writeFileSync(`${K}/has/allein-${drole}-${breite}${weg.replace(/\W/g,"_")}.json`,JSON.stringify(z,null,1));console.log(JSON.stringify({...z,teuer:z.teuer.length}));process.exit(0);
