// AUDIT rejeu (C.aud-lohn, 07.11) — L-D6-R : la garde ne juge que si `lohnabzuege` reste un TABLEAU.
// Si la liste disparaît (clé ôtée, null, objet), la retenue confirmée d'un mois clos s'efface. DONNÉES INVENTÉES.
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
describe("L-D6-R rejeu · la liste des retenues ne disparaît pas sur un mois clos", () => {
  for (const wer of ["kraftstoff", "lohn"]) for (const [nom, f] of [["clé ôtée", (s) => { const { lohnabzuege, ...rest } = s; return rest; }], ["null", (s) => ({ ...s, lohnabzuege: null })], ["objet", (s) => ({ ...s, lohnabzuege: {} })], ["tableau vide", (s) => ({ ...s, lohnabzuege: [] })], ["chaîne", (s) => ({ ...s, lohnabzuege: "x" })], ["id changé", (s) => ({ ...s, lohnabzuege: s.lohnabzuege.map((l) => ({ ...l, id: "la9" })) })], ["monat déplacé", (s) => ({ ...s, lohnabzuege: s.lohnabzuege.map((l) => ({ ...l, monat: "2026-11" })) })]]) {
    it(`${wer} · lohnabzuege ${nom} → la retenue d'octobre (clos) reste`, async () => {
      await setzen(db, K, FUEL());
      const r = await aendern(db, wer, K, f);
      const v = (await lesen(db, K)).value.lohnabzuege;
      expect(Array.isArray(v) ? v.map((l) => l.id + "@" + l.monat + ":" + l.status) : v, JSON.stringify(r)).toEqual(["la1@2026-10:bestaetigt"]);
    }, 120000);
  }
});
