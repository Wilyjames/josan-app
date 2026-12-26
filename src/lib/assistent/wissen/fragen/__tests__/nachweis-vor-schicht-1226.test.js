// ZWILLING-SMART-4, 26.12.2026 : « vor seiner nächsten Schicht » nennt nur, wer nach dem Ablauf noch eingeplant ist. Erfundene Namen, heute ist der 16.12.2026.
import { describe, it, expect } from "vitest";
import { frag, text, id, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";
import { schichtenIn } from "../werkzeug.js";

const W0 = welt(), S = schichtenIn({ weeks: W0.data.weeks }, { von: "2026-12-16", bis: "2027-01-13" }).filter((e) => e.maId || e.name), max = S.filter((e) => /Max Muster/.test(e.name)).at(-1);
const TYP = [{ id: "sa", name: "Prüfungsschein 150 SA", kategorie: "pruefung" }, { id: "med", name: "GEHEIM-ARZT", kategorie: "medizinisch" }], vor = (iso) => new Date(Date.parse(iso) - 864e5).toISOString().slice(0, 10);
const dok = (n, ma, typId, ablaufAm) => ({ id: n, mitarbeiterId: ma, typId, ablaufAm, createdAt: "2026-01-01", pruefung: { status: "geprueft" } });
const w = (l) => mit("verwaltung", { ...W0.fragen.verwaltung.wert, dokumentTypen: TYP, maDokumente: l });
const SAETZE = ["Wessen Nachweis läuft vor seiner nächsten Schicht ab?", "Welche Nachweise laufen vor der nächsten Schicht ab?", "bei wem läuft ein Schein ab bevor er wieder Schicht hat", "Läuft ein Nachweis von Max Muster vor seiner nächsten Schicht ab?"];

describe("Nachweise, die vor einer Schicht ablaufen", () => {
  it("die Welt hat eine Schicht von Max", () => { expect(max).toBeTruthy(); });
  for (const s of SAETZE) it(s, () => {
    const e = frag("verwaltung", s, w([dok("a", "m1", "sa", vor(max.iso)), dok("b", "m1", "med", vor(max.iso))])); expect(id(e)).toBe("pers-f31");
    expect(text(e)).toContain("1 Nachweis läuft vor einer geplanten Schicht ab"); expect(text(e)).toContain("Max Muster: Prüfungsschein 150 SA"); expect(text(e)).toContain("eingeplant am"); expect(text(e)).not.toContain("GEHEIM");
    const n = text(frag("verwaltung", s, w([dok("a", "m1", "sa", max.iso)]))); expect(n).toContain("kein Nachweis vor einer geplanten Schicht ab");
  });
  it("die Frage nach dem Monat bleibt, wie sie war", () => { expect(text(frag("verwaltung", "Welche Scheine laufen im Januar ab?", w([dok("a", "m1", "sa", "2027-01-20")])))).toContain("150 SA"); });
  it("ohne gelesenen Wochenplan sagt er das, nie « kein »", () => { const v = w([dok("a", "m1", "sa", "2026-12-17")]); expect(text(frag("verwaltung", SAETZE[0], { ...v, fragen: v.fragen, ungelesen: { fehlt: (n) => n === "plan", teil: () => null } }))).toContain("Der Wochenplan: nicht gelesen"); });
});
