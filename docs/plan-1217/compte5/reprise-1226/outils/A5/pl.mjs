import fs from "node:fs";process.env.VITE_PERF_MA_LEICHT_1223="an";process.env.VITE_PERF_MZ_SCHNELL_1218="an";const S="/tmp/claude-0/s/687637655732/scratchpad/";
const C=await import(S+"w-prod/scripts/lib/chunk-plan.mjs");const g=JSON.parse(fs.readFileSync(S+"graph.json"));const ids=Object.keys(g),inf={};
for(const id of ids)inf[id]={importedIds:g[id].i,dynamicallyImportedIds:g[id].d,importers:[],dynamicImporters:[],isEntry:false,code:{length:g[id].n,toString(){return "x".repeat(g[id].n)}}};
for(const id of ids){for(const x of g[id].i)inf[x]&&inf[x].importers.push(id);for(const x of g[id].d)inf[x]&&inf[x].dynamicImporters.push(id);}
for(const id of ids)if(/\/index\.html$|\/src\/main\.jsx$/.test(id)&&!inf[id].importers.length)inf[id].isEntry=true;
const p=C.bootPlan(ids,(i)=>inf[i],C.START_DAZU,C.HUELLE_DAZU,C.MA_DAZU,C.MA_EIGEN,C.MZ_WURZELN,C.MA_SPAET);
const O=["huelle","gemeinMa","gemeinNach","gemein","buero","depotMa","depot","lageMa","lageLauf","lage","depotSpaet","schirmApp","maApp","nachH","schirmMa","schirmMaZwei","schirmViele","schirmLauf","schirmFrage","maGeteilt","maSpaetGeteilt","lauf"];
const wo=x=>O.find(n=>p[n]&&p[n].has(x))||"-";const k=x=>x.replace(/.*\/src\//,"");
if(process.argv[2]==="kanten"){const z={};for(const x of ids){const a=wo(x);if(a==="-")continue;for(const y of g[x].i){const b=wo(y);if(!/\/src\//.test(y))continue;if(b==="-"||O.indexOf(b)>O.indexOf(a)){const s=a+"→"+b;(z[s]??=[]).push(k(x)+" → "+k(y))}}}for(const [a,b] of Object.entries(z))console.log(a,b.length,b.slice(0,4).join(" | "))}
else for(const s of process.argv.slice(2))for(const x of ids.filter(x=>x.includes(s)))console.log(k(x),wo(x),O.filter(n=>p[n].has(x)).join());
