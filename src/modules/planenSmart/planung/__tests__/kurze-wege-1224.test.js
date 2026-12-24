// A1 SMART (24.12.2026, V5 §7.4.3) — « Bevorzuge diese Woche kurze Wege » : compris, et seule la proximité pèse plus.
import { describe, it, expect } from "vitest";
import { satzLesen, ART } from "../saetze.js";
import { STRATEGIE, gewichteFuer, gewichteBasis, baremId } from "../../../einsatzsteuerung/logic.js";
import { kandidatScore } from "../../../../lib/planungsAssistent.js";

const W = { tag: "KW 32", monday: "2026-08-03T00:00:00.000Z", blocks: [] }, lies = (s) => satzLesen(s, { week: W, stammdaten: { mitarbeiter: [] } });
const punkteFuer = (plz, gewichte) => kandidatScore("Muster A", { sd: { mitarbeiter: [{ id: "a", name: "Muster A", start: `Weg 1, ${plz} Ort` }] } }, { adresse: "Bahnhof 1, 63450 Hanau", gewichte, ohneSatz: true });
describe("kurze Wege", () => {
  it("les tournures du concept", () => {
    for (const s of ["Bevorzuge kurze Wege", "Bevorzuge diese Woche kurze Wege", "Zuerst die kürzesten Wege", "Bevorzuge kurze Anfahrt", "Zuerst wer nah wohnt"]) expect(lies(s), s).toEqual({ art: ART.STRATEGIE, strategie: STRATEGIE.KURZE_WEGE });
    expect(lies("Vergleiche kurze Wege mit günstigste").strategien).toEqual([STRATEGIE.KURZE_WEGE, STRATEGIE.GUENSTIG]);
  });
  it("le barème d'hier garde son empreinte ; un jeu gardé sans la clé compte la proximité comme avant", () => {
    const { naehe, ...hier } = gewichteBasis(); expect(naehe).toBe(1); expect(baremId(gewichteBasis())).toBe(baremId(hier)); expect(baremId(gewichteFuer(STRATEGIE.KURZE_WEGE))).not.toBe(baremId(hier));
    for (const plz of ["63450", "80331"]) expect(punkteFuer(plz, hier)).toBe(punkteFuer(plz, gewichteBasis()));
  });
  it("la proximité compte trois fois : l'écart entre le proche et le lointain triple, rien d'autre", () => {
    const g = gewichteFuer(STRATEGIE.KURZE_WEGE), nah = "63450", fern = "80331";
    expect(punkteFuer(nah, g) - punkteFuer(fern, g)).toBeCloseTo(3 * (punkteFuer(nah, gewichteBasis()) - punkteFuer(fern, gewichteBasis()))); expect(punkteFuer(nah, gewichteBasis())).toBeGreaterThan(punkteFuer(fern, gewichteBasis()));
  });
});
