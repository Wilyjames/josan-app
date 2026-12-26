import { it } from "vitest";
import { katalogHeute } from "/home/user/josan-app/src/modules/planspiel1215/host/plan1222/heute/stand.js";
import fs from "fs"; let O=""; const schreib=(...a)=>{O+=a.map((x)=>typeof x==="string"?x:JSON.stringify(x)).join(" ")+"\n";fs.writeFileSync("/tmp/claude-0/s/419036702540/scratchpad/kat.txt",O)};
it("x", () => { const K = katalogHeute(); schreib(Object.keys(K)); const A = K.ablaeufe || K.katalog; const l = Array.isArray(A) ? A : Object.values(A); schreib(l.length, JSON.stringify(l[5], null, 1).slice(0, 3500));
 const f = {}; const p = {}; for (const a of l) for (const s of a.schritte || []) { f[s.funktion || s.funktion_id] = (f[s.funktion || s.funktion_id] || 0) + 1; for (const x of [].concat(s.profile || s.profil || [])) p[x] = (p[x] || 0) + 1; } schreib(f, p);
 schreib(l.map((a) => a.id + ":" + JSON.stringify(a.ausloeser || a.start || null).slice(0,100)).slice(0, 25).join("\n")); });
