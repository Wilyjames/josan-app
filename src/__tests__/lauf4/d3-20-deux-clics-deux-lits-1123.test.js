// n°606 · d3-20 (23.11.2026, M8.p9) — deux clics ne sont pas deux lits, ni deux loyers.
// Repris du banc D3 du 15.10 (l4c-d3 @013b50b65a), posé sur T6 @bc5ec4aa54.
// `belegen` et `zahlungErfassen` ne se gardaient que par `clientRequestId` : sans clef,
// un second envoi identique empilait une seconde occupation / un second paiement.
// Sous read_from["unterkunft:zwei_klicks_ein_eintrag_1123"] = "an" : l'entrée strictement
// identique déjà au magasin est rendue (clef naturelle, comme `anlegen`). AUS = d'avant.
import { describe, it, expect, beforeEach, vi } from "vitest";

let SCHALTER = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { unterkunftRepository, UNTERKUNFT_KEY } from "../../modules/unterkunft/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const KLE = "unterkunft:zwei_klicks_ein_eintrag_1123";
const QUI = "D3-20 Testkonto";
let U = null;
const maison = async () => ((await sGet(UNTERKUNFT_KEY, null))?.unterkuenfte || []).find((x) => x && x.id === U.id) || null;
const avis = async () => (await notificationsRepository.list()).length;
const spuren = async (aktion) => (await verlaufListe("unterkunft")).filter((e) => e.aktion === aktion).length;

const SEJOUR = { maId: "m-d3-20", name: "Testa Eins", von: "2027-01-08", bis: "2027-01-19", bett: "B1" };
const LOYER = { monat: "2027-01", betrag: 350, bezahltAm: "2027-01-08", notiz: "Anzahlung Januar" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  SCHALTER = { [KLE]: "an" };
  U = await unterkunftRepository.anlegen({ name: "D3-20 Haus", adresse: "Teststr. 1", plaetze: 4, kostenMonat: 700, betten: ["B1", "B2"] }, QUI);
});

describe("d3-20 · `belegen` (clé AN)", () => {
  it("deux appels séquentiels identiques posent UNE occupation, sans avis contre soi-même", async () => {
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    const avant = await avis();
    const r = await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    expect((await maison()).belegungen.length).toBe(1);
    expect(r.doppelt).toBe(true);
    expect(await avis()).toBe(avant);
    expect(await spuren("belegt")).toBe(1);
  });
  it("deux clics en vol non plus", async () => {
    await Promise.all([unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI), unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI)]);
    expect((await maison()).belegungen.length).toBe(1);
    expect(await spuren("bett_doppelt_belegt")).toBe(0);
  });
  it("le légitime passe : autre personne, autre arrivée, autre lit = quatre séjours, conflit règle 15 toujours signalé", async () => {
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    await unterkunftRepository.belegen(U.id, { ...SEJOUR, maId: "m-autre", name: "Testo Zwei" }, QUI);
    await unterkunftRepository.belegen(U.id, { ...SEJOUR, von: "2027-01-20", bis: "" }, QUI);
    await unterkunftRepository.belegen(U.id, { ...SEJOUR, bett: "B2" }, QUI);
    expect((await maison()).belegungen.length).toBe(4);
    expect(await spuren("bett_doppelt_belegt")).toBeGreaterThan(0);
  });
});

describe("d3-20 · `zahlungErfassen` (clé AN)", () => {
  it("le même encaissement deux fois est UN encaissement ; le solde du même mois passe", async () => {
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    expect((await maison()).zahlungen.length).toBe(1);
    expect(await spuren("zahlung_erfasst")).toBe(1);
    await unterkunftRepository.zahlungErfassen(U.id, { monat: "2027-01", betrag: 100, bezahltAm: "2027-01-08", notiz: "Rest" }, QUI);
    const u = await maison();
    expect(u.zahlungen.length).toBe(2);
    expect(u.zahlungen.reduce((s, z) => s + z.betrag, 0)).toBe(450);
  });
  it("deux clics en vol n'encaissent qu'une fois", async () => {
    await Promise.all([unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI), unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI)]);
    expect((await maison()).zahlungen.length).toBe(1);
  });
  it("un montant, un jour, une note différents restent quatre paiements", async () => {
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, betrag: 351 }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, bezahltAm: "2027-01-09" }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, notiz: "zweite Rate" }, QUI);
    expect((await maison()).zahlungen.length).toBe(4);
  });
});

describe("d3-20 · une clientRequestId NEUVE est un geste neuf (revue M3, clé AN)", () => {
  it("deux clés différentes, même séjour → deux occupations", async () => {
    await unterkunftRepository.belegen(U.id, { ...SEJOUR, clientRequestId: "uk-a" }, QUI);
    await unterkunftRepository.belegen(U.id, { ...SEJOUR, clientRequestId: "uk-b" }, QUI);
    expect((await maison()).belegungen.length).toBe(2);
  });
  it("deux clés différentes, même loyer (deux locataires, même jour) → deux paiements", async () => {
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, clientRequestId: "z-a" }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, clientRequestId: "z-b" }, QUI);
    const u = await maison();
    expect(u.zahlungen.length).toBe(2);
    expect(u.zahlungen.reduce((s, z) => s + z.betrag, 0)).toBe(700);
  });
  it("la même clé reste un seul geste ; sans clé, le double clic reste un seul", async () => {
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, clientRequestId: "z-a" }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, clientRequestId: "z-a" }, QUI);
    expect((await maison()).zahlungen.length).toBe(1);
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    expect((await maison()).belegungen.length).toBe(1);
  });
});

describe("d3-20 · clé AUS = d'avant", () => {
  it("sans la clé, deux envois identiques empilent encore (occupation et paiement)", async () => {
    SCHALTER = {};
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    const u = await maison();
    expect(u.belegungen.length).toBe(2);
    expect(u.zahlungen.length).toBe(2);
  });
  it("et le clientRequestId garde toujours, clé ou non", async () => {
    SCHALTER = {};
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, clientRequestId: "k1" }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, clientRequestId: "k1" }, QUI);
    expect((await maison()).zahlungen.length).toBe(1);
  });
});
