import fs from "node:fs"; import { it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { laden, firmaSetzen, KARTE, lies } from "./_lies1225.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an" };
it("x", async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); const o = [];
 for (const z of process.env.Q.split("|")) { const [p, q] = z.split("#"), r = lies(q, p); o.push(`${q}\n  => ${r.ziel} ${r.art} ${String(r.text).slice(0, 160)}`); for (const k of r.knoepfe || []) { const y = lies(k, p); o.push(`     [${k}] → ${y.ziel} ${y.art} ${String(y.satz || y.text || "").slice(0, 120)}`); } }
 fs.writeFileSync(process.env.AUS, o.join("\n") + "\n"); }, 60000);
