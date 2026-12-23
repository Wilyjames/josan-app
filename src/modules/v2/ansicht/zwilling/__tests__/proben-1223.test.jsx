// 23.12 (C2-VITESSE, perf:app_tempo_1223) · Les Ausfallpunkte une probe à la fois : même liste qu'en un bloc ; pendant le calcul, l'écran le dit.
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));
vi.mock("../../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { perfStartLeserSetzen } from "../../../../../lib/imLeerlauf.js";
import { unternehmenEcht } from "../reel.js";
import { UnternehmenEcht } from "../ReelModi.jsx";
import { probenRechnen } from "../proben1223.js";
import { gesamtPruefen } from "../../../szenario/gesamt.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";

const L = Object.freeze({ profil: "chefin", gelesen: true, darf: Object.freeze({ plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true }) });
const min = (iso) => Math.floor(Date.parse(iso) / 60000), JETZT = min("2026-12-15T18:00:00Z"), HEUTE = "2026-12-15";
const stand = () => { const s = echtStand(); for (const id of ["e03", "e06"]) s.verf[id] = { ...s.verf[id], "2026-12-15": "nein", "2026-12-16": "nein" }; return s; };
const rechnen = async (w) => gesamtPruefen(structuredClone({ ...w, betten: w.betten ? { ...w.betten, werkzeuge: undefined } : w.betten }));
afterEach(() => perfStartLeserSetzen(null));

describe("Ausfallpunkte, une probe à la fois", () => {
  it("même liste, même ordre qu'en un bloc", async () => {
    const o = { jetzt: JETZT, heute: HEUTE, leser: L }, eins = unternehmenEcht(stand(), o), u = unternehmenEcht(stand(), { ...o, spaeter: true });
    expect(eins.einzelpunkte.length).toBeGreaterThan(0); expect(u.einzelpunkte).toBe(null);
    const schritte = []; const liste = await probenRechnen(u.proben, { rechnen, weiter: () => schritte.push(1) });
    expect(liste).toEqual(eins.einzelpunkte); expect(schritte.length).toBe(u.proben.length);
    const { proben, einzelpunkte, ...rest } = u, { einzelpunkte: x, ...rest1 } = eins; void proben; void einzelpunkte; void x; expect(rest).toEqual(rest1);
  });
  it("on s'arrête quand l'écran est parti ; une probe qui lève sort en erreur, jamais une liste incomplète", async () => {
    const u = unternehmenEcht(stand(), { jetzt: JETZT, heute: HEUTE, leser: L, spaeter: true }); let n = 0;
    expect(await probenRechnen(u.proben, { rechnen, lebt: () => ++n < 3 })).toBe(null);
    await expect(probenRechnen(u.proben, { rechnen: async () => { throw new Error("x"); } })).rejects.toThrow("x");
  });
  it("AN : « Wird gerechnet … (0 von n) », jamais « Kein einzelner Ausfallpunkt » avant la fin ; AUS : la liste tout de suite", () => {
    const zeig = () => r(h(UnternehmenEcht, { stand: stand(), jetzt: JETZT, heute: HEUTE, leser: L, porten: { lesen: async () => null } }));
    const aus = zeig(); expect(aus).toContain("data-einzelpunkt"); expect(aus).not.toContain("data-proben");
    perfStartLeserSetzen((k) => k === "perf:app_tempo_1223"); const an = zeig();
    expect(an).toContain('data-proben="laeuft"'); expect(an).not.toContain("Kein einzelner Ausfallpunkt"); expect(an).not.toContain("data-einzelpunkt");
  });
});
