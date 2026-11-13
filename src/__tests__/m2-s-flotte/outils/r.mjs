import { basisAufbauen, als, KONTEN } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:material','{}',1,now())");
const perms = (await db.query("select permission, array_agg(rolle::text order by rolle::text) r from public.role_permissions where permission ~ '(material|miete|betraege|kosten|rentab|finanz|schreiben\\.material|lohn\\.select)' group by 1 order by 1")).rows;
for (const p of perms) console.log(p.permission.padEnd(34), p.r.join(","));
const o = {};
for (const n of Object.keys(KONTEN)) o[n] = await als(db, n, async () => (await db.query("select public.app_state_schreibbar('state:material') s, public.jwt_rolle()::text r")).rows[0]);
console.log("schreibbar state:material :", Object.entries(o).filter(([, v]) => v.s).map(([k]) => k).join(","));
console.log("rolle je Konto:", Object.entries(o).map(([k, v]) => k + "=" + v.r).join(" "));
