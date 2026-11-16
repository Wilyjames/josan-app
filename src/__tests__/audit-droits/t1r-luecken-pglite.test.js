// RELECTURE C.aud-vorschl du lot koord-garde-t1 (889decb10) — trous restants. Données inventées.
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
import { koordGarde } from "./_koord-schalter.js";
let db;
const basis = (todos) => JSON.stringify({ todos, ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] });
const tl = { id: "t-1", titel: "Ordner prüfen", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter", quelle: "zugewiesen", status: "in_arbeit" };
const fertig = { id: "t-2", titel: "Akte prüfen", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter", quelle: "zugewiesen", status: "geprueft", geprueftVon: "teamleiter" };
async function setzen(todos) {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:koordination', $1, 1) on conflict (key) do update set value = excluded.value", [basis(todos)]);
  await db.exec("set session_replication_role = origin");
}
async function versuch(rolle, todos) {
  let code = "ok";
  await als(db, rolle, async () => {
    try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [basis(todos)]); } catch (e) { code = e.code; }
  });
  return code;
}
beforeAll(async () => { db = await weltAufbauen(); await koordGarde(db, "an"); /* D3 (39) : garde T1 derrière la porte C15 e18_01, scharf ici */ }, 600000);
afterAll(async () => db && db.close());
it("R1 : kraftstoff storniert la tâche du Teamleiter (état final « abandonné ») → doit être refusé", async () => {
  await setzen([tl]);
  const c = await versuch("kraftstoff", [{ ...tl, status: "storniert" }]);
  console.log("[R1]", c); expect(c).toBe("42501");
});
it("R2 : kraftstoff rouvre une tâche geprueft (défait la Prüfung du Teamleiter) → doit être refusé", async () => {
  await setzen([fertig]);
  const c = await versuch("kraftstoff", [{ ...fertig, status: "offen", geprueftVon: null }]);
  console.log("[R2]", c); expect(c).toBe("42501");
});
it("témoin : le donneur (teamleiter) storniert sa tâche → passe", async () => {
  await setzen([tl]);
  expect(await versuch("teamleiter", [{ ...tl, status: "storniert" }])).toBe("ok");
});
