// banc vivant : chaque fichier N.js de jobs/ est joué (async, paramètres ci-dessous), sortie N.out
import fs from "node:fs"; import path from "node:path";
const S=process.env.S; const {bankStarten,KONTEN}=await import(process.env.WUR+"/scripts/planspiel-abnahme-1222/bank.mjs");
const t0=Date.now(); const {weltVoll,VOLL}=await import(process.env.WUR+"/scripts/planspiel-abnahme-1222/welt-voll.mjs"); globalThis.VOLL=VOLL; const bank=await bankStarten({welt:weltVoll(),karte:process.env.KARTE,dist:process.env.DIST,bauen:false,an:(process.env.AN||"").split(",").filter(Boolean)});
const sess={}; const J=process.env.JOBS||S+"/jobs"; fs.mkdirSync(J,{recursive:true});
const auf=async(drole,breite=1440,extra={})=>{const k=drole+":"+breite; if(!sess[k])sess[k]=await bank.sitzung({drole,breite,planspiel:false,...extra}); return sess[k];};
fs.writeFileSync(J+"/bereit",String(Date.now()-t0)); const lauf=async(f)=>{const n=path.join(J,f),o=[];const log=(...a)=>o.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" "));const t=Date.now();
 try{const F=Object.getPrototypeOf(async()=>{}).constructor; const r=await Promise.race([new F("bank","auf","log","S","KONTEN","sess",fs.readFileSync(n,"utf8"))(bank,auf,log,S,KONTEN,sess),new Promise((_,j)=>setTimeout(()=>j(new Error("délai")),1500000))]); if(r!==undefined)log(r);}catch(e){log("FEHLER "+(e.stack||e).toString().slice(0,900));}
 log(`(${Date.now()-t} ms)`); fs.writeFileSync(n.replace(/\.js$/,".tmp"),o.join("\n")); fs.renameSync(n.replace(/\.js$/,".tmp"),n.replace(/\.js$/,".out"));};
const fait=new Set(); for(;;){const l=fs.readdirSync(J); if(l.includes("ENDE"))break; const neu=l.filter(f=>f.endsWith(".js")&&!fait.has(f)&&!fs.existsSync(path.join(J,f.replace(/\.js$/,".out")))); neu.forEach(f=>fait.add(f)); for(const f of neu.sort()) await lauf(f); await new Promise(r=>setTimeout(r,200));}
await bank.zu(); process.exit(0);
