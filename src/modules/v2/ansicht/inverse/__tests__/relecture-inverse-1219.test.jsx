// ============================================================
//  I24 C2-RELECTURE-C2-ECRANS (compte 2, 19.12.2026) — relecture indépendante de « Ziel suchen · echter Plan » (concept 8.1,
//  8.5). B-I1 : `wochenGelesen` lisait le lundi d'une semaine par `slice(0, 10)` de sa date UTC. Or l'app range `monday`
//  à MINUIT DE BERLIN (setHours(0) → « 2026-12-13T23:00:00.000Z » en hiver, « …T22:00:00.000Z » en été), ou comme Date :
//  la semaine chargée du 14.12. était lue comme celle du 07.12. → l'écran disait « nicht gelesen: Wochen ab 14.12.2026 »
//  alors qu'elle est chargée (et une Date donnait « NaN.undefined.Mon Dec 14 »). Le moteur (anschluss/echt.js montagVon,
//  personal/lesen/wocheLesen.js) lit déjà ce lundi en heure de Berlin. Corrigé dans reelWelt.js (clé
//  concept:v2_inverse_reel_1219 ; AUS : rien n'est calculé).
// ============================================================
import { describe, it, expect } from "vitest";
import { wochenGelesen, datumText } from "../reelWelt.js";

describe("B-I1 · concept 8.1 · le lundi d'une semaine chargée, lu en heure de Berlin", () => {
  it("constat : le lundi écrit à midi UTC (bancs) est bien lu", () => {
    expect(wochenGelesen([{ monday: "2026-12-14T11:00:00.000Z" }], "2026-12-14", 7)).toEqual({ soll: ["2026-12-14"], fehlt: [] });
  });
  it("hiver : minuit de Berlin (2026-12-13T23:00:00.000Z) = la semaine du 14.12., chargée", () => {
    expect(wochenGelesen([{ monday: "2026-12-13T23:00:00.000Z" }], "2026-12-14", 7).fehlt).toEqual([]);
  });
  it("été : minuit de Berlin (2026-06-14T22:00:00.000Z) = la semaine du 15.06., chargée", () => {
    expect(wochenGelesen([{ monday: "2026-06-14T22:00:00.000Z" }], "2026-06-15", 7).fehlt).toEqual([]);
  });
  it("passage à l'heure d'hiver : semaine du 26.10.2026 (lundi minuit = 2026-10-25T23:00:00.000Z)", () => {
    expect(wochenGelesen([{ monday: "2026-10-25T23:00:00.000Z" }], "2026-10-26", 7).fehlt).toEqual([]);
  });
  it("une Date (l'objet en mémoire) : même lecture", () => {
    expect(wochenGelesen([{ monday: new Date("2026-12-13T23:00:00.000Z") }], "2026-12-14", 7).fehlt).toEqual([]);
  });
  it("vraiment absente : la semaine suivante reste « fehlt », en TT.MM.JJJJ", () => {
    const w = wochenGelesen([{ monday: "2026-12-13T23:00:00.000Z" }], "2026-12-14", 14);
    expect(w.fehlt.map(datumText)).toEqual(["21.12.2026"]);
  });
});
