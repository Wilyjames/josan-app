// ============================================================
//  LÜCKE G20 · Audit 24 #7 — der Server-Refus erscheint im Register als
//  deutscher Satz, nie als Rohtext mit Schlüssel- und Teilnamen.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import * as G from "../nkGeste.js";

const ROH = "Keine Berechtigung — dieser Teil von state:nichtkonformitaeten gehört nicht zum eigenen Schreibbereich (nichtkonformitaet_melden: Eintrag NK-1: ergaenzungen: dieser Teil wird hier nicht verändert)";

describe("24 #7 · NK-Refus in deutschen Worten", () => {
  it("42501 / Keine Berechtigung → Satz ohne Schlüssel", () => {
    const r = G.nkSchreibFehler(Object.assign(new Error(ROH), { code: "42501" }));
    expect(r.code).toBe("keine_berechtigung");
    expect(r.text).not.toMatch(/state:|nichtkonformitaet_|ergaenzungen/);
  });
  it("Kollision und Unbekanntes", () => {
    expect(G.nkSchreibFehler({ kollision: true, message: "Kollision: state:nichtkonformitaeten" }).code).toBe("kollision");
    expect(G.nkSchreibFehler(new Error("boom")).text).toBe("Speichern abgelehnt – bitte neu laden.");
  });
  it("das Register nutzt die Abbildung statt des Rohtexts", () => {
    const src = fs.readFileSync(path.resolve("src/modules/audit/components/NkRegister.jsx"), "utf8");
    expect(src).toContain("setRefus({ ...nkSchreibFehler(e), geste: nom })");
    expect(src).not.toContain('setRefus({ code: "ausnahme", text: String((e && e.message) || e)');
  });
});
