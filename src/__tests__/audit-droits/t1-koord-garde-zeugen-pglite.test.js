// ============================================================
//  T1 · témoins du lot koord-garde-t1 (07.11.2026) — la garde serveur de state:koordination
//  laisse passer les gestes légitimes et ferme les détours. Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
let db;
const basis = () => ({
  todos: [
    { id: "t-1", titel: "Ordner prüfen", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter", quelle: "zugewiesen", status: "erledigt", statusVerlauf: [] },
    { id: "t-2", titel: "Belege", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter", quelle: "zugewiesen", status: "offen", statusVerlauf: [] },
  ],
  ziele: [], berichte: [{ id: "b-1", abteilung: "verwaltung", titel: "Woche" }], entscheidungen: [], entscheidungAufschuebe: [],
});
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => db && db.close());
beforeEach(async () => {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:koordination', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(basis())]);
  await db.exec("set session_replication_role = origin");
});
const schreibe = async (wer, f) => als(db, wer, async () => {
  const v = basis(); f(v);
  try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(v)]); return "ok"; }
  catch (e) { return e.code; }
});
it("le donneur (teamleiter) prüft → ok", async () => {
  expect(await schreibe("teamleiter", (v) => { v.todos[0].status = "geprueft"; })).toBe("ok");
});
it("sonder.koordination_ueber (chefin) prüft et supprime → ok", async () => {
  expect(await schreibe("chefin", (v) => { v.todos[0].status = "geprueft"; v.todos.pop(); })).toBe("ok");
});
it("le porteur (verwaltung) meldet erledigt → ok ; mais ne prüft pas sa propre tâche → 42501", async () => {
  expect(await schreibe("verwaltung", (v) => { v.todos[1].status = "erledigt"; })).toBe("ok");
  expect(await schreibe("verwaltung", (v) => { v.todos[0].status = "geprueft"; })).toBe("42501");
});
it("kraftstoff : meldet la tâche de la Verwaltung → 42501 ; ajoute la sienne → ok", async () => {
  expect(await schreibe("kraftstoff", (v) => { v.todos[1].status = "erledigt"; })).toBe("42501");
  expect(await schreibe("kraftstoff", (v) => { v.todos.push({ id: "t-9", titel: "Tank", besitzerRolle: "kraftstoff", gesetztVon: "kraftstoff", status: "offen" }); })).toBe("ok");
});
it("détour : kraftstoff se nomme donneur d'une tâche existante → 42501", async () => {
  expect(await schreibe("kraftstoff", (v) => { v.todos[0].zugewiesenVon = "kraftstoff"; })).toBe("42501");
});
it("berichte : kraftstoff retire le rapport de la Verwaltung → 42501 ; la Verwaltung le retire → ok", async () => {
  expect(await schreibe("kraftstoff", (v) => { v.berichte = []; })).toBe("42501");
  expect(await schreibe("verwaltung", (v) => { v.berichte = []; })).toBe("ok");
});
