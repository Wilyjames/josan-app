// F1 : chaque rôle ouvre chaque écran ; note toute réponse >= 400 et toute .single() vide (transaction annulée)
import fs from "node:fs";
const S="/tmp/claude-0/s/742886069821/scratchpad",Z=S+"/zug/scripts/planspiel-abnahme-1222/";const { bankStarten } = await import(Z+"bank.mjs"); const { weltFaelle } = await import(Z+"welt-faelle.mjs");
const wer=process.env.WER.split(","),V=[...new Set([...fs.readFileSync(S+"/zug/src/lib/rechteModulKarte.js","utf8").matchAll(/^\s{2}([a-z_0-9]+):\s*\{ liest/gm)].map(m=>m[1]))];
const b=await bankStarten({karte:S+"/k-heute.tsv",dist:S+"/bank/"+(process.env.D||"ec-z20"),bauen:false,welt:weltFaelle({})});const aus={};
for(const w of wer){const s=await b.sitzung({drole:w,breite:w==="mitarbeiter"?390:1440,planspiel:false});let n0=s.http4.length;const z=[];const nimm=(wo)=>{for(const x of s.http4.slice(n0))z.push([wo,x]);n0=s.http4.length;};nimm("start");
 for(const v of V){await s.geh("/"+v).catch(e=>z.push([v,"GEH "+e.message.slice(0,80)]));await s.page.waitForTimeout(500);await s.page.mouse.move(700,500);for(let i=0;i<4;i++){await s.page.mouse.wheel(0,900);await s.page.waitForTimeout(120);}await s.ruhig(8000,400);nimm(v);}
 aus[w]={anfragen:s.rufe.length,z,fremd:s.rest.fremd};const m={};for(const[wo,x]of z){const k=x.replace(/[0-9a-f-]{36}/g,"#");(m[k]=m[k]||[]).push(wo);}
 console.log("##",w,"Anfragen",s.rufe.length,"Fehler",z.length,"Schirme",V.length);for(const[k,l]of Object.entries(m).sort((a,b)=>b[1].length-a[1].length))console.log("  ",l.length,k.slice(0,230),"@",[...new Set(l)].slice(0,4).join(","));
 const f={};for(const x of s.rest.fremd)f[x.slice(0,140)]=(f[x.slice(0,140)]||0)+1;console.log("   doublure:",JSON.stringify(f).slice(0,600));await s.zu();}
await b.zu();fs.writeFileSync(S+`/f1-${wer.join("_")}.json`,JSON.stringify(aus));process.exit(0);
