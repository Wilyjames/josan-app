import fs from "node:fs"; import path from "node:path";
const RE=/chromium|playwright|puppeteer|headless|\bbrowserStarten\b|pw-browsers|launch\(/;
const memo=new Map();
function nav(f,seen=new Set()){ if(seen.has(f))return false; seen.add(f); if(memo.has(f))return memo.get(f);
  let s; try{s=fs.readFileSync(f,"utf8");}catch{return false;}
  let r=RE.test(s);
  if(!r){ for(const m of s.matchAll(/(?:from\s+|import\(\s*|require\(\s*)["'](\.{1,2}\/[^"']+)["']/g)){ let p=path.resolve(path.dirname(f),m[1]);
    for(const c of [p,p+".js",p+".mjs",p+".jsx",p+"/index.js"]) if(fs.existsSync(c)&&fs.statSync(c).isFile()){ if(!/\/src\/(lib|modules|components|data|legacy)\//.test(c)||/__tests__/.test(c)){ if(nav(c,seen)){r=true;} } break; }
    if(r)break; } }
  memo.set(f,r); return r; }
const L=fs.readFileSync(process.argv[2],"utf8").trim().split("\n");
for(const f of L) if(nav(path.resolve(f))) console.log(f);
