import fs from "fs";process.env.VITE_PERF_MA_LEICHT_1223="an";process.env.VITE_PERF_MZ_SCHNELL_1218="an";const S="/tmp/claude-0/s/687637655732/scratchpad/";
const C=await import(S+"w-prod/scripts/lib/chunk-plan.mjs");const g=JSON.parse(fs.readFileSync(S+"graph.json"));const ids=Object.keys(g),inf={};
for(const id of ids)inf[id]={importedIds:g[id].i,dynamicallyImportedIds:g[id].d,importers:[],dynamicImporters:[],isEntry:false,code:{length:g[id].n,toString(){return "x".repeat(g[id].n)}}};
for(const id of ids){for(const x of g[id].i)inf[x]&&inf[x].importers.push(id);for(const x of g[id].d)inf[x]&&inf[x].dynamicImporters.push(id);}
for(const id of ids)if(/\/index\.html$|\/src\/main\.jsx$/.test(id)&&!inf[id].importers.length)inf[id].isEntry=true;
const p=C.bootPlan(ids,(i)=>inf[i],C.START_DAZU,C.HUELLE_DAZU,C.MA_DAZU,C.MA_EIGEN,C.MZ_WURZELN,C.MA_SPAET);
const k=x=>x.replace(/.*\/src\//,"");const W=ids.find(x=>x.endsWith(process.argv[2]));const seen=new Map([[W,null]]),q=[W];while(q.length){const x=q.shift();for(const y of g[x].i)if(g[y]&&!seen.has(y)){seen.set(y,x);q.push(y)}}
const Z=process.argv[3];const S2=Z.startsWith("schirm:")?p.schirm[C.SCHIRME.findIndex(s=>s.includes("/"+Z.slice(7)))]:p[Z];let n=0,b=0;for(const x of S2)if(seen.has(x)){n++;b+=g[x].n;if(!S2.has(seen.get(x))){let a=[],y=x;while(y&&a.length<5){a.push(k(y));y=seen.get(y)}console.log((g[x].n>>10)+"K",a.join(" < "))}}console.log(Z,"von",S2.size,"in der Hülle",n,b>>10,"K roh");
