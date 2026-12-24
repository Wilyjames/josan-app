import fs from "node:fs";const S=process.env.S,z=process.argv[2];const A=JSON.parse(fs.readFileSync(`${S}/${z}-vor.json`)),B=JSON.parse(fs.readFileSync(`${S}/${z}-jetzt.json`));
const n=t=>t.replace(/[\d.,:–-]+/g,"#").replace(/\p{Extended_Pictographic}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
for(const k of Object.keys(A)){const a=A[k],b=B[k];if(!b){console.log("##",k,"FEHLT");continue;}const mb=new Map();for(const [art,t,y] of b.l){const q=(art==="@"?"@":"")+n(t);if(!mb.has(q))mb.set(q,y);}
const weg=[],tief=[],seen=new Set();for(const [art,t,y] of a.l){const q=(art==="@"?"@":"")+n(t);if(!q||seen.has(q))continue;seen.add(q);if(!mb.has(q))weg.push(`${art}${t}@${y}`);else if(mb.get(q)-y>900)tief.push(`${art}${t} ${y}→${mb.get(q)}`);}
console.log(`## ${k} h ${a.h}→${b.h} ${a.pfad}→${b.pfad}\n WEG(${weg.length}): ${weg.slice(0,+process.argv[3]||60).join(" ¦ ")}\n TIEFER(${tief.length}): ${tief.slice(0,25).join(" ¦ ")}`);}
