// Relecture A.rel-paie (L-D6) : une retenue CONFIRMÉE d'un mois de paie clos ne disparaît pas et ne s'annule pas par REST. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
const K = "state:fuelreq";
const LA = { id: "la1", maId: "anna-a", maName: "Anna Arndt", betrag: 60, monat: "2026-10", status: "bestaetigt", grund: "Tankbeleg-Differenz" };
const FUEL = () => ({ anfragen: [], transaktionen: [], belege: [], chats: [], konten: {}, rueckzahlungen: [], belegverluste: [],
  bewegungen: [{ id: "bw1", maId: "anna-a", betrag: -60, grund: "tankbeleg_differenz" }], lohnabzuege: [{ ...LA }] });
let db;
beforeAll(async () => { db = await r32Base();
  await setzen(db, "state:monatsabschluss", { "2026-10": { monat: "2026-10", status: "geschlossen", von: "Lohnbüro", geschlossenAm: "2026-11-02T10:00:00Z" } }); }, 300000);
afterAll(async () => { if (db) await db.close(); });
describe("L-D6 · mois clos : retrait et storno", () => {
  for (const wer of ["kraftstoff", "lohn"]) {
    it(`${wer} · retirer la retenue confirmée d'octobre (clos) → refusé`, async () => {
      await setzen(db, K, FUEL());
      const r = await aendern(db, wer, K, (s) => ({ ...s, lohnabzuege: s.lohnabzuege.filter((l) => l.id !== "la1") }));
      expect((await lesen(db, K)).value.lohnabzuege.map((l) => l.id), JSON.stringify(r)).toEqual(["la1"]);
    }, 120000);
    it(`${wer} · storniert sur octobre (clos) → refusé`, async () => {
      await setzen(db, K, FUEL());
      const r = await aendern(db, wer, K, (s) => ({ ...s, lohnabzuege: s.lohnabzuege.map((l) => ({ ...l, status: "storniert" })) }));
      expect((await lesen(db, K)).value.lohnabzuege[0].status, JSON.stringify(r)).toBe("bestaetigt");
    }, 120000);
  }
});
