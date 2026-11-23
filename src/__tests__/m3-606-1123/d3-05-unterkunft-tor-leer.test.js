// ============================================================
//  n°606 · D3-05 (M3.w10, 23.11.2026) — deux portes du logement, appelées SANS leur objet, cassaient avec les mots du
//  moteur (« Cannot destructure property … ») au lieu de refuser avec ceux de la maison. Rien ne passait : seul le
//  refus était muet. Clé unterkunft:d3_05_1123 — AN : `belegen` dit « Beginn (von) ist Pflicht. », `zahlungErfassen`
//  « Monat ist Pflicht. » (les gardes qui existent déjà) ; AUS : la TypeError d'aujourd'hui. Dans les deux cas :
//  rien n'est écrit. Banc de COMPORTEMENT. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");

const KEY = "unterkunft:d3_05_1123";
const haus = () => unterkunftRepository.anlegen({ name: "ERF Haus", adresse: "Erfundener Weg 1", plaetze: 2, kostenMonat: 700, betten: ["B1", "B2"] }, "Erfunden");
const stand = async () => JSON.stringify(await unterkunftRepository.liste());
beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; setVerlaufAkteur({ name: "Erfunden", rolle: "unterkunft" }); });
afterEach(() => { schalter.an = {}; });

describe("D3-05 · AN — appelée à vide, la porte nomme son refus ; rien n'est écrit", () => {
  it("belegen : « Beginn (von) ist Pflicht. »", async () => {
    schalter.an = { [KEY]: true }; const u = await haus(); const vor = await stand();
    await expect(unterkunftRepository.belegen(u.id, undefined, "Erfunden")).rejects.toThrow("Beginn (von) ist Pflicht.");
    expect(await stand()).toBe(vor);
  });
  it("zahlungErfassen : « Monat ist Pflicht. »", async () => {
    schalter.an = { [KEY]: true }; const u = await haus(); const vor = await stand();
    await expect(unterkunftRepository.zahlungErfassen(u.id, undefined, "Erfunden")).rejects.toThrow("Monat ist Pflicht.");
    expect(await stand()).toBe(vor);
  });
  it("un appel avec objet refuse comme avant (la clé ne touche que l'objet absent)", async () => {
    schalter.an = { [KEY]: true }; const u = await haus();
    await expect(unterkunftRepository.zahlungErfassen(u.id, { monat: "", betrag: 5 }, "Erfunden")).rejects.toThrow("Monat ist Pflicht.");
  });
});

describe("D3-05 · AUS — témoin : la TypeError d'aujourd'hui, rien n'est écrit", () => {
  it("belegen et zahlungErfassen cassent sur la déstructuration", async () => {
    const u = await haus(); const vor = await stand();
    await expect(unterkunftRepository.belegen(u.id, undefined, "Erfunden")).rejects.toThrow(/Cannot destructure property 'maId'/);
    await expect(unterkunftRepository.zahlungErfassen(u.id, undefined, "Erfunden")).rejects.toThrow(/Cannot destructure property 'monat'/);
    expect(await stand()).toBe(vor);
  });
});
