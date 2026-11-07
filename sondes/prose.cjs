// usage: node prose.cjs <worktree> <gueris.txt> — valeurs interpolées en prose dans les gestes guéris
const fs=require("fs"),wt=process.argv[2],D=wt+"/docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/",R=wt+"/scripts/v10/lauf4/ecran/rezepte/";
const ids=fs.readFileSync(process.argv[3],"utf8").split("\n").filter(Boolean);
const kat={};for(const f of fs.readdirSync(R).filter(f=>f.endsWith(".json")))try{const g=JSON.parse(fs.readFileSync(R+f));for(const t of g.toren||[])kat[t]=g}catch{}
const get=(o,p)=>p.split(".").reduce((a,k)=>a==null?a:a[k],o);let prose=0,ok=0,ex=[],par={};
for(const f of fs.readdirSync(D).filter(f=>f.endsWith(".json"))){let j;try{j=JSON.parse(fs.readFileSync(D+f))}catch{continue}const a=Array.isArray(j)?j:(j.gesten||[]);
for(const g of a){if(!ids.some(k=>k.endsWith("|"+g.id)||k.endsWith(g.id)))continue;const rz=kat[g.tor];if(!rz)continue;
const s=JSON.stringify(rz.schritte);const refs=[...s.matchAll(/\$\{?eingabe\.([\w.]+)/g)].map(m=>m[1]);
const bad=refs.map(r=>[r,get(g.eingabe,r)]).filter(([r,v])=>typeof v==="string"&&/[<«{]/.test(v));par[g.tor]=(par[g.tor]||0)+1;
if(bad.length){prose++;ex.push(g.id.slice(0,70)+" "+JSON.stringify(bad).slice(0,120))}else ok++}}
console.log("examinés",prose+ok,"prose",prose,"propres",ok,JSON.stringify(par));ex.slice(0,8).forEach(x=>console.log("  ",x));
