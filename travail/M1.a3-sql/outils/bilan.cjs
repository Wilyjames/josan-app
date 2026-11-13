const fs=require("fs"),path=require("path");
const [,,W,P,...lists]=process.argv; const R=path.join(path.dirname(process.argv[1]),"runs");
const prevus=new Set(lists.flatMap(l=>fs.readFileSync(l,"utf8").split("\n").filter(Boolean)));
const joues=new Map(); let tests={p:0,f:0,s:0}; const rouges=[];
for(const f of fs.readdirSync(R).filter(f=>f.startsWith(P+"-lot-")&&f.endsWith(".json"))){
  const j=JSON.parse(fs.readFileSync(path.join(R,f)));
  for(const r of j.testResults){const n=path.relative(W,r.name);joues.set(n,r.status);
    for(const a of r.assertionResults){if(a.status==="passed")tests.p++;else if(a.status==="failed")tests.f++;else tests.s++;}
    if(r.status!=="passed")rouges.push(n+" :: "+(r.message||"").split("\n")[0].slice(0,160)+" | "+r.assertionResults.filter(a=>a.status==="failed").map(a=>a.fullName).join(" ; ").slice(0,200));}
}
const manq=[...prevus].filter(n=>!joues.has(n)), hors=[...joues.keys()].filter(n=>!prevus.has(n));
console.log(`prévus ${prevus.size} · joués ${[...joues.keys()].filter(n=>prevus.has(n)).length} · manquants ${manq.length} · hors liste ${hors.length} · fichiers rouges ${rouges.length} · tests ${tests.p} verts / ${tests.f} rouges / ${tests.s} autres`);
manq.forEach(n=>console.log("MANQUE "+n)); hors.forEach(n=>console.log("HORS "+n)); rouges.forEach(n=>console.log("ROUGE "+n));
