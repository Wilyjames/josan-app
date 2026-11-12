// F10b (audit einsatzsteuerung H1) — le Zwilling appelait la porte de planification avec le NOM
// (une chaîne) au lieu de la fiche : en simulation la porte ne jugeait rien.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { uebernahmePlan, nurLesefaehigkeiten, simulationAnlegen, AKTION_ART, UEBERNAHME } from "../../modules/einsatzsteuerung/logic.js";
import { dayDate } from "../../lib/dates.js";

const code = block("const plan=uebernahmePlan(sim,nurLesefaehigkeiten({", "}));");
const sd = { mitarbeiter: [{ id: "m1", name: "Testperson Eins" }] };
const week = { monday: new Date(2026, 10, 9).toISOString(), blocks: [{ pers: [{ perDay: Array.from({ length: 7 }, () => ({})) }] }] };

function planMit(tuer) {
  const sim = simulationAnlegen({ aktionen: [{ art: AKTION_ART.ZUWEISEN, bi: 0, pi: 0, tag: 2, wert: "Testperson Eins", vorher: "" }] });
  return ausfuehren(`${code}\nreturn plan;`, { uebernahmePlan, nurLesefaehigkeiten, sim, week, effektiveZelle: (z) => z, tuer, dayDate,
    maByName: (s, n) => s.mitarbeiter.find((m) => m.name === n) || null, data: { stammdaten: sd } });
}

describe("LOT C · F10b — le Zwilling passe la fiche à la porte", () => {
  it("la porte reçoit la FICHE, le jour et le nom", () => {
    const rufe = [];
    planMit((ma, dd, funktion, name) => { rufe.push({ ma, tag: dd.getDate(), name }); return { erlaubt: true }; });
    expect(rufe).toEqual([{ ma: sd.mitarbeiter[0], tag: 11, name: "Testperson Eins" }]);
  });
  it("une porte qui refuse la fiche bloque l'action de la simulation", () => {
    const plan = planMit((ma) => (ma && ma.id === "m1" ? { erlaubt: false, gruende: ["abwesend"] } : { erlaubt: true }));
    expect(plan.gesperrt).toHaveLength(1);
    expect(plan.gesperrt[0].stand).toBe(UEBERNAHME.GESPERRT);
    expect(plan.anwendbar).toHaveLength(0);
  });
});
