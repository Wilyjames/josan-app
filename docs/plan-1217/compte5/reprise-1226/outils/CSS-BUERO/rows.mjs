import fs from "node:fs";
const f=process.argv[2];const l=JSON.parse(fs.readFileSync("dump/"+f+".json"));const nr=e=>[e.id,...(e.ids||[])].map(i=>String(i).toLowerCase());
l.zeilen.forEach(z=>{const h=l.eintraege.filter(e=>nr(e).some(x=>z.includes(x)));console.log(z.length,h.length,[...new Set(h.map(e=>[e.regel,e.was,e.anzahl].join("¦")))].slice(0,3).join(" || "),"→",[...new Set(h.map(e=>e.wo+"/"+(e.person||"")+"/"+e.wann))].slice(0,4).join("; "))});
console.log("OHNE Z",l.eintraege.filter(e=>!l.zeilen.some(z=>nr(e).some(x=>z.includes(x)))).map(e=>[e.art,e.regel,e.was,e.wo].join("¦")));console.log("DANACH",l.danach.map(e=>[e.art,e.regel,e.was,e.wo,e.tag].join("¦")))
