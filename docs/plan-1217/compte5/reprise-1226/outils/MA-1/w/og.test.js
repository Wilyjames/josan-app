import fs from "node:fs"; import { it } from "vitest"; import { ohneGefahr } from "../../modules/assistent/voll1224/gefahr1225.js";
it("x",()=>{const o=[], z={namen:["Dario Beispiel","Cleo Musterfeld","Piet Entwurf","Elif Übungsberg","Enno Sandmark"],orte:["Übungstal Tunnel","Beispielhausen Bf","Musterstadt Gbf"],jetzt:new Date("2026-12-24T09:00:00+01:00")};
for(const l of fs.readFileSync(process.env.EIN,"utf8").split("\n").filter(Boolean)){const [p,s]=l.split("#"); o.push(p+" # "+s.slice(0,70)+" => "+ohneGefahr(s,{...z,drole:p}));} fs.writeFileSync(process.env.AUS,o.join("\n")+"\n");});
