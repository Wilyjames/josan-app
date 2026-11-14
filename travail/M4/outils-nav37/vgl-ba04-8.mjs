import fs from "node:fs";
const L=(f)=>JSON.parse(fs.readFileSync(f,"utf8").split("\n").find(l=>l.startsWith("ERGEBNIS ")).slice(9)).saetze[0].laeufe;
const P="/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad";
for(const w of [390,1440]){
 const g=L(`${P}/fe/ogel-${w}-light.txt`),p=L(`${P}/df/oprod-${w}-light.txt`);
 for(const nr of ["df-1-vorher","df-2-krank","df-3-zurueck"]){
  const a=g.find(x=>x.nr==nr&&x.tag.startsWith("aus-")),b=p.find(x=>x.nr==nr&&x.tag.startsWith("aus-")),e=g.find(x=>x.nr==nr&&x.tag.startsWith("ein-"));
  const kn=(x)=>((x.texte||"").match(/(\d) BEENDET (\d) NOCH OFFEN (\d) DURCHGEF.HRT (\d) NICHT/)||[]).slice(1).join("/");
  const ok=(x)=>x.schritte.every(y=>y.endsWith("✓"));
  console.log(w,nr,"pas gel",ok(a),"prod",ok(b),"kpi gel",kn(a),"prod",kn(b),"EIN",kn(e));
 }}
