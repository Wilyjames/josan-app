import fs from "node:fs"; import path from "node:path";
const [aidesF, testsF] = process.argv.slice(2);
const aides = new Set(fs.readFileSync(aidesF,"utf8").trim().split("\n").map(p=>path.resolve(p)));
const re = /(?:from\s*|import\s*\(\s*|require\s*\(\s*|req\s*\(\s*)["'](\.{1,2}\/[^"']+)["']/g;
const memo = new Map();
function lance(f, seen=new Set()){ if(seen.has(f)) return null; seen.add(f);
  if (aides.has(f)) return f; let src; try{src=fs.readFileSync(f,"utf8")}catch{return null}
  for (const m of src.matchAll(re)) { let p=path.resolve(path.dirname(f), m[1]);
    for (const c of [p,p+".js",p+".mjs",p+".jsx"]) if (fs.existsSync(c)&&fs.statSync(c).isFile()) { if(!c.includes("/src/")&&!c.includes("/scripts/")) break; const r = aides.has(c)?c:(c.includes("__tests__")||path.basename(c).startsWith("_")?lance(c,seen):null); if (r) return r; break; } }
  return null; }
for (const t of fs.readFileSync(testsF,"utf8").trim().split("\n")) { const r = lance(path.resolve(t)); if (r) console.log(t+" -> "+path.relative(process.cwd(),r)); }
