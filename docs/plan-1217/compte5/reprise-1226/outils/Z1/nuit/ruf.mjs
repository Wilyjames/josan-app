// UN appel dans un processus neuf : état dans un fichier
import fs from "node:fs"; import {welt,JETZT,HEUTE} from "./welt.mjs";
const [,,rechner,bau,datei,tag]=process.argv; const t0=performance.now();
const M=await import(rechner), tl=performance.now()-t0;
const z=fs.existsSync(datei)?JSON.parse(fs.readFileSync(datei,"utf8")):{teile:[],eingang:null,proben:null,ms:[],rufe:0};
const c0=process.cpuUsage();
const r=await M.nachtLauf({karteLesen:async()=>({"zwilling:nacht_server_1224":"an"}),standHolen:async()=>welt(+bau),jetzt:()=>JETZT,
 nehmen:async()=>z.proben&&z.teile.length>=z.proben.length?{grund:"fertig"}:{marke:"x",tag,heute:HEUTE,eingang:z.eingang,proben:z.proben,ab:z.teile.length},
 speichern:async(m,p)=>{ if(p.eingang){z.eingang=p.eingang;z.proben=p.proben;} if(p.teile) z.teile.push(...p.teile); z.ms.push(p.ms); z.rufe++; const f=z.teile.length>=z.proben.length; return {gespeichert:true,fertig:f,...(f?{}:{marke:"x"})}; },
 scheitern:async(m,g)=>{console.log("scheitern",g)}});
const c=process.cpuUsage(c0); fs.writeFileSync(datei,JSON.stringify(z)); console.log(JSON.stringify({...r,laden:Math.round(tl),cpu:Math.round((c.user+c.system)/1000),kb:Math.round(z.eingang.length/1024)}));
