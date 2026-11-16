// ============================================================
//  T1 · témoins du lot koord-garde-t1 (07.11.2026) — la garde serveur de state:koordination
//  laisse passer les gestes légitimes et ferme les détours. Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
import { koordGarde } from "./_koord-schalter.js";
let db;
const basis = () => ({
  todos: [
    { id: "t-1", titel: "Ordner prüfen", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter", quelle: "zugewiesen", status: "erledigt", statusVerlauf: [] },
    { id: "t-2", titel: "Belege", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter", quelle: "zugewiesen", status: "offen", statusVerlauf: [] },
  ],
  ziele: [], berichte: [{ id: "b-1", abteilung: "verwaltung", titel: "Woche" }], entscheidungen: [], entscheidungAufschuebe: [],
});
beforeAll(async () => { db = await weltAufbauen(); await koordGarde(db, "an"); /* D3 (39) : garde T1 derrière la porte C15 e18_01, scharf ici */ }, 600000);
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
it("renvoi R2 : celui qui a prüft lève sa Prüfung (geprueft → unzureichend) → ok", async () => {
  expect(await schreibe("teamleiter", (v) => { v.todos[0].status = "geprueft"; v.todos[0].geprueftVon = "teamleiter"; })).toBe("ok");
  await db.exec("set session_replication_role = replica");
  const g = basis(); g.todos[0].status = "geprueft"; g.todos[0].geprueftVon = "teamleiter";
  await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(g)]);
  await db.exec("set session_replication_role = origin");
  const v = JSON.parse(JSON.stringify(g)); v.todos[0].status = "unzureichend";
  const r = await als(db, "teamleiter", async () => { try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(v)]); return "ok"; } catch (e) { return e.code; } });
  expect(r).toBe("ok");
});
it("renvoi R2 : rouvrir une tâche storniert → la GF oui, la Verwaltung (porteuse) non", async () => {
  const st = basis(); st.todos[1].status = "storniert";
  const auf = JSON.parse(JSON.stringify(st)); auf.todos[1].status = "offen";
  const versuch = async (wer) => {
    await db.exec("set session_replication_role = replica");
    await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(st)]);
    await db.exec("set session_replication_role = origin");
    return als(db, wer, async () => { try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(auf)]); return "ok"; } catch (e) { return e.code; } });
  };
  expect(await versuch("verwaltung")).toBe("42501");
  expect(await versuch("chefin")).toBe("ok");
});
it("renvoi R2 : lever une Prüfung — un tiers (kraftstoff) non ; celui qui a prüft (einsatzleiter, sans sonder.pruefung_aufheben) oui", async () => {
  const g = basis(); g.todos[0].zugewiesenVon = "einsatzleiter"; g.todos[0].status = "geprueft"; g.todos[0].geprueftVon = "einsatzleiter";
  const auf = JSON.parse(JSON.stringify(g)); auf.todos[0].status = "unzureichend";
  const versuch = async (wer) => {
    await db.exec("set session_replication_role = replica");
    await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(g)]);
    await db.exec("set session_replication_role = origin");
    return als(db, wer, async () => { try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(auf)]); return "ok"; } catch (e) { return e.code; } });
  };
  expect(await versuch("kraftstoff")).toBe("42501");
  expect(await versuch("einsatzleiter")).toBe("ok");
});
