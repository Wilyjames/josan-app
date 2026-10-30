// ============================================================
//  K3-MA-AU-2 · 02-M1 (Audit 30.10.2026) — LE MITARBEITER RETIRE SA DEMANDE
//  OUVERTE. Le banc serveur : trg_15 (porte MA de state:antraege) laisse le
//  Mitarbeiter poser status « storniert » + grund + storniert-Stempel sur SA
//  demande ouverte — et rien sur celle d'un autre. Aucune migration : les
//  droits restent tels quels (règle #20 6491613069).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { baseAufbauen, setzen, lesen, eigenAendern } from "../w4/_ma-schreiben.js";

describe("02-M1 · Antrag zurückziehen durch den Mitarbeiter (trg_15)", () => {
  let db;
  beforeAll(async () => { db = await baseAufbauen(); }, 240000);

  it("sein offener Urlaubsantrag : status storniert + grund gehen durch, der fremde bleibt", async () => {
    await setzen(db, "state:antraege", [
      { id: "u1", name: "Anna Arndt", typ: "urlaub", status: "eingereicht", von: "2026-11-10", bis: "2026-11-12" },
      { id: "u2", name: "Bert Brandt", typ: "urlaub", status: "eingereicht", von: "2026-11-10", bis: "2026-11-12" },
    ]);
    const r = await eigenAendern(db, "anna", "state:antraege", (l) => l.map((a) => (a.id === "u1"
      ? { ...a, status: "storniert", grund: "Vom Mitarbeiter zurückgezogen", entschieden: "2026-10-30T16:00:00.000Z" } : a)));
    expect(r.ok, r.message).toBe(true);
    const l = (await lesen(db, "state:antraege")).value;
    expect(l.find((a) => a.id === "u1")).toMatchObject({ status: "storniert", grund: "Vom Mitarbeiter zurückgezogen" });
    expect(l.find((a) => a.id === "u2").status).toBe("eingereicht");
  });
});
