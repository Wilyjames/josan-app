import fs from "node:fs";
const j=JSON.parse(fs.readFileSync(process.argv[2],"utf8").split("\n").find(l=>l.startsWith("ERGEBNIS ")).slice(9));const l=j.saetze[0].laeufe[0];const m=l.mess||{};
console.log(l.tag,"nav",l.navigiert,"wurzel",l.wurzel,"n",m.n,"gaps",(m.gaps||[]).join(","),"docW",m.docW,"vw",m.vw,"konsole",(l.konsole||[]).length);
for(const r of (m.rows||[]))console.log("  ",r.cls,"h",r.h,"pad",r.pad,"gap",r.gap,"mb",r.mb,"|",r.kids.slice(0,7).map(k=>k.t+":"+k.h+":"+k.fs+":"+k.txt).join(" | "));
