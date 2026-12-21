import { basisAufbauen, als, DROLES } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:fuelreq',$1,1,now())", [JSON.stringify({ anfragen: [{ id: "f1", maId: "x", betragFreigegeben: 5 }], transaktionen: [], belege: [], konten: {} })]);
for (const n of DROLES) console.log(n, JSON.stringify(await als(db, n, async () => (await db.query("select public.app_state_schreibbar('state:fuelreq') s, public.app_state_lesbar('state:fuelreq') l, public.authorize('kraftstoff.daten_lesen') g")).rows[0])));
