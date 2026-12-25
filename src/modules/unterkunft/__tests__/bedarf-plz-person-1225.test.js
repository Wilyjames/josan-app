// Fehlt nur die Postleitzahl der Person, sagt der Bedarf genau das (JUMEAU-3, 25.12.2026). Vorher blieb `fehlt` leer, und die Stadt schrieb « Es fehlt: eine Adresse ».
import { describe, expect, it } from "vitest";
import { ukBedarf, bedarfStatusKurz } from "../ukBedarf.js";

describe("Bedarf: welche Angabe fehlt", () => {
  const plan = (adr) => ({ kw: { jahr: 2026, kw: 11 }, weeks: [{ monday: "2026-03-09", blocks: [{ titles: ["Testdorf BÜ", "", "", "", "", "", ""], addr: "", days: [{}, {}, {}, {}, {}, {}, {}], pers: [{ perDay: [{ gemeldet: "Max Muster" }] }] }] }], baustellenAdr: { "Testdorf BÜ": adr } });
  const lage = (start, adr) => ukBedarf({ ...plan(adr), mitarbeiter: [{ id: "m1", name: "Max Muster", start }] }).personen[0];
  it("die Baustelle ist vollständig, bei der Person steht nur ein Ort", () => { const p = lage("Neustadt", "Am Damm 4, 34567 Testdorf"); expect(p.status).toBe("pruefen"); expect(p.fehlt).toEqual(["PLZ/Ort der Startadresse"]); expect(bedarfStatusKurz(p)).toBe("Startadresse ergänzen"); });
  it("beides steht da: nichts fehlt ; ohne Startadresse bleibt es beim alten Wort", () => { expect(lage("Hof 1, 12345 Neustadt", "Am Damm 4, 34567 Testdorf").fehlt).toEqual([]); expect(lage("", "Am Damm 4, 34567 Testdorf").fehlt).toEqual(["Startadresse"]); expect(lage("Neustadt", "Testdorf").fehlt).toEqual(["PLZ/Ort der Baustelle"]); });
});
