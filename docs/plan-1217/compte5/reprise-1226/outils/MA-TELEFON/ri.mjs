process.chdir("__SCRATCH__/z56");
const m=await import("__SCRATCH__/z56/scripts/rechte/rollen-inventar.mjs");
import fs from "node:fs";
const sch=await m.schemaLesen(); const st=[...m.jsStellen(),...m.sqlStellenAus(sch)]; const best=m.bestandLesen();
const neu=m.neueStellen(st,best); const src=new Map([...sch.fn.map(x=>["sql:funktion:"+x.sig,x.src]),...sch.pol.map(x=>["sql:policy:"+x.sig,x.src])]);
for(const s of neu){const q=(s.art==="sql"?src.get(s.datei):fs.readFileSync(s.datei,"utf8")).split("\n");s.um=q.slice(Math.max(0,s.zeile-4),s.zeile+3);}
const da=new Set(st.map(s=>s.sig));
fs.writeFileSync("../ri.json",JSON.stringify({neu,weg:best.stellen.filter(s=>!da.has(s.sig)).map(s=>s.sig)},null,1));
fs.writeFileSync("../ri-sql.json",JSON.stringify(Object.fromEntries(src)));
console.log(st.length,neu.length);process.exit(0)
