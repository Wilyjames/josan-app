// CONTRE-RELECTURE C.aud-vorschl du delta koord-garde-t1b (01112c648). Données inventées.
// Client (repository.js todoLoeschen) : supprimer = darfAufgabePruefen (le donneur ou sonder.koordination_ueber).
// La garde serveur admet aussi le PORTEUR : celui qu'on surveille efface la tâche qu'on lui a donnée.
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
import { koordGarde } from "./_koord-schalter.js";
let db;
const basis = (todos) => JSON.stringify({ todos, ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] });
const tl = { id: "t-1", titel: "Ordner prüfen", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter", quelle: "zugewiesen", status: "in_arbeit" };
const selbst = { id: "t-9", titel: "Eigene Notiz", besitzerRolle: "verwaltung", quelle: "selbst", status: "offen" };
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
it("R3 : la Verwaltung (porteur) efface la tâche que le Teamleiter lui a donnée → doit être refusé", async () => {
  await setzen([tl, selbst]);
  const c = await versuch("verwaltung", [selbst]);
  console.log("[R3]", c); expect(c).toBe("42501");
});
it("témoin : la Verwaltung efface SA tâche « selbst » → passe", async () => {
  await setzen([tl, selbst]);
  expect(await versuch("verwaltung", [tl])).toBe("ok");
});
it("témoin : le Teamleiter (donneur) efface la tâche donnée → passe", async () => {
  await setzen([tl, selbst]);
  expect(await versuch("teamleiter", [selbst])).toBe("ok");
});
