import fs from "node:fs";
const L=(b,w,s)=>{const j=JSON.parse(fs.readFileSync(`${process.argv[2]}/o-${b}-${w}-${s}.txt`,"utf8").split("\n").find(l=>l.startsWith("ERGEBNIS ")).slice(9));return j.saetze[0].laeufe[0];};
for(const w of [1440,390])for(const s of ["light","dark"]){
 console.log("##",w,s);
 for(const b of ["avant","ref","apres"]){const l=L(b,w,s),m=l.mess;
  console.log(b.padEnd(6),"rows h",m.rows.map(r=>r.h).join("/"),"| pad",[...new Set(m.rows.map(r=>r.pad))].join(";"),"| label fs",[...new Set(m.rows.map(r=>r.kids[0]&&r.kids[0].fs))].join(","),"| gap",[...new Set(m.rows.map(r=>r.gap))].join(";"),"| entre lignes",m.gaps.filter(g=>g<50).join(","),"| pastilles h",[...new Set(m.rows.flatMap(r=>r.kids.filter(k=>/wchip/.test(k.t)).map(k=>k.h)))].join(","),"| docW",m.docW,"vw",m.vw,"console",(l.konsole||[]).length,"nav",l.navigiert,l.wurzel);}
}
