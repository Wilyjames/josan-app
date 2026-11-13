import fs from "node:fs";
import { basisAufbauen, als } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const [key, rolle, n] = [process.argv[2], process.argv[3], Number(process.argv[4] || 2000)];
const src = fs.readFileSync(new URL("./bench.mjs", import.meta.url), "utf8");
const kopf = src.slice(src.indexOf("const tage"), src.indexOf("const messen"));
const { fuel, mat } = new Function(kopf + "; return { fuel, mat };")();
const wert = key === "state:fuelreq" ? fuel(n) : mat(n);
await db.query("insert into public.app_state (key, value, version, updated_at) values ($1,$2,1,now())", [key, JSON.stringify(wert)]);
let z = 0;
const lauf = async () => { const ts = []; for (let k = 0; k < 5; k++) { z++; (wert.anfragen || wert.bewegungen)[3].status = "s" + z; const v = JSON.stringify(wert); const t = performance.now();
  await als(db, rolle, () => db.query("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1", [key, v])); ts.push(performance.now() - t); } ts.sort((a, b) => a - b); return Math.round(ts[2]); };
const alle = await lauf(); console.log("tous les déclencheurs", alle, "ms ; blob", Math.round(JSON.stringify(wert).length / 1024), "Ko");
const trg = (await db.query("select tgname from pg_trigger where tgrelid='public.app_state'::regclass and not tgisinternal order by 1")).rows.map((r) => r.tgname);
const res = [];
for (const t of trg) { await db.exec(`alter table public.app_state disable trigger "${t}"`); const m = await lauf(); await db.exec(`alter table public.app_state enable trigger "${t}"`); if (alle - m >= 3) res.push([t, alle - m]); }
res.sort((a, b) => b[1] - a[1]); for (const r of res) console.log(String(r[1]).padStart(5), "ms", r[0]);
await db.exec("alter table public.app_state disable trigger user"); console.log("sans aucun déclencheur", await lauf(), "ms");
