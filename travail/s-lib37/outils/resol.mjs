import fs from "node:fs"; import path from "node:path";
const R = "/home/user/josan-app"; process.chdir(R);
const cands = fs.readFileSync("/tmp/claude-0/s/nonatteints.txt","utf8").trim().split("\n");
const all = fs.readFileSync("/tmp/claude-0/s/all.txt","utf8").trim().split("\n").filter(f=>/\.(js|jsx|mjs|cjs|ts|tsx|html|json|sh|ps1)$/.test(f));
const EXT=["",".js",".jsx",".mjs",".cjs",".ts",".tsx","/index.js","/index.jsx"];
const res=(from,spec)=>{ let base;
  if(spec.startsWith(".")) base=path.join(path.dirname(from),spec); else if(spec.startsWith("/src/")||spec.startsWith("src/")) base=spec.replace(/^\//,""); else if(spec.startsWith("@/")) base="src/"+spec.slice(2); else return null;
  base=path.normalize(base.split("?")[0]); for(const e of EXT){ if(fs.existsSync(base+e)&&fs.statSync(base+e).isFile()) return base+e; } return null; };
const imp=new Map(cands.map(c=>[c,[]])); const ment=new Map(cands.map(c=>[c,[]])); const globs=[];
const re=/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*|new\s+URL\s*\(\s*|vi\.mock\s*\(\s*|vi\.importActual\s*\(\s*)["'`]([^"'`]+)["'`]/g;
for(const f of all){ let s; try{s=fs.readFileSync(f,"utf8")}catch{continue}
  for(const m of s.matchAll(re)){ const t=res(f,m[1]); if(t&&imp.has(t)&&t!==f) imp.get(t).push(f); }
  for(const m of s.matchAll(/import\.meta\.glob\(\s*["'`]([^"'`]+)["'`]/g)) globs.push([f,m[1]]);
  for(const c of cands){ if(c===f) continue; const rel=c.replace(/^src\//,""); const noext=rel.replace(/\.[a-z]+$/,""); if(s.includes(rel)||s.includes(noext+"\"")||s.includes(noext+"'")) ment.get(c).push(f); } }
const isT=f=>/__tests__|\.test\.|\.spec\./.test(f);
const out=[]; for(const c of cands){ const I=[...new Set(imp.get(c))], M=[...new Set(ment.get(c))].filter(x=>!I.includes(x));
  const g=globs.filter(([f,p])=>{ const b=path.join(path.dirname(f),p.split("*")[0]); return c.startsWith(path.normalize(b).replace(/\/$/,"")) && new RegExp(p.replace(/\./g,"\\.").replace(/\*\*\//g,"(.*/)?").replace(/\*/g,"[^/]*").replace(/^\.\.\//,"")).test(c.replace(/^src\/modules\//,"")); }).map(x=>x[0]);
  out.push({c, imp_src:I.filter(f=>f.startsWith("src/")&&!isT(f)), imp_test:I.filter(isT), imp_scripts:I.filter(f=>!f.startsWith("src/")&&!isT(f)), mention:M.filter(f=>!/\.md$|^docs\//.test(f)).slice(0,3), glob:g}); }
fs.writeFileSync("/tmp/claude-0/s/resol.json",JSON.stringify(out,null,1));
const k=o=>o.imp_src.length?"src":o.imp_test.length?"test":o.imp_scripts.length?"scripts":o.glob.length?"glob":o.mention.length?"mention":"RIEN";
const cnt={}; for(const o of out){cnt[k(o)]=(cnt[k(o)]||0)+1;} console.log(cnt);
for(const o of out) if(["RIEN","mention","glob"].includes(k(o))) console.log(k(o).padEnd(8),o.c,(o.mention.concat(o.glob)).slice(0,2).join(" "));
