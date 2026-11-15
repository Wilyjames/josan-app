// node porte-stats.mjs <extrait origin_time> [coupure HH:MM:SS ...] — n, moy, p50, p95, max par chemin et par tranche
import fs from "fs";
const [f,...cut]=process.argv.slice(2);
const R=fs.readFileSync(f,"utf8").split("\n").filter(l=>/^\d/.test(l)).map(l=>{const c=l.split(" | ");return{t:c[0],d:+c[1],p:(c[3]||"").trim()}});
const q=(a,x)=>a[Math.min(a.length-1,Math.ceil(a.length*x)-1)];
const bornes=["00:00:00",...cut,"99"];
for(let i=0;i<bornes.length-1;i++)for(const p of [...new Set(R.map(r=>r.p))]){
 const a=R.filter(r=>r.p===p&&r.t>=bornes[i]&&r.t<bornes[i+1]).map(r=>r.d).sort((x,y)=>x-y);if(!a.length)continue;
 console.log(`${bornes[i]}→${bornes[i+1]} ${p} n=${a.length} moy=${Math.round(a.reduce((s,x)=>s+x,0)/a.length)} p50=${q(a,.5)} p95=${q(a,.95)} max=${a[a.length-1]}`)}
