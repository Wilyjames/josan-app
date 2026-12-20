// ============================================================
//  NUIT 23.11 · n°606 · d3-05 — UNE PORTE CASSÉE À VIDE.
//  `unterkunftRepository.belegen(id, undefined)` et `zahlungErfassen(id, undefined)`
//  tombent sur un TypeError de déstructuration (« Cannot destructure property … ») au lieu
//  du refus que la porte a écrit pour ce cas (« Beginn (von) ist Pflicht. »,
//  « Monat ist Pflicht. »). Un rejeu ou un import sans charge lit un plantage, pas un refus.
//  Correctif sous read_from["unterkunft:leere_eingabe_1123"] = "an" (AUS par défaut).
//  Hors de ce lot : `verwaltungRepository.urlaubSpeichern` (Urlaub : OUI de M3 requis).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { unterkunftRepository, UNTERKUNFT_KEY } = await import("../../../modules/unterkunft/repository.js");
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");

const SCHALTER = "unterkunft:leere_eingabe_1123";
const haus = () => unterkunftRepository.anlegen({
  name: "Testhaus Nord", adresse: "Testweg 1", plaetze: 2, kostenMonat: 500, betten: ["T1", "T2"] }, "Test Admin");
const AN = () => schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; setVerlaufAkteur({ name: "Test Unterkunft", rolle: "unterkunft" }); });
afterEach(() => schalterLeserSetzen(null));

describe("d3-05 · appelée à vide, la porte nomme son refus", () => {
  it("AN : `belegen` sans charge → « Beginn (von) ist Pflicht. », rien n'est écrit", async () => {
    const u = await haus(); AN();
    const vorher = JSON.stringify(await S.sGet(UNTERKUNFT_KEY, null));
    await expect(unterkunftRepository.belegen(u.id, undefined, "Test Unterkunft")).rejects.toThrow("Beginn (von) ist Pflicht.");
    expect(JSON.stringify(await S.sGet(UNTERKUNFT_KEY, null))).toBe(vorher);
  });
  it("AN : `zahlungErfassen` sans charge → « Monat ist Pflicht. »", async () => {
    const u = await haus(); AN();
    await expect(unterkunftRepository.zahlungErfassen(u.id, undefined, "Test Unterkunft")).rejects.toThrow("Monat ist Pflicht.");
  });
  it("AUS (défaut) : le comportement d'avant, le TypeError de déstructuration", async () => {
    const u = await haus();
    await expect(unterkunftRepository.belegen(u.id, undefined, "Test Unterkunft")).rejects.toThrow(/Cannot destructure/);
    await expect(unterkunftRepository.zahlungErfassen(u.id, undefined, "Test Unterkunft")).rejects.toThrow(/Cannot destructure/);
  });
});
