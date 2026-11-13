// AUDIT C.aud-vorschl T1 — state:koordination : la validation finale (« geprueft ») d'une Aufgabe
// est réservée à celui qui l'a donnée (darfAufgabePruefen, client) ou à sonder.koordination_ueber.
// Le serveur (c15_e18_garde) ne garde que la part `ziele`. Un profil Kraftstoff valide-t-il par REST
// direct une tâche que le Teamleiter a donnée à la Verwaltung ? Données inventées.
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
import { koordGarde } from "./_koord-schalter.js";
let db;
const todo = { id: "t-1", titel: "Ordner prüfen", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter",
  quelle: "zugewiesen", status: "erledigt", statusVerlauf: [] };
beforeAll(async () => {
  db = await weltAufbauen(); await koordGarde(db, "an"); /* D3 (39) : garde T1 derrière la porte C15 e18_01, scharf ici */
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:koordination', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ todos: [todo], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] })]);
  await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => db && db.close());
it("T1 : kraftstoff (ni donneur ni sonder.koordination_ueber) passe la tâche du Teamleiter à « geprueft » → doit être refusé", async () => {
  let code = "ok";
  const neu = { todos: [{ ...todo, status: "geprueft", geprueftVon: "kraftstoff" }], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] };
  await als(db, "kraftstoff", async () => {
    try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(neu)]); } catch (e) { code = e.code; }
  });
  const v = (await db.query("select value from public.app_state where key = 'state:koordination'")).rows[0].value;
  console.log(`[T1] kraftstoff → ${code} ; ${v}`);
  expect(String(v)).not.toContain("geprueft");
});
it("T1b : kraftstoff efface toutes les Aufgaben des autres profils → doit être refusé", async () => {
  let code = "ok";
  await als(db, "kraftstoff", async () => {
    try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify({ todos: [], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] })]); } catch (e) { code = e.code; }
  });
  const v = (await db.query("select value from public.app_state where key = 'state:koordination'")).rows[0].value;
  console.log(`[T1b] kraftstoff → ${code}`);
  expect(String(v)).toContain("t-1");
});
