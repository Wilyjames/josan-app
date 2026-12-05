import { demoData } from "/home/user/wt/c-circuit-chromium/src/lib/demoData.js";
import { packWeek } from "/home/user/wt/c-circuit-chromium/src/lib/woche.js";
const d = demoData();
const w = packWeek(d.weeks[0]);
console.log("blocks", w.blocks.length, "tag", w.tag, Object.keys(w.blocks[0]));
for (const b of w.blocks.slice(0, 3)) { console.log(JSON.stringify(b).slice(0, 1500)); console.log("--"); }
console.log(Object.keys(d.demoStates || {}).join(" "));
console.log("projekte:", JSON.stringify((d.demoStates || {}).projekte || null).slice(0, 600));
console.log("ma:", d.stammdaten.mitarbeiter.slice(0, 6).map((m) => [m.id, m.name, m.funktion || m.funktionen]).join(" | "));
console.log("stamm keys:", Object.keys(d.stammdaten).join(" "));
console.log("kunden:", JSON.stringify(d.stammdaten.kunden || d.stammdaten.kundenListe || null).slice(0, 400));
