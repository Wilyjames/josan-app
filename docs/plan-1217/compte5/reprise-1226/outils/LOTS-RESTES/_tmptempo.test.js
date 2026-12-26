import { createRequire } from "module"; const require = createRequire(import.meta.url);
import { it, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { lies, laden, firmaSetzen, KARTE } from "./_lies1225.js";
beforeAll(async () => { const K = { ...KARTE, "josan:wissen_voll_1213": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); });
it("x", () => { const fs = require("fs"), Z = fs.readFileSync(process.env.EIN, "utf8").split("\n").filter(Boolean).map((l) => l.split("|")).filter((z) => z.length > 2); const t = [];
 for (let i = 0; i < 5; i++) lies(Z[i][2], Z[i][0]);
 for (const z of Z) { const a = performance.now(); lies(z[2], z[0]); t.push([performance.now() - a, z[0], z[2]]); }
 const s = t.map((x) => x[0]).sort((a, b) => a - b), g = (d) => { const l = t.filter((x) => (x[1] === "mitarbeiter") === d).map((x) => x[0]); return (l.reduce((a, b) => a + b, 0) / l.length).toFixed(0); };
 fs.writeFileSync(process.env.AUS, `n ${s.length} median ${s[s.length >> 1].toFixed(0)} p90 ${s[Math.floor(s.length * 0.9)].toFixed(0)} max ${s.at(-1).toFixed(0)} buero ${g(false)} ma ${g(true)}\n` + t.sort((a, b) => b[0] - a[0]).slice(0, 5).map((x) => `${x[0].toFixed(0)} ${x[1]} ${x[2]}`).join("\n") + "\n"); }, 400000);
