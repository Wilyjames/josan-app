import fs from "node:fs";
for(const f of fs.readdirSync("dump")){const l=JSON.parse(fs.readFileSync("dump/"+f));const nr=e=>[e.id,...(e.ids||[])].map(i=>String(i).toLowerCase());
const Z=l.zeilen||[];let leer=0,ohne=0,mehrf=0;const bel=new Map();Z.forEach((z,i)=>{if(!z.length){leer++;return}const h=l.eintraege.filter(e=>nr(e).some(x=>z.includes(x)));if(!h.length)ohne++;h.forEach(e=>bel.set(e.id,(bel.get(e.id)||0)+1))});
console.log(f,JSON.stringify(l.bestand),"z",Z.length,"lohnleer",leer,"ohneEintrag",ohne,"eintrag>1z",[...bel.values()].filter(x=>x>1).length,"eintragOhneZ",l.eintraege.filter(e=>!bel.has(e.id)).length, "tageJeZ",Z.filter(z=>new Set(l.eintraege.filter(e=>nr(e).some(x=>z.includes(x))).map(e=>e.tag)).size>1).length)}
