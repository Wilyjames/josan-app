import {oeffnen} from "./frisch.mjs";const [,,drole="chefin",br="390",weg="/lage"]=process.argv;const {p,c}=await oeffnen({drole,breite:+br,weg});
await c.send("Emulation.setCPUThrottlingRate",{rate:4});
const ziele={lage:'.lgn-denkt [data-anker="lage.horizonte"] .lgn-fach[data-zeigt]',drittel:null,mitte:"mitte"};
for(const [name,sel] of Object.entries(ziele)){const ev=[],h=e=>ev.push(...e.value);c.on("Tracing.dataCollected",h);
await c.send("Tracing.start",{transferMode:"ReportEvents",traceConfig:{includedCategories:["devtools.timeline","blink.user_timing"]}});
const ms=await p.evaluate(async(sel)=>{const orte=[...document.querySelectorAll(".content *,.macontent *")].filter(e=>e.children.length>1&&e.getClientRects().length);const o=(sel==="mitte"?orte[orte.length>>1]:sel&&document.querySelector(sel))||orte[Math.floor(orte.length/3)];const l=[];for(let i=0;i<7;i++){const d=document.createElement("div");d.className="probe-x";d.append(document.createElement("span"));const t=performance.now();performance.mark("K7a");o.append(d);await Promise.resolve();document.body.offsetHeight;performance.mark("K7b");l.push(performance.now()-t);await new Promise(r=>setTimeout(r,80));d.remove();document.body.offsetHeight;await new Promise(r=>setTimeout(r,80));}return [o.className,o.children.length,+l.sort((a,b)=>a-b)[3].toFixed(1)];},sel);
const f=new Promise(r=>c.once("Tracing.tracingComplete",r));await c.send("Tracing.end");await f;c.off("Tracing.dataCollected",h);
const a=ev.filter(e=>e.name==="K7a").map(e=>e.ts),b=ev.filter(e=>e.name==="K7b").map(e=>e.ts);const sum={};a.forEach((t,i)=>{for(const e of ev)if(e.ph==="X"&&e.ts>=t&&e.ts<=b[i]&&e.dur){(sum[e.name]??=[]).push([i,e.dur/1000,e.args.elementCount]);}});
const med=x=>x.sort((u,v)=>u-v)[x.length>>1];
console.log(drole,br,weg,name,JSON.stringify(ms),Object.entries(sum).filter(([n])=>/^(FunctionCall|UpdateLayoutTree|Layout)$/.test(n)).map(([n,l])=>{const pro=Array(7).fill(0),z=Array(7).fill(0);l.forEach(([i,d,n])=>{pro[i]+=d;z[i]+=n||0;});return n+" "+med(pro).toFixed(1)+"ms"+(n==="UpdateLayoutTree"?" ("+med(z)+" Elemente)":"");}).join(" · "));}
process.exit(0);
