// ============================================================
//  FAUTE-A2-modules-10 · 13.11.2026 (audit métier, 2e tour) — BANC ROUGE.
//
//  « Gelesen & verstanden » : si `server.bestaetigen` passe puis `server.lesen`
//  échoue, `bestaetigenGeste` jetait, et l'écran disait « Bestätigung
//  fehlgeschlagen ». La confirmation est pourtant posée : le MA la refait.
//  Le message doit dire ce qui est vrai : « bestätigt — Ansicht nicht
//  aktualisiert ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bestaetigenGeste } from "../useMaGruppe.js";

const GRUPPE = { id: "g1", typ: "unterweisung", nachrichten: [{ id: "n0", bestaetigung: true, ich_bestaetigt: false, mein: false }] };
const OFF = { palette: false };

describe("FAUTE-A2-modules-10 · confirmé, mais la relecture échoue", () => {
  it("témoin : la confirmation qui échoue jette encore (l'écran dit « fehlgeschlagen »)", async () => {
    const server = { bestaetigen: async () => { throw new Error("weg"); }, lesen: async () => GRUPPE };
    await expect(bestaetigenGeste({ server, gruppe: GRUPPE, nachrichtId: "n0", ...OFF })).rejects.toThrow("weg");
  });
  it("ROUGE : confirmation posée, relecture en panne → ok, et le motif dit « bestätigt — Ansicht nicht aktualisiert »", async () => {
    const gesendet = [];
    const server = { bestaetigen: async (id) => { gesendet.push(id); }, lesen: async () => { throw new TypeError("Failed to fetch"); } };
    const r = await bestaetigenGeste({ server, gruppe: GRUPPE, nachrichtId: "n0", ...OFF });
    expect(gesendet).toEqual(["n0"]);
    expect(r.ok).toBe(true);
    expect(r.gruppe).toBe(null);
    expect(r.grund).toMatch(/^Bestätigt — Ansicht nicht aktualisiert/);
  });
  it("ROUGE : l'écran montre ce motif et le hook garde l'ancienne vue", () => {
    const schirm = readFileSync(new URL("../MaTeamUnterSchirm.jsx", import.meta.url), "utf8");
    const hook = readFileSync(new URL("../useMaGruppe.js", import.meta.url), "utf8");
    expect(schirm).toMatch(/setGrund\(r\.ok \? \(r\.grund \|\| null\) : r\.grund\)/);
    expect(hook).toMatch(/if \(r\.ok && r\.gruppe\) setStand/);
  });
});
