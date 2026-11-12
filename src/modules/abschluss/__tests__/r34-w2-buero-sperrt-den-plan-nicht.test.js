// ============================================================
//  R34 · W2 — ordre de le propriétaire 28.10 : le Wochenplan n'est verrouillé QUE par
//  la clôture du Lohnmonat BAUSTELLE. Un mois BÜRO clos ne ferme que la paie
//  du bureau. Constat Staging : seul BÜRO Oktober clos, et tout octobre
//  verrouillé au plan.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { abschlussRepository } from "../repository.js";
import { bueroRepository } from "../../lohn/buero.js";
import { ersterGesperrterMonat } from "../../../lib/bugs947/monatsgarde.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur({ name: "Banc", drole: "master" }); });
const gesperrt = (m) => ersterGesperrterMonat([m], (x) => abschlussRepository.istGeschlossen(x));

describe("R34 · W2 — seul le Baustellen-Abschluss verrouille le plan", () => {
  it("BÜRO clos, BAUSTELLE ouverte → le plan reste écrivable", async () => {
    await bueroRepository.monatSchliessen("2026-10", "Banc", "master");
    expect(await gesperrt("2026-10")).toBe("");
  });
  it("BAUSTELLE close → verrouillé comme avant", async () => {
    await abschlussRepository.schliessen({ monat: "2026-10", schnappschuss: {}, akteur: "Banc", erzwungen: true, rolle: "master" });
    expect(await gesperrt("2026-10")).toBe("2026-10");
  });
});
