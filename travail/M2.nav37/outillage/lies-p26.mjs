import fs from "node:fs";
const o=fs.readFileSync(process.argv[2],"utf8").split("\n").find(l=>l.startsWith("ERGEBNIS "));const j=JSON.parse(o.slice(9));
for(const l of j.saetze[0].laeufe){const m=l.mess||l.messung||l.extra||{};const z=m.ziele||{};
 console.log(l.tag,"nav",l.navigiert,"wurzel",l.wurzel,"coarse",m.coarse,"ueberBreite",m.seitenbreiteUeber,"kahl",(l.mass?.kahl||[]).length,"kleber",(l.mass?.kleber||[]).length);
 for(const [k,v] of Object.entries(z)) if(v.n) console.log("   ",k,JSON.stringify(v));}
