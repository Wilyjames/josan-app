// C2-UEBUNG O6 (24.12.2026) : la ville disait « Alle Fahrgemeinschaften … passen » avec une voiture au TÜV expiré ce jour-là.
import { describe, it, expect } from "vitest";
import { MODULE_K3 } from "../modules/planspiel1215/host/plan1222/ville-module-ressourcen/module.js";
import { modulRechnen } from "../modules/planspiel1215/host/plan1222/ville-module/lauf.js";

const m = MODULE_K3.find((x) => x.id === "fahrgemeinschaft"), HEUTE = "2026-12-22";
const fg = { id: "g1", datum: "2026-12-23", baustelle: "Musterheim", status: "Bestätigt", fahrzeugId: "f1", fahrer: { name: "Alba Test" }, mitfahrer: [] };
const lauf = (welt) => modulRechnen(m, { heute: HEUTE, jetzt: 0, rechte: ["fahrgemeinschaft"], um: "10:00", app: null, lies: async (n) => (n in welt ? welt[n] : null) });
const WOCHE = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: ["", "", "Musterheim"], days: [{}, {}, { uhrzeit: "07:00-15:00" }], pers: [{ perDay: [null, null, { gemeldet: "Alba Test", abgerechnet: "Alba Test" }] }] }] };
const basis = { wochen: [WOCHE], fahrgemeinschaften: [fg], fgVorschlaege: [] };
const wagen = (tuevBis) => ({ fahrzeuge: [{ id: "f1", kennzeichen: "XX-T 1", status: "Aktiv", tuevBis }] });

describe("O6 : la Fahrgemeinschaft de la ville connaît le TÜV", () => {
  it("TÜV abgelaufen : un cas rouge, avec la raison", async () => {
    const r = await lauf({ ...basis, fuhrpark: wagen("2026-12-01") });
    expect(r.befund.ruhig).toBe(false); expect(r.befund.zeilen[0]).toMatchObject({ klein: "Fahrzeug gesperrt", ton: "rot" }); expect(r.befund.zeilen[0].grund).toMatch(/TÜV/);
  });
  it("TÜV gültig : ruhig", async () => { expect((await lauf({ ...basis, fuhrpark: wagen("2027-12-01") })).befund.ruhig).toBe(true); });
  it("Fahrzeuge nicht gelesen : le calcul reste, la phrase dit ce qui n'est pas contrôlé", async () => {
    const r = await lauf(basis); expect(r.stand).toBe("gelesen"); expect(r.fehlt).toEqual(["Fahrzeuge"]); expect(r.befund.ruhigText).toMatch(/TÜV hier nicht geprüft/);
  });
});
