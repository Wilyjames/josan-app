import fs from "fs"; const m={};
const walk=(o,f)=>{ if(Array.isArray(o)) o.forEach(x=>walk(x,f)); else if(o&&typeof o==="object"){ if(o.funktion_id!==undefined||o.funktion!==undefined) f(o); Object.values(o).forEach(x=>walk(x,f)); } };
for(const f of process.argv.slice(2)) walk(JSON.parse(fs.readFileSync(f,"utf8")),o=>{const k=(o.funktion_id||o.funktion)+" ← "+(o.profil||(o.teile||[]).map(t=>t.profil).join("+")); m[k]=(m[k]||0)+1;});
console.log(Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,70).map(x=>x.join(" ")).join("\n"));
