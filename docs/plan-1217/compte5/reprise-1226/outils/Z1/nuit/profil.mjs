// coût par panne dans UN processus : la première, puis les suivantes
import {welt,JETZT} from "./welt.mjs";
const [,,rechner,bau,tag]=process.argv; const M=await import(rechner);
const EIN0=M.eingangBauen(welt(+bau),JETZT); let z={};
let uhren=[]; const uhr=()=>{const t=performance.now();uhren.push(t);return t;};
await M.nachtLauf({karteLesen:async()=>({"zwilling:nacht_server_1224":"an"}),standHolen:async()=>welt(+bau),jetzt:()=>JETZT,nehmen:async()=>({marke:"x",tag,heute:"2026-12-20"}),speichern:async(m,p)=>{z=p},scheitern(){}});
// l'horloge est lue une fois avant chaque panne : on ne la fait avancer que par nos lectures
const marken=[]; let n=0;
await M.nachtLauf({karteLesen:async()=>({"zwilling:nacht_server_1224":"an"}),nehmen:async()=>({marke:"x",tag,eingang:z.eingang,proben:z.proben,ab:0}),speichern:async()=>{},scheitern(m,g){console.log(g)},uhr:()=>{marken.push(performance.now());return 0;}});
const d=marken.slice(1).map((t,i)=>t-marken[i]).map(x=>Math.round(x)); console.log(bau,"pannen",z.proben.length,"erste",d.slice(0,6).join(" "),"… letzte",d.slice(-12).join(" "),"summe",d.reduce((a,b)=>a+b,0));
