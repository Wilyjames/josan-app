// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — ANSCHLAEGE, LES 2 ÉCRITURES
//  MUETTES (alsGelesen, migriereVomLegacy).
//
//  Écarté au motif « réparation due à l'agent du module ». Rejoué par les
//  portes réelles. VERDICT MESURÉ : SAIN — la bascule du legacy écrit sa
//  ligne ; `alsGelesen` n'en écrit pas, et c'est la décision Q8 (dix lecteurs
//  = dix quittances, zéro ligne : un journal illisible n'est pas un journal).
//  La quittance existe, elle, dans son magasin — c'est prouvé ici.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { anschlaegeRepository, LESUNGEN_KEY } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

async function ersterAushang() {
  await anschlaegeRepository.erstellen({ titel: "Aushang", text: "Bitte lesen",
    zielgruppe: "alle", von: "le propriétaire", vonRolle: "Administrator" });
  const store = await anschlaegeRepository.list();
  return store.items[store.items.length - 1];
}

describe("REJEU n°158 · anschlaege", () => {
  it("migriereVomLegacy : la bascule écrit sa ligne, avec son compte", async () => {
    await sSet("state:brett", [{ id: "alt-1", titel: "Altes Brett", text: "Hinweis",
      von: "le propriétaire", ts: "2026-08-01T08:00:00.000Z" }]);
    await sSet("state:brettack", { "alt-1": ["ma-1"] });
    const { res, neu } = await gespielt(() => anschlaegeRepository.migriereVomLegacy());
    expect(res.migriert, "rien n'a été migré — le banc ne mesure rien").toBeGreaterThan(0);
    expect(neu.length, "la bascule du legacy est passée en silence").toBeGreaterThan(0);
    expect(neu[0].ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("un legacy VIDE n'est pas un acte : rien au magasin, rien au journal", async () => {
    const { res, neu } = await gespielt(() => anschlaegeRepository.migriereVomLegacy());
    expect(res.migriert).toBe(0);
    expect(neu.length).toBe(0);
  });

  it("Q8 · alsGelesen pose la quittance dans SON magasin et n'écrit pas au Verlauf", async () => {
    const a = await ersterAushang();
    const { neu } = await gespielt(() => anschlaegeRepository.alsGelesen(
      { id: a.id, leserId: "ma-1", wann: "2026-09-03T10:00:00.000Z" }));
    const les = await sGet(LESUNGEN_KEY, {});
    expect(JSON.stringify(les), "la quittance « gelesen und verstanden » n'a pas été posée")
      .toContain("ma-1");
    expect(neu.length, "une lecture a écrit au Verlauf — Q8 dit le contraire").toBe(0);
  });

  it("retirer un Aushang, LUI, est une décision : elle s'écrit", async () => {
    const a = await ersterAushang();
    const { neu } = await gespielt(() => anschlaegeRepository.loeschen(
      { id: a.id, von: "le propriétaire", vonRolle: "Administrator", grund: "Aushang ist veraltet" }));
    expect(neu.length, "le retrait d'une annonce est passé en silence").toBeGreaterThan(0);
  });
});
