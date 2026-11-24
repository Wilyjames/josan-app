import fs from "node:fs"; import crypto from "node:crypto";
const [src,out,...kv]=process.argv.slice(2); const m=JSON.parse(fs.readFileSync(src));
for(const p of kv){const [k,v]=p.split("=");m[k]=v??"an";}
const s="{\n"+Object.keys(m).sort().map(k=>JSON.stringify(k)+": "+JSON.stringify(m[k])).join(",\n")+"\n}";
fs.writeFileSync(out,s); console.log(out, Object.keys(m).length, crypto.createHash("md5").update(s).digest("hex").slice(0,12));
