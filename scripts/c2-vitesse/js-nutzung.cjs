// C2-VITESSE (22.12.2026) — couverture JS jusqu'à la Lage (banc app.mjs --js-nutzung) → modules de la coque d'App jamais appelés, frontière.
// usage : node jsnutz.cjs <dist-mit-maps> <graph.json> <couvertures...>
const fs=require("fs"), path=require("path");
const {TraceMap, originalPositionFor}=require("/home/user/josan-app/node_modules/@jridgewell/trace-mapping");
const [dist, graphF, ...covs]=process.argv.slice(2);
const norm=(p)=>{ const i=p.indexOf("src/"); return i>=0? p.slice(i):p; };
const used=new Set(); const maps=new Map();
for(const cf of covs){ for(const sc of JSON.parse(fs.readFileSync(cf,"utf8"))){
  let m=maps.get(sc.url); if(m===undefined){ try{ const js=fs.readFileSync(path.join(dist,sc.url),"utf8"); const ls=[0]; for(let i=0;i<js.length;i++) if(js.charCodeAt(i)===10) ls.push(i+1); m={tm:new TraceMap(fs.readFileSync(path.join(dist,sc.url)+".map","utf8")), ls}; }catch{ m=null; } maps.set(sc.url,m); }
  if(!m) continue;
  for(const [a] of sc.f){ let lo=0,hi=m.ls.length-1; while(lo<hi){const mid=(lo+hi+1)>>1; if(m.ls[mid]<=a) lo=mid; else hi=mid-1;} const p=originalPositionFor(m.tm,{line:lo+1,column:a-m.ls[lo]}); if(p.source) used.add(norm(p.source)); }
}}
const g=require(path.resolve(graphF)); const ids=Object.keys(g); const s=x=>norm(x);
const app=ids.find(x=>x.endsWith("/src/legacy/App.jsx"));
const hull=(w,ohne)=>{const m=new Set();const o=[w];while(o.length){const x=o.pop();if(m.has(x)||(ohne&&ohne.has(x))||!g[x])continue;m.add(x);o.push(...g[x].s);}return m;};
const start=new Set(); for(const id of ids) if(g[id].e) for(const x of hull(id)) start.add(x);
const A=[...hull(app)].filter(x=>/\/src\//.test(x)&&!start.has(x));
const W=(arr)=>arr.reduce((a,x)=>a+(g[x].n||0),0);
const U=A.filter(x=>used.has(s(x))), C=A.filter(x=>!used.has(s(x))&&x!==app);
console.log("modules sources touchés :",used.size,"| coque d'App hors start :",A.length,"modules",(W(A)/1e6).toFixed(2),"Mo");
console.log("  exécutés avant la Lage :",U.length,(W(U)/1e6).toFixed(2),"Mo | jamais appelés :",C.length,(W(C)/1e6).toFixed(2),"Mo");
// frontière : modules non appelés importés par un module appelé (ou par App)
const Cs=new Set(C); const fr=new Map();
for(const u of [app,...U]) for(const x of g[u].s) if(Cs.has(x)){ if(!fr.has(x)) fr.set(x,[]); fr.get(x).push(u); }
// poids exclusif : ce qui sort de la coque si on coupe toutes les arêtes vers x
const res=[]; const A0=new Set(A);
for(const [x,imp] of fr){ const R=hull(app,new Set([x])); const ex=A.filter(y=>!R.has(y)); res.push([W(ex),x,imp.length,imp.slice(0,3).map(s)]); }
res.sort((a,b)=>b[0]-a[0]);
console.log("frontière :",fr.size,"modules ; les plus lourds (poids exclusif, importeurs) :");
for(const [w,x,n,imp] of res.slice(0,+process.env.TOP||40)) console.log(((w/1e3)|0).toString().padStart(6),"Ko",s(x).padEnd(70),n,"←",imp.join(", "));
