import fs from "node:fs";
import { basisAufbauen, als } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const src = fs.readFileSync(new URL("./bench.mjs", import.meta.url), "utf8");
const { fuel } = new Function(src.slice(src.indexOf("const tage"), src.indexOf("const messen")) + "; return { fuel };")();
for (const n of [Number(process.argv[2] || 500)]) {
  await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:fuelreq',$1,1,now()) on conflict (key) do update set value = excluded.value", [JSON.stringify(fuel(n))]);
  for (const w of ["aus", "an"]) {
    await db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kraftstoff:geld_einsatzleitung_maske', $1::text)) on conflict (key) do update set value = coalesce(public.app_config.value,'{}') || excluded.value", [w]);
    for (const r of ["einsatzleiter", "teamleiter"]) {
      const ts = []; for (let k = 0; k < 3; k++) { const t = performance.now(); await als(db, r, () => db.query("select length(public.app_state_eigen_lesen('state:fuelreq')::text)")); ts.push(performance.now() - t); }
      ts.sort((a, b) => a - b); console.log(n, w, r, Math.round(ts[1]), "ms");
    }
  }
}
