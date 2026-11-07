// Relecture C.aud-droits (m6ob) : state:dokumentationen — que lisent la MA et une Dispo sans montants ?
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
let db;
beforeAll(async () => { db = await weltAufbauen(); }, 900000);
afterAll(async () => db && db.close());
const V = { eintraege: [{ id: "d1", abteilungId: "mitarbeiter", betraege: true, titel: "GEHEIM_BETRAG", fokus: "Bert" },
  { id: "d2", abteilungId: "fuhrpark", betraege: false, titel: "ohne" }] };
it("mesure", async () => {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value) values ('state:dokumentationen', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(V)]);
  await db.exec("set session_replication_role = origin");
  const out = {};
  for (const n of ["ma", "teamleiter", "fuhrpark", "chefin", "lohn"]) {
    out[n] = await als(db, n, async () => {
      const z = (await db.query("select value from public.app_state where key = 'state:dokumentationen'")).rows[0];
      let t = null; try { t = (await db.query("select public.app_state_eigen_lesen('state:dokumentationen') v")).rows[0].v; } catch (e) { t = "ERR " + e.message.slice(0, 40); }
      return { zeile: !!z, geheimZeile: !!z && z.value.includes("GEHEIM_BETRAG"), teil: t ? JSON.stringify(t).slice(0, 80) : null, geheimTeil: !!t && JSON.stringify(t).includes("GEHEIM_BETRAG") };
    });
  }
  process.stdout.write("\n[d3] " + JSON.stringify(out) + "\n");
  expect(out.ma.geheimZeile || out.ma.geheimTeil).toBe(false);
});
