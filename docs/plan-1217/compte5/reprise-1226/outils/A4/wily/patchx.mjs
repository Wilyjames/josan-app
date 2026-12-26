import fs from "node:fs"; const S="/tmp/claude-0/s/783197278975/scratchpad/", d=S+"dist45/assets/", f=fs.readdirSync(d).find((x)=>/^gewichte1225-.*\.js$/.test(x));
const m=await import(d+f), alt=process.argv[2], g=structuredClone(Object.values(m).find((x)=>x&&x.klassen));
const [neu,satz]={A:["x:angebot-schreiben","Erstell ein Angebot für einen Kunden"],D:["x:diagramm-stunden","Zeig mir ein Diagramm der Stunden"],G:["x:geraet-abmelden","Melde ein altes Gerät ab"]}[alt];
const i=g.klassen.findIndex((k)=>k[0]==="x:notiz-loeschen"); g.klassen[i]=[neu,satz]; g.b[i]=40; const name=Object.keys(m).find((k)=>m[k]&&m[k].klassen);
const z=S+"distx/assets/"+f; fs.unlinkSync(z); fs.writeFileSync(z, name==="default"?`export default ${JSON.stringify(g)}`:`const e=${JSON.stringify(g)};export{e as ${name}}`); console.log(neu,i,name);
